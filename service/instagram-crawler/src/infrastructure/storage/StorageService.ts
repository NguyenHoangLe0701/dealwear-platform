import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import axios from 'axios';
import fs from 'node:fs';
import path from 'node:path';
import { Logger } from '../logger/Logger';

export class StorageService {
  private readonly s3Client: S3Client | null = null;
  private readonly supabaseClient: SupabaseClient | null = null;
  private readonly logger = new Logger('StorageService');
  private readonly mode: 'SUPABASE' | 'S3' | 'LOCAL';

  constructor() {
    // 1. Kiểm tra Supabase (Ưu tiên số 1)
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY !== 'xxx') {
      const supabaseUrl = process.env.SUPABASE_URL ?? '';
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
      this.supabaseClient = createClient(supabaseUrl, supabaseKey);
      this.mode = 'SUPABASE';
      this.logger.info('StorageService initialized with Supabase Storage');
    } 
    // 2. Kiểm tra S3/R2 (Ưu tiên số 2)
    else if (process.env.STORAGE_ACCESS_KEY_ID && process.env.STORAGE_ACCESS_KEY_ID !== 'xxx') {
      this.s3Client = new S3Client({
        region: 'auto',
        endpoint: process.env.STORAGE_ENDPOINT ?? '',
        credentials: {
          accessKeyId: process.env.STORAGE_ACCESS_KEY_ID ?? '',
          secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY ?? '',
        },
      });
      this.mode = 'S3';
      this.logger.info('StorageService initialized with S3/R2');
    } 
    // 3. Fallback về Local
    else {
      this.mode = 'LOCAL';
      this.logger.info('StorageService initialized with Local Storage (Fallback)');
      
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'instagram');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
    }
  }

  async downloadAndUpload(url: string, key: string): Promise<string> {
    try {
      this.logger.info(`Downloading media from Instagram: ${url}`);
      const response = await axios.get(url, { responseType: 'arraybuffer' });
      const buffer = Buffer.from(response.data);
      const contentType = response.headers['content-type'] as string;

      if (this.mode === 'SUPABASE') {
        const { error } = await this.supabaseClient!.storage
          .from(process.env.SUPABASE_BUCKET || 'instagram-media')
          .upload(key, buffer, {
            contentType,
            upsert: true
          });

        if (error) throw error;

        const bucket = process.env.SUPABASE_BUCKET || 'instagram-media';
        const { data: urlData } = this.supabaseClient!.storage
          .from(bucket)
          .getPublicUrl(key);

        return urlData.publicUrl;
      }

      if (this.mode === 'S3') {
        const command = new PutObjectCommand({
          Bucket: process.env.STORAGE_BUCKET,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        });

        await this.s3Client!.send(command);
        return `${process.env.STORAGE_PUBLIC_URL}/${key}`;
      }

      // LOCAL FALLBACK
      const localPath = path.join(process.cwd(), 'public', 'uploads', key);
      const dir = path.dirname(localPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      
      fs.writeFileSync(localPath, buffer);
      const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`;
      return `${baseUrl}/uploads/${key}`;

    } catch (e) {
      this.logger.error(`Failed to download/upload media: ${url}`, e);
      throw e;
    }
  }
}
