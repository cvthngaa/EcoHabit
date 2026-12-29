import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Khớp cấu hình SSL trong app.module.ts để chạy migration lên Neon/Supabase.
  ssl:
    process.env.DB_SSL === 'true'
      ? { rejectUnauthorized: true }
      : process.env.DB_SSL === 'no-verify'
        ? { rejectUnauthorized: false }
        : false,
  synchronize: false,
  logging: false,
  entities: [join(__dirname, '/**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, '/migrations/**/*{.ts,.js}')],
  subscribers: [],
});
