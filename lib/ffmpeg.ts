import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs/promises';
import logger from './logger';

if (process.env.FFMPEG_PATH) {
  ffmpeg.setFfmpegPath(process.env.FFMPEG_PATH);
}

export interface TranscodeOptions {
  inputPath: string;
  outputDir: string;
  qualities?: string[];
}

export interface TranscodeResult {
  manifestUrl: string;
  durationSec: number;
  thumbnailUrl?: string;
}

/**
 * Transcode video to HLS format with multiple quality levels
 */
export async function transcodeToHLS(options: TranscodeOptions): Promise<TranscodeResult> {
  const { inputPath, outputDir, qualities = ['360p', '480p', '720p'] } = options;

  // Create output directory
  await fs.mkdir(outputDir, { recursive: true });

  return new Promise((resolve, reject) => {
    let duration = 0;

    const command = ffmpeg(inputPath)
      .outputOptions([
        '-c:v libx264',
        '-c:a aac',
        '-preset fast',
        '-hls_time 10',
        '-hls_list_size 0',
        '-hls_segment_filename',
        path.join(outputDir, 'segment_%03d.ts'),
        '-f hls',
      ])
      .output(path.join(outputDir, 'index.m3u8'));

    command
      .on('start', (commandLine) => {
        logger.info({ commandLine }, 'Starting FFmpeg transcoding');
      })
      .on('codecData', (data) => {
        duration = parseDuration(data.duration);
      })
      .on('progress', (progress) => {
        logger.debug({ progress }, 'Transcoding progress');
      })
      .on('end', async () => {
        logger.info('Transcoding completed successfully');

        // Generate thumbnail
        const thumbnailPath = path.join(outputDir, 'thumbnail.jpg');
        await generateThumbnail(inputPath, thumbnailPath);

        resolve({
          manifestUrl: path.join(outputDir, 'index.m3u8'),
          durationSec: Math.floor(duration),
          thumbnailUrl: thumbnailPath,
        });
      })
      .on('error', (err) => {
        logger.error({ err }, 'Transcoding error');
        reject(err);
      });

    command.run();
  });
}

/**
 * Generate thumbnail from video
 */
export async function generateThumbnail(
  inputPath: string,
  outputPath: string,
  timeOffset: string = '00:00:02'
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .screenshots({
        timestamps: [timeOffset],
        filename: path.basename(outputPath),
        folder: path.dirname(outputPath),
        size: '1280x720',
      })
      .on('end', () => {
        logger.info({ outputPath }, 'Thumbnail generated');
        resolve();
      })
      .on('error', (err) => {
        logger.error({ err }, 'Thumbnail generation error');
        reject(err);
      });
  });
}

/**
 * Get video metadata
 */
export async function getVideoMetadata(inputPath: string): Promise<{
  duration: number;
  width: number;
  height: number;
  codec: string;
}> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      if (!videoStream) {
        reject(new Error('No video stream found'));
        return;
      }

      resolve({
        duration: metadata.format.duration || 0,
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        codec: videoStream.codec_name || 'unknown',
      });
    });
  });
}

/**
 * Parse duration from FFmpeg output
 */
function parseDuration(durationStr: string): number {
  const parts = durationStr.split(':');
  if (parts.length !== 3) return 0;

  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parseFloat(parts[2]);

  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Check if FFmpeg is available
 */
export async function checkFFmpegAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    ffmpeg.getAvailableFormats((err) => {
      resolve(!err);
    });
  });
}
