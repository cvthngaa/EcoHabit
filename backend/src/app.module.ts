import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from './common/redis/redis.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AiModule } from './modules/ai/ai.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { PointsModule } from './modules/points/points.module';
import { RewardsModule } from './modules/rewards/rewards.module';
import { LocationsModule } from './modules/locations/locations.module';
import { QuizModule } from './modules/quiz/quiz.module';
import { PartnersModule } from './modules/partner/partners.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuditModule } from './modules/audit/audit.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { FraudModule } from './modules/fraud/fraud.module';
import { BadgesModule } from './modules/badges/badges.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    RedisModule,

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: Number(configService.get<string>('DB_PORT')),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        // Neon/Supabase bắt buộc SSL; local Docker Postgres để DB_SSL trống/false.
        // DB_SSL=no-verify chỉ dùng khi nhà cung cấp dùng chứng chỉ tự ký.
        ssl:
          configService.get<string>('DB_SSL') === 'true'
            ? { rejectUnauthorized: true }
            : configService.get<string>('DB_SSL') === 'no-verify'
              ? { rejectUnauthorized: false }
              : false,
        autoLoadEntities: true,
        synchronize: false,
      }),
    }),

    HealthModule,
    AuthModule,
    UsersModule,
    AiModule,
    UploadsModule,
    PointsModule,
    RewardsModule,
    LocationsModule,
    QuizModule,
    PartnersModule,
    AdminModule,
    AuditModule,
    DashboardModule,
    FraudModule,
    BadgesModule,
    LeaderboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }

