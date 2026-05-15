import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { Logger } from '../logger/Logger';
import dotenv from 'dotenv';

dotenv.config();

const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number.parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
});

export class QueueService {
  private readonly queue: Queue;
  private readonly logger = new Logger('QueueService');

  constructor(queueName: string) {
    // Chuẩn hóa tên queue theo project: dealwear:crawler-service:jobs
    this.queue = new Queue(`dealwear-crawler-service-${queueName}`, { connection });
  }

  async addJob(name: string, data: any) {
    this.logger.info(`Adding job ${name} to queue`);
    await this.queue.add(name, data, {
      attempts: 1,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    });
  }

  static createWorker(queueName: string, processor: (job: Job) => Promise<void>) {
    return new Worker(`dealwear-crawler-service-${queueName}`, processor, { connection, concurrency: 1 });
  }
}
