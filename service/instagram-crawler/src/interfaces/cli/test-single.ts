import { chromium } from 'playwright';
import { InstagramEngine } from '../../infrastructure/browser/InstagramEngine';
import { MetricsService } from '../../infrastructure/metrics/MetricsService';
import dotenv from 'dotenv';

dotenv.config();

async function testSingleCrawl(target: string) {
  console.log(`--- Đang bắt đầu cào tài khoản: ${target} ---`);

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  const engine = new InstagramEngine(page);
  const metrics = new MetricsService(target);

  try {
    // 1. Login
    await engine.login('cidle197@gmail.com', 'duycuong999999', target);
    
    // 2. Quay lại trang profile
    await engine.navigateToUser(target);
    
    // 3. Cào dữ liệu
    console.log('Đang scroll và thu thập dữ liệu (GraphQL Intercept)...');
    const posts = await engine.scrollAndCollect(100); 

    console.log('\n--- KẾT QUẢ CÀO ĐƯỢC ---');
    posts.forEach((p: any, i) => {
      metrics.recordAttempt();
      metrics.recordSuccess(p);
      const priceStr = p.extracted_price > 0 ? `${p.extracted_price.toLocaleString()}đ` : 'Không tìm thấy giá';
      const images = p.carousel_media ? p.carousel_media.length : 1;
      console.log(`${i+1}. [${p.shortcode}] - Giá: ${priceStr} - Ảnh: ${images}`);
    });

    // TẠO BÁO CÁO CHO ĐỒ ÁN
    await metrics.generateReport();

  } catch (error) {
    console.error('Lỗi khi cào:', error);
  } finally {
    console.log('Hoàn tất. Đang đóng trình duyệt...');
    await browser.close();
  }
}

testSingleCrawl('aphiau_garments');
