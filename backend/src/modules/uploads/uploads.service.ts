// uploads.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(file: Express.Multer.File) {
    try {
      const uploadPromise = cloudinary.uploader.upload(file.path);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Cloudinary timeout')), 4000),
      );
      const result: any = await Promise.race([uploadPromise, timeoutPromise]);

      if (file.path) {
        await fs.unlink(file.path).catch(() => {});
      }

      return {
        url: result.secure_url,
        public_id: result.public_id,
      };
    } catch (err) {
      // Fallback for offline demo or slow network
      this.logger.warn(`Cloudinary upload skipped or timed out: ${(err as Error).message}. Using local path.`);
      const filename = path.basename(file.path || 'sample.jpg');
      return {
        url: `/uploads/${filename}`,
        public_id: `local_${Date.now()}`,
      };
    }
  }
}
