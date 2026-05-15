const Redis = require('ioredis');
require('dotenv').config();

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || 'dealwear',
});

async function flush() {
  try {
    console.log('Flushing Redis cache...');
    await redis.flushall();
    console.log('Redis cache cleared successfully!');
  } catch (err) {
    console.error('Error clearing Redis:', err.message);
  } finally {
    redis.quit();
  }
}

flush();
