import fs from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import logger from './logger';

export interface StorageProvider {
  upload(key: string, data: Buffer | Readable, contentType?: string): Promise<string>;
  download(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, expiresIn?: number): Promise<string>;
  exists(key: string): Promise<boolean>;
}

class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  private publicUrl: string;

  constructor(basePath: string = './storage', publicUrl: string = '/storage') {
    this.basePath = basePath;
    this.publicUrl = publicUrl;
  }

  private getFullPath(key: string): string {
    return path.join(this.basePath, key);
  }

  async upload(key: string, data: Buffer | Readable, _contentType?: string): Promise<string> {
    const fullPath = this.getFullPath(key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });

    if (Buffer.isBuffer(data)) {
      await fs.writeFile(fullPath, data);
    } else {
      // Handle stream
      const chunks: Buffer[] = [];
      for await (const chunk of data) {
        chunks.push(chunk as Buffer);
      }
      await fs.writeFile(fullPath, Buffer.concat(chunks));
    }

    logger.info({ key, path: fullPath }, 'File uploaded to local storage');
    return `${this.publicUrl}/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    const fullPath = this.getFullPath(key);
    return await fs.readFile(fullPath);
  }

  async delete(key: string): Promise<void> {
    const fullPath = this.getFullPath(key);
    await fs.unlink(fullPath).catch(() => {
      logger.warn({ key }, 'File not found for deletion');
    });
  }

  async getSignedUrl(key: string, _expiresIn?: number): Promise<string> {
    // For local storage, just return the public URL
    return `${this.publicUrl}/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    const fullPath = this.getFullPath(key);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}

// S3-compatible provider (for MinIO, AWS S3, Cloudflare R2, etc.)
class S3StorageProvider implements StorageProvider {
  private endpoint: string;
  private bucket: string;
  private accessKey: string;
  private secretKey: string;
  private region: string;

  constructor(config: {
    endpoint: string;
    bucket: string;
    accessKey: string;
    secretKey: string;
    region: string;
  }) {
    this.endpoint = config.endpoint;
    this.bucket = config.bucket;
    this.accessKey = config.accessKey;
    this.secretKey = config.secretKey;
    this.region = config.region;
  }

  async upload(key: string, data: Buffer | Readable, contentType?: string): Promise<string> {
    // This is a placeholder - in production, you'd use AWS SDK or MinIO client
    logger.info({ key, bucket: this.bucket }, 'S3 upload (placeholder)');
    return `${this.endpoint}/${this.bucket}/${key}`;
  }

  async download(key: string): Promise<Buffer> {
    logger.info({ key }, 'S3 download (placeholder)');
    return Buffer.from('');
  }

  async delete(key: string): Promise<void> {
    logger.info({ key }, 'S3 delete (placeholder)');
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    // Generate signed URL using AWS SDK
    logger.info({ key, expiresIn }, 'S3 signed URL (placeholder)');
    return `${this.endpoint}/${this.bucket}/${key}?expires=${expiresIn}`;
  }

  async exists(key: string): Promise<boolean> {
    logger.info({ key }, 'S3 exists check (placeholder)');
    return true;
  }
}

// Factory function
export function createStorageProvider(): StorageProvider {
  const provider = process.env.STORAGE_PROVIDER || 'local';

  if (provider === 's3') {
    return new S3StorageProvider({
      endpoint: process.env.STORAGE_ENDPOINT!,
      bucket: process.env.STORAGE_BUCKET!,
      accessKey: process.env.STORAGE_ACCESS_KEY!,
      secretKey: process.env.STORAGE_SECRET_KEY!,
      region: process.env.STORAGE_REGION || 'us-east-1',
    });
  }

  return new LocalStorageProvider();
}

export const storage = createStorageProvider();
