import fs from 'node:fs';
import path from 'node:path';

export interface CrawlMetrics {
  startTime: Date;
  endTime?: Date;
  target: string;
  totalAttempted: number;
  totalSuccessful: number;
  totalFailed: number;
  carouselCount: number;
  singleImageCount: number;
  videoCount: number;
  totalLikes: number;
  errors: string[];
}

export class MetricsService {
  private readonly metrics: CrawlMetrics;
  private readonly reportPath: string;

  constructor(target: string) {
    this.metrics = {
      startTime: new Date(),
      target,
      totalAttempted: 0,
      totalSuccessful: 0,
      totalFailed: 0,
      carouselCount: 0,
      singleImageCount: 0,
      videoCount: 0,
      totalLikes: 0,
      errors: []
    };
    // Lưu vào thư mục docs của dự án để dễ xem
    this.reportPath = path.join(process.cwd(), '../../docs/THESIS_CRAWL_REPORT.md');
  }

  recordSuccess(post: any) {
    this.metrics.totalSuccessful++;
    this.metrics.totalLikes += post.like_count || 0;
    
    if (post.carousel_media) {
      this.metrics.carouselCount++;
    } else if (post.is_video) {
      this.metrics.videoCount++;
    } else {
      this.metrics.singleImageCount++;
    }
  }

  recordFailure(error: string) {
    this.metrics.totalFailed++;
    this.metrics.errors.push(error);
  }

  recordAttempt() {
    this.metrics.totalAttempted++;
  }

  async generateReport() {
    this.metrics.endTime = new Date();
    const duration = (this.metrics.endTime.getTime() - this.metrics.startTime.getTime()) / 1000;
    
    const reportContent = `
## 📊 BÁO CÁO DỮ LIỆU CÀO (THESIS METRICS) - ${this.metrics.startTime.toLocaleString()}
- **Đối tượng cào**: \`${this.metrics.target}\`
- **Thời gian bắt đầu**: ${this.metrics.startTime.toLocaleTimeString()}
- **Thời gian hoàn thành**: ${this.metrics.endTime.toLocaleTimeString()}
- **Tổng thời gian**: ${duration.toFixed(2)} giây
- **Tốc độ trung bình**: ${(duration / (this.metrics.totalSuccessful || 1)).toFixed(2)} giây/post

### 📈 Chỉ số hiệu năng (Performance)
| Chỉ số | Giá trị |
| :--- | :--- |
| Tổng số bài viết quét được | ${this.metrics.totalAttempted} |
| Cào thành công | ${this.metrics.totalSuccessful} |
| Cào thất bại | ${this.metrics.totalFailed} |
| Tỉ lệ thành công | ${((this.metrics.totalSuccessful / (this.metrics.totalAttempted || 1)) * 100).toFixed(2)}% |

### 📂 Phân loại dữ liệu (Data Classification)
| Loại Media | Số lượng |
| :--- | :--- |
| Bài viết Carousel (Nhiều ảnh) | ${this.metrics.carouselCount} |
| Ảnh đơn (Single Image) | ${this.metrics.singleImageCount} |
| Video/Reels | ${this.metrics.videoCount} |
| **Tổng Likes thu thập** | **${this.metrics.totalLikes}** |

---
*Báo cáo này được tạo tự động để phục vụ phản biện đồ án DealWear.*
\n`;

    // Append vào file báo cáo trong docs
    fs.appendFileSync(this.reportPath, reportContent);
    console.log(`\n[✔] Đã cập nhật báo cáo số liệu vào: docs/THESIS_CRAWL_REPORT.md`);
  }
}
