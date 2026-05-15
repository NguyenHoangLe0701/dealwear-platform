const { Client } = require('pg');
const Redis = require('ioredis');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('node:path');
const fs = require('node:fs');

dotenv.config();

/**
 * 1. Dọn dẹp Database (PostgreSQL)
 */
async function clearDatabase() {
  const pgClient = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    console.log('--- 1. Đang dọn dẹp Database (PostgreSQL) ---');
    await pgClient.connect();
    
    // Xóa shop_products
    const resProducts = await pgClient.query('DELETE FROM shop_products WHERE shop_id = 1778600000001');
    console.log(`- Đã xóa ${resProducts.rowCount} sản phẩm của shop.`);

    // Xóa crawler data
    await pgClient.query('TRUNCATE TABLE "instagram"."InstagramMedia" CASCADE');
    await pgClient.query('TRUNCATE TABLE "instagram"."InstagramPost" CASCADE');
    console.log('- Đã dọn dẹp sạch các bảng Crawler (Instagram).');
  } catch (err) {
    console.error('❌ Lỗi dọn dẹp DB:', err.message);
  } finally {
    await pgClient.end();
  }
}

/**
 * 2. Dọn dẹp Redis Cache
 */
async function clearRedis() {
  const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || 'dealwear',
  });

  try {
    console.log('--- 2. Đang dọn dẹp Redis Cache ---');
    await redis.flushall();
    console.log('- Redis cache đã được xóa sạch (FLUSHALL).');
  } catch (err) {
    console.error('❌ Lỗi dọn dẹp Redis:', err.message);
  } finally {
    redis.quit();
  }
}

/**
 * 3. Dọn dẹp Supabase Storage
 */
async function clearSupabaseStorage() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY === 'xxx') {
    return;
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const bucketName = process.env.SUPABASE_BUCKET || 'instagram-media';

  try {
    console.log(`--- 3. Đang dọn dẹp Supabase Storage (Bucket: ${bucketName}) ---`);
    const { data: files, error: listError } = await supabase.storage.from(bucketName).list('instagram');
    
    if (listError) throw listError;

    if (files && files.length > 0) {
      const filesToRemove = files.map(f => `instagram/${f.name}`);
      const { error: deleteError } = await supabase.storage.from(bucketName).remove(filesToRemove);
      if (deleteError) throw deleteError;
      console.log(`- Đã xóa ${filesToRemove.length} tệp tin trong thư mục 'instagram/'.`);
    } else {
      console.log('- Không có tệp tin nào để xóa trong storage.');
    }
  } catch (err) {
    console.error('❌ Lỗi dọn dẹp Storage:', err.message);
  }
}

/**
 * 4. Dọn dẹp Local Uploads
 */
function clearLocalUploads() {
  const localUploadDir = path.join(process.cwd(), 'public', 'uploads', 'instagram');
  if (!fs.existsSync(localUploadDir)) {
    return;
  }

  try {
    console.log('--- 4. Đang dọn dẹp Local Uploads ---');
    const files = fs.readdirSync(localUploadDir);
    for (const file of files) {
      fs.unlinkSync(path.join(localUploadDir, file));
    }
    console.log(`- Đã xóa ${files.length} tệp tin cục bộ.`);
  } catch (err) {
    console.error('❌ Lỗi dọn dẹp Local Storage:', err.message);
  }
}

/**
 * Entry Point
 */
async function totalReset() {
  console.log('🚀 Bắt đầu quá trình Reset toàn bộ hệ thống...');
  
  await clearDatabase();
  await clearRedis();
  await clearSupabaseStorage();
  clearLocalUploads();

  console.log('\n✅ HOÀN TẤT RESET TOÀN BỘ HỆ THỐNG! Bạn có thể bắt đầu test lại.');
}

totalReset();
