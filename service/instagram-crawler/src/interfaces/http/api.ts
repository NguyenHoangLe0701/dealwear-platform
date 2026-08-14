import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { QueueService } from '../../infrastructure/queue/QueueService';
import { startEureka } from '../../infrastructure/eureka/EurekaClient';
import { Logger } from '../../infrastructure/logger/Logger';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.disable('x-powered-by');
const logger = new Logger('CrawlerAPI');

const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:3000').split(',')
);
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server) or from the allowlist
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Internal-Token', 'X-User-Role']
}));
app.use(express.json());

const adminAuthMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const internalToken = req.header('X-Internal-Token');
  const expectedToken = process.env.INTERNAL_TOKEN || 'dealwear_local_secret_token';

  // Zero-Trust: Always validate internal token regardless of NODE_ENV
  if (!internalToken || internalToken !== expectedToken) {
    logger.warn(`Unauthorized access attempt to ${req.path} from IP ${req.ip}`);
    return res.status(401).json({ error: 'Unauthorized: Invalid internal service token' });
  }

  const role = req.header('X-User-Role');
  if (role !== 'ROLE_ADMIN' && role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
};

// Phục vụ ảnh từ thư mục uploads cục bộ với security headers
app.use('/uploads', (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
}, express.static(path.join(process.cwd(), 'public', 'uploads'), {
  index: false,
  extensions: ['jpg', 'png', 'webp'],
  setHeaders: (res) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'public, max-age=3600');
  }
}));

const queue = new QueueService('instagram-tasks');

// Eureka & Microservices Endpoints
app.get('/health', (req, res) => res.json({ status: 'UP' }));
app.get('/info', (req, res) => res.json({ 
  app: 'crawler-service', 
  version: '1.0.0',
  description: 'Instagram Crawler for DealWear Platform' 
}));

// Main Crawl Endpoint
app.post('/crawl', adminAuthMiddleware, async (req, res) => {
  const { target, type, limit, shopId } = req.body;

  if (!target) {
    return res.status(400).json({ error: 'Target is required' });
  }

  try {
    await queue.addJob('crawl', {
      target,
      shopId,
      type: type || 'USER_POSTS',
      limit: limit || 20,
      webhookUrl: req.body.webhookUrl || process.env.N8N_WEBHOOK_URL // Gửi lại kết quả cho n8n
    });

    logger.info(`Job queued for ${target} from external request`);
    res.json({ message: `Task for ${target} has been queued!`, status: 'PENDING' });
  } catch (error) {
    logger.error('Failed to add task to queue', error);
    res.status(500).json({ error: 'Failed to add task to queue' });
  }
});

const PORT: number = Number.parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`Crawler API for n8n/Gateway is running on port ${PORT}`);
  
  // Khởi động Eureka để đăng ký với Discovery Server
  if (process.env.ENABLE_EUREKA === 'true') {
    startEureka();
  }
});
