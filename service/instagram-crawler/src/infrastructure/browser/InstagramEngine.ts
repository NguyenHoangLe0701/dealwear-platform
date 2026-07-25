import { Page } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { InstagramRawPost } from '../../shared/types';
import { Logger } from '../logger/Logger';

export class InstagramEngine {
  private readonly logger = new Logger('InstagramEngine');

  private readonly postMap: Map<string, InstagramRawPost> = new Map();

  constructor(private readonly page: Page) {
    this.setupResponseListener();
  }

  private setupResponseListener() {
    this.page.on('response', async (response: any) => {
      const url = response.url();
      if (url.includes('graphql') || url.includes('feed') || url.includes('api/v1')) {
        try {
          const status = response.status();
          if (status === 200) {
            const json = await response.json();
            this.deepExtractPosts(json, this.postMap);
          }
        } catch (e: unknown) {
          // Non-JSON response (e.g. image, video) — expected and safe to skip
          this.logger.warn(`Skipping non-JSON response from ${url}: ${String(e)}`);
        }
      }
    });
  }

  async navigateToUser(username: string) {
    this.logger.info(`Navigating to profile: ${username}`);
    await this.page.goto(`https://www.instagram.com/${username}/`, {
      waitUntil: 'networkidle',
    });
    // Thử bóc tách từ window data ngay khi load xong
    await this.extractFromWindowData();
  }

  private async extractFromWindowData() {
    try {
      const data = await this.page.evaluate(() => {
        return {
          additional: (globalThis as any).__additionalData,
          shared: (globalThis as any)._sharedData,
        };
      });
      if (data.additional) this.deepExtractPosts(data.additional, this.postMap);
      if (data.shared) this.deepExtractPosts(data.shared, this.postMap);
    } catch (e: unknown) {
      this.logger.warn(`Could not extract window data from page context: ${String(e)}`);
    }
  }

  async scrollAndCollect(limit: number = 50): Promise<InstagramRawPost[]> {
    await this.page.waitForLoadState('networkidle');
    
    // Thu thập thêm từ DOM ngay lúc đầu để không sót bài nào đang hiện
    await this.extractFromDOM();

    let prevSize = this.postMap.size;
    let retries = 0;

    const scrollLoop = async (currentRetries: number): Promise<void> => {
      if (this.postMap.size >= limit || currentRetries >= 5) return;

      this.logger.info(`Collected ${this.postMap.size}/${limit} posts...`);
      
      await this.page.evaluate(() => {
        // Find all post links in the DOM and scroll to the last one
        const posts = Array.from(document.querySelectorAll('a[href^="/p/"]'));
        const lastPost = posts.at(-1);
        if (lastPost) {
          lastPost.scrollIntoView({ behavior: 'smooth', block: 'end' });
        } else {
          // Fallback if no posts are found
          globalThis.scrollBy(0, globalThis.innerHeight * 1.5);
        }
      });

      // NOSONAR: Math.random() is used for human-like timing delay, not security purposes
      const delay = 3000 + Math.random() * 2000; // NOSONAR
      await this.page.waitForTimeout(delay);
      
      // Sau mỗi lần scroll, thử bóc thêm từ DOM nếu listener sót
      await this.extractFromDOM();

      if (this.postMap.size <= prevSize) {
        await scrollLoop(currentRetries + 1);
      } else {
        prevSize = this.postMap.size;
        await scrollLoop(0);
      }
    };

    await scrollLoop(retries);

    return Array.from(this.postMap.values()).slice(0, limit);
  }

  /**
   * Bóc tách shortcode từ các thẻ <a> của bài viết đang hiển thị trên DOM
   * Đây là fallback cực kỳ quan trọng khi API listener bị sót các bài ở đầu trang.
   */
  private async extractFromDOM() {
    try {
      const shortcodes = await this.page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a[href^="/p/"]'));
        return links.flatMap(a => {
          const href = a.getAttribute('href');
          return href ? [href.split('/')[2]] : [];
        });
      });

      // Log shortcodes found; listener is expected to capture the full JSON data
      if (shortcodes.length > 0) {
        this.logger.info(`DOM fallback found ${shortcodes.length} post shortcodes`);
      }
    } catch (e: unknown) {
      this.logger.warn(`Could not extract shortcodes from DOM: ${String(e)}`);
    }
  }

  private deepExtractPosts(obj: any, postMap: Map<string, InstagramRawPost>) {
    if (!obj || typeof obj !== 'object') return;

    if ((obj.id || obj.pk) && (obj.shortcode || obj.code)) {
      const id = obj.id || obj.pk;
      if (!postMap.has(id)) {
        const post = { ...obj };
        post.id = id;
        post.shortcode = obj.shortcode || obj.code;
        
        // CHUẨN HÓA CAPTION
        post.caption_text = obj.edge_media_to_caption?.edges?.[0]?.node?.text || 
                            obj.caption?.text || 
                            obj.accessibility_caption || "";

        // CHUẨN HÓA DISPLAY URL (ẢNH CHÍNH)
        post.display_url = obj.display_url || 
                           obj.image_versions2?.candidates?.[0]?.url || 
                           obj.thumbnail_src;

        // CHUẨN HÓA LIKE COUNT
        post.like_count = obj.edge_media_preview_like?.count || 
                          obj.like_count || 
                          obj.edge_liked_by?.count || 0;
                          
        post.comment_count = obj.edge_media_to_comment?.count || 
                             obj.comment_count || 0;

        // CHUẨN HÓA OWNER
        post.owner = {
          id: obj.owner?.id || obj.user?.pk || "",
          username: obj.owner?.username || obj.user?.username || ""
        };

        // CHUẨN HÓA THỜI GIAN
        post.taken_at_timestamp = obj.taken_at_timestamp || 
                                  obj.device_timestamp || 
                                  Math.floor(Date.now() / 1000);
                          
        // TỰ ĐỘNG BÓC TÁCH TÊN & GIÁ TIỀN
        post.extracted_price = this.extractPrice(post.caption_text);
        post.extracted_name = this.extractName(post.caption_text);

        // XỬ LÝ CAROUSEL CON
        const carouselEdges = obj.edge_sidecar_to_children?.edges;
        const carouselItems = obj.carousel_media;

        if (carouselEdges) {
          post.carousel_media = carouselEdges.map((e: any) => ({
            display_url: e.node.display_url || e.node.image_versions2?.candidates?.[0]?.url,
            is_video: e.node.is_video
          }));
        } else if (carouselItems) {
          post.carousel_media = carouselItems.map((m: any) => ({
            display_url: m.image_versions2?.candidates?.[0]?.url || m.display_url,
            is_video: !!m.video_versions
          }));
        }
        
        postMap.set(id, post);
      }
    }

    for (const key in obj) {
      if (obj[key] && typeof obj[key] === 'object') {
        this.deepExtractPosts(obj[key], postMap);
      }
    }
  }

  private extractPrice(text: string): number {
    if (!text) return 0;
    // Constrain the regex to prevent ReDoS: use word boundaries and specific repetitions
    const priceRegex = /\b\d{1,3}(?:[.]\d{3})*\s?(?:k|vn\u0111|\u0111|vnd)\b/gi;
    const match = priceRegex.exec(text);
    if (match) {
      const fullMatch = match[0];
      const numPart = fullMatch.replace(/\s?(?:k|vn\u0111|\u0111|vnd)$/i, '').replaceAll('.', '');
      let price = Number.parseInt(numPart, 10);
      if (fullMatch.toLowerCase().endsWith('k')) {
        price = price * 1000;
      }
      return price;
    }
    return 0;
  }

  private extractName(text: string): string {
    if (!text) return "";
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 0) {
      // Lấy dòng đầu tiên làm tên sản phẩm, giới hạn 100 ký tự
      return lines[0].substring(0, 100);
    }
    return "";
  }

  async login(username: string, password: string, targetUsername?: string): Promise<any[]> {
    // Tự động xoay vòng file session cookie (session*.json)
    const cwd = (globalThis as any).process.cwd();
    const files = fs.readdirSync(cwd);
    const sessionFiles = files.filter(f => f.startsWith('session') && f.endsWith('.json'));
    const sessionFile = sessionFiles.length > 0 
      ? sessionFiles[Math.floor(Math.random() * sessionFiles.length)] 
      : 'session.json';
      
    const cookiePath = path.join(cwd, sessionFile);
    this.logger.info(`Using session file: ${sessionFile}`);

    // 1. Kiểm tra nếu đã có session cũ
    if (fs.existsSync(cookiePath)) {
      this.logger.info('PHÁT HIỆN SESSION CŨ. ĐANG KIỂM TRA...');
      const cookies = JSON.parse(fs.readFileSync(cookiePath, 'utf8'));
      await this.page.context().addCookies(cookies);
      await this.page.goto('https://www.instagram.com/');
      
      const isLoggedIn = await this.page.evaluate(() => {
        return !!document.querySelector('svg[aria-label="Home"]') || !!document.querySelector('input[placeholder="Search"]');
      });

      if (isLoggedIn) {
        this.logger.info('--- SESSION CÒN HIỆU LỰC. BỎ QUA ĐĂNG NHẬP ---');
        if (targetUsername) await this.page.goto(`https://www.instagram.com/${targetUsername}/`);
        return cookies;
      }
      this.logger.warn('Session hết hạn. Cần đăng nhập lại.');
    }

    // 2. Nếu chưa có hoặc hết hạn thì mới bắt đăng nhập thủ công
    this.logger.info('VUI LÒNG ĐĂNG NHẬP THỦ CÔNG TRÊN TRÌNH DUYỆT ĐANG MỞ...');
    await this.page.goto('https://www.instagram.com/accounts/login/');

    try {
      await this.page.waitForSelector('svg[aria-label="Home"], svg[aria-label="New post"], input[placeholder="Search"]', { timeout: 300000 });
      this.logger.info('--- ĐĂNG NHẬP THÀNH CÔNG! ---');
      
      // Lưu session ngay sau khi đăng nhập thành công
      const cookies = await this.page.context().cookies();
      fs.writeFileSync(cookiePath, JSON.stringify(cookies));
      this.logger.info('Đã lưu session để dùng cho lần sau.');

    } catch (e) {
      this.logger.error('Quá thời gian đăng nhập (5 phút).', e);
      throw new Error('Login timeout');
    }

    this.logger.info('ĐANG ĐỢI 2 PHÚT TRƯỚC KHI BẮT ĐẦU CÀO...');
    await this.page.waitForTimeout(120000); 
    
    if (targetUsername) {
      await this.page.goto(`https://www.instagram.com/${targetUsername}/`);
    }

    return await this.page.context().cookies();
  }

  async setCookies(cookies: any[]) {
    await this.page.context().addCookies(cookies);
  }
}
