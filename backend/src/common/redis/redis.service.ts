import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  public readonly client: Redis;

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL')?.trim();
    const redisOptions = {
      retryStrategy: (times: number) =>
        times > 3 ? null : Math.min(times * 500, 2000),
      maxRetriesPerRequest: 1,
      lazyConnect: process.env.NODE_ENV === 'test',
    };

    if (redisUrl && redisUrl.startsWith('redis')) {
      this.client = new Redis(redisUrl, redisOptions);
    } else {
      if (process.env.NODE_ENV !== 'test') {
        this.logger.warn(
          '[REDIS] REDIS_URL is invalid or missing. Falling back to localhost:6379.',
        );
      }
      this.client = new Redis(redisOptions);
    }

    this.client.on('error', (err: Error) => {
      this.logger.warn(`[REDIS] Connection error: ${err.message}`);
    });
  }

  onModuleDestroy() {
    this.client.disconnect();
  }
}
