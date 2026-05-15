import { PrismaClient, MediaType } from '@prisma/client';
import { QueueService } from '../infrastructure/queue/QueueService';
import { BrowserService } from '../infrastructure/browser/BrowserService';
import { InstagramEngine } from '../infrastructure/browser/InstagramEngine';
import { StorageService } from '../infrastructure/storage/StorageService';
import { Logger } from '../infrastructure/logger/Logger';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const logger = new Logger('Worker');
const storage = new StorageService();
const browserService = new BrowserService();

// ---------------------------------------------------------------------------
// Helper: build the product-service payload from a raw post + gallery
// ---------------------------------------------------------------------------
function buildProductPayload(rawPost: any, caption: string, gallery: string[]) {
  return {
    name: rawPost.extracted_name || `IG Post ${rawPost.shortcode}`,
    description: caption,
    imageUrl: gallery[0] || rawPost.display_url,
    gallery,
    shopPrice: rawPost.extracted_price || 0,
    dealwearPrice: rawPost.extracted_price || 0,
    category: 'INSTAGRAM_CRAWLED',
    status: 'PENDING',
    sizes: [],
    colors: [],
  };
}

// ---------------------------------------------------------------------------
// Helper: ensure a single image is stored permanently and return its URL
// ---------------------------------------------------------------------------
async function processImage(
  postId: string,
  shortcode: string,
  displayUrl: string,
  index: number,
  isCarousel: boolean,
): Promise<string> {
  let mediaRecord = await prisma.instagramMedia.findFirst({
    where: { postId, displayUrl },
  });

  if (!mediaRecord?.s3Url) {
    try {
      const key = `instagram/${shortcode}_${index}.jpg`;
      const s3Url = await storage.downloadAndUpload(displayUrl, key);

      if (mediaRecord) {
        mediaRecord = await prisma.instagramMedia.update({
          where: { id: mediaRecord.id },
          data: { s3Url },
        });
      } else {
        mediaRecord = await prisma.instagramMedia.create({
          data: {
            postId,
            type: isCarousel ? MediaType.CAROUSEL_ITEM : MediaType.IMAGE,
            displayUrl,
            s3Url,
          },
        });
      }
    } catch (err) {
      logger.error(`Failed to upload image ${index} for ${shortcode}`, err);
    }
  }

  return mediaRecord?.s3Url ?? displayUrl;
}

// ---------------------------------------------------------------------------
// Helper: process all posts from a crawl job and return result payloads
// ---------------------------------------------------------------------------
async function processPosts(posts: any[], jobData: any) {
  const results = [];

  for (const rawPost of posts) {
    const caption: string = rawPost.caption_text ?? '';
    const hasExternalUrl = caption.includes('http://') || caption.includes('https://');

    const savedPost = await prisma.instagramPost.upsert({
      where: { instagramId: rawPost.id },
      update: {
        likeCount: rawPost.like_count || 0,
        commentCount: rawPost.comment_count || 0,
      },
      create: {
        instagramId: rawPost.id,
        shortcode: rawPost.shortcode,
        caption,
        timestamp: new Date(
          (rawPost.taken_at_timestamp || Math.floor(Date.now() / 1000)) * 1000,
        ),
        likeCount: rawPost.like_count || 0,
        commentCount: rawPost.comment_count || 0,
        ownerUsername: rawPost.owner?.username ?? '',
        ownerId: rawPost.owner?.id ?? '',
        url: `https://www.instagram.com/p/${rawPost.shortcode}/`,
      },
    });

    const rawImages: string[] = rawPost.carousel_media
      ? rawPost.carousel_media.map((m: any) => m.display_url)
      : [rawPost.display_url];

    const permanentGallery: string[] = [];
    for (let i = 0; i < rawImages.length; i++) {
      const displayUrl = rawImages[i];
      if (!displayUrl) continue;
      const permanentUrl = await processImage(
        savedPost.id,
        rawPost.shortcode,
        displayUrl,
        i,
        !!rawPost.carousel_media,
      );
      permanentGallery.push(permanentUrl);
    }

    results.push({
      id: savedPost.id,
      shortcode: savedPost.shortcode,
      suggestFirecrawl: hasExternalUrl,
      images: permanentGallery,
      payloadForProductService: buildProductPayload(rawPost, caption, permanentGallery),
    });
  }

  return results;
}

// ---------------------------------------------------------------------------
// Worker entrypoint
// ---------------------------------------------------------------------------
async function startWorker() {
  logger.info('Starting Instagram Crawler Worker...');

  await browserService.init({
    headless: process.env.HEADLESS === 'true',
  });

  logger.info('BrowserService initialized, creating worker');

  const worker = QueueService.createWorker('instagram-tasks', async (job) => {
    const { target, type, limit = 500 } = job.data;
    logger.info(`Processing task: ${type} for ${target}`);

    const context = await browserService.createContext();
    const page = await context.newPage();
    const engine = new InstagramEngine(page);

    try {
      if (type === 'USER_POSTS') {
        await engine.login('', '', target);
        const posts = await engine.scrollAndCollect(limit);
        const results = await processPosts(posts, job.data);

        // Notify n8n / Backend via webhook if configured
        if (job.data.webhookUrl) {
          await axios
            .post(job.data.webhookUrl, {
              status: 'COMPLETED',
              target,
              shopId: job.data.shopId,
              count: results.length,
              data: results,
            })
            .catch((err: any) => logger.error('Failed to send webhook', err));
        }
      }
    } catch (error: any) {
      logger.error(`Error processing job ${job.id}: ${error.message}`, error.stack);
      throw error;
    } finally {
      await context.close();
    }
  });

  worker.on('completed', (job) => logger.info(`Job ${job.id} completed`));
  worker.on('failed', (job, err) => logger.error(`Job ${job?.id} failed`, err));
}

startWorker().catch((err) => {
  logger.error('Worker failed to start', err);
  process.exit(1);
});
