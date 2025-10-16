import { Worker } from 'bullmq';
import { db } from '../lib/db';
import { transcodeToHLS, checkFFmpegAvailable } from '../lib/ffmpeg';
import { connection, TranscodeJobData } from '../lib/queue';
import logger from '../lib/logger';
import path from 'path';

const worker = new Worker<TranscodeJobData>(
  'video-transcoding',
  async (job) => {
    const { videoId, inputPath, outputDir } = job.data;

    logger.info({ videoId, jobId: job.id }, 'Starting video transcoding');

    try {
      // Update video status
      await db.video.update({
        where: { id: videoId },
        data: { transcodingStatus: 'processing' },
      });

      // Check if FFmpeg is available
      const ffmpegAvailable = await checkFFmpegAvailable();
      if (!ffmpegAvailable) {
        logger.warn('FFmpeg not available, skipping transcoding');
        await db.video.update({
          where: { id: videoId },
          data: { transcodingStatus: 'failed' },
        });
        throw new Error('FFmpeg not available');
      }

      // Transcode video
      const result = await transcodeToHLS({
        inputPath,
        outputDir,
      });

      // Update video with HLS manifest URL
      const hlsPath = path.relative(process.cwd(), result.manifestUrl);
      await db.video.update({
        where: { id: videoId },
        data: {
          hlsManifestUrl: `/${hlsPath}`,
          thumbnailUrl: result.thumbnailUrl
            ? `/${path.relative(process.cwd(), result.thumbnailUrl)}`
            : null,
          durationSec: result.durationSec,
          transcodingStatus: 'completed',
        },
      });

      logger.info({ videoId, hlsPath }, 'Video transcoding completed');
      return { success: true, hlsPath };
    } catch (error) {
      logger.error({ error, videoId }, 'Video transcoding failed');
      
      await db.video.update({
        where: { id: videoId },
        data: { transcodingStatus: 'failed' },
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: 2, // Process 2 videos at a time
  }
);

worker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Job completed');
});

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Job failed');
});

worker.on('error', (err) => {
  logger.error({ error: err }, 'Worker error');
});

logger.info('Transcoder worker started');

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing worker');
  await worker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, closing worker');
  await worker.close();
  process.exit(0);
});
