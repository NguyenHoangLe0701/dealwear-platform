import { QueueService } from '../../infrastructure/queue/QueueService';
import dotenv from 'dotenv';

dotenv.config();

async function addJob() {
  const queue = new QueueService('instagram-tasks');
  
  const target = process.argv[2] || 'nike';
  const type = process.argv[3] || 'USER_POSTS';
  const limit = Number.parseInt(process.argv[4] || '10', 10);

  console.log(`Adding job for ${target} (${type})...`);
  
  await queue.addJob('crawl', {
    target,
    type,
    limit
  });

  console.log('Job added successfully!');
  process.exit(0);
}

addJob().catch(console.error);
