import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import logger from './logger';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export interface TranscodeJobData {
  videoId: string;
  inputPath: string;
  outputDir: string;
}

// Create transcoding queue
export const transcodeQueue = new Queue<TranscodeJobData>('video-transcoding', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      age: 24 * 3600, // Keep for 24 hours
      count: 100,
    },
    removeOnFail: {
      age: 7 * 24 * 3600, // Keep for 7 days
    },
  },
});

export async function addTranscodeJob(data: TranscodeJobData): Promise<Job<TranscodeJobData>> {
  logger.info({ videoId: data.videoId }, 'Adding transcode job to queue');
  return await transcodeQueue.add('transcode', data, {
    jobId: `transcode-${data.videoId}`,
  });
}

export async function getJobStatus(jobId: string): Promise<{
  status: string;
  progress: number;
  error?: string;
}> {
  const job = await transcodeQueue.getJob(jobId);
  if (!job) {
    return { status: 'not_found', progress: 0 };
  }

  const state = await job.getState();
  const progress = job.progress as number;

  return {
    status: state,
    progress: progress || 0,
    error: job.failedReason,
  };
}

export { connection };
