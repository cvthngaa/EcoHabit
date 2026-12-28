import { Injectable, Logger, NotFoundException, ForbiddenException, BadRequestException, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, DataSource } from 'typeorm';
import { Redis } from 'ioredis';
import * as crypto from 'crypto';
import { DropoffTransaction } from './entities/dropoff-transaction.entity';
import { Location } from './entities/location.entity';
import { DropoffStatus } from './enums/dropoff-status.enum';
import { LocationCapabilityType } from './enums/location-capability-type.enum';
import { PartnersService } from '../partner/partners.service';
import { PointsService } from '../points/points.service';
import { PointTransactionType } from '../points/enums/point-transaction-type.enum';

import { PointSourceType } from '../points/enums/point-source-type.enum';
import { PartnerRoleType } from '../partner/enum/partner-role-type.enum';
import { FraudService } from '../fraud/fraud.service';
import { LocationStatus } from './enums/location-status.enum';
import { BadgesService } from '../badges/badges.service';
import { JwtService } from '@nestjs/jwt';
import { ScanUserQrDto } from './dto/scan-user-qr.dto';
import { AcceptedWasteType } from './entities/accepted-waste-type.entity';

@Injectable()
export class CollectionTransactionsService {
  private readonly logger = new Logger(CollectionTransactionsService.name);
  private redisWarningLogged = false;

  constructor(
    @InjectRepository(DropoffTransaction)
    private readonly dropoffRepo: Repository<DropoffTransaction>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    private readonly partnersService: PartnersService,
    private readonly pointsService: PointsService,
    private readonly fraudService: FraudService,
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
    @Optional() private readonly badgesService: BadgesService,
  ) {
    const redisUrl = process.env.REDIS_URL?.trim();
    const redisOptions = {
      retryStrategy: (times: number) => (times > 3 ? null : Math.min(times * 500, 2000)),
      maxRetriesPerRequest: 1,
    };
    if (redisUrl && redisUrl.startsWith('redis')) {
      this.redisClient = new Redis(redisUrl, redisOptions);
    } else {
      this.redisClient = new Redis(redisOptions); // localhost:6379
    }
    this.redisClient.on('error', (err: Error) => {
      if (!this.redisWarningLogged) {
        this.redisWarningLogged = true;
        this.logger.warn(
          `Redis unavailable (${err.message}). Falling back to in-memory QR replay protection.`,
        );
      }
    });
  }

  private redisClient: Redis;
  private localUsedTokens = new Set<string>();

  // ✅ OPTION 3: PARTNER QUÉT MÃ QR CỦA USER
  async scanUserQr(partnerUserId: string, data: ScanUserQrDto) {
    // 1. Kiểm tra Partner có quyền COLLECTOR và có sở hữu Location này không
    const partnerProfile = await this.partnersService.getPartnerSummaryByUserId(partnerUserId);
    if (!partnerProfile || !partnerProfile.roleTypes.includes(PartnerRoleType.COLLECTOR)) {
      throw new ForbiddenException('Bạn không có quyền thu gom.');
    }

    const location = await this.locationRepo.findOne({
      where: { id: data.locationId },
      relations: ['partnerProfile'],
    });

    if (!location) {
      throw new NotFoundException('Trạm thu gom không tồn tại.');
    }

    if (location.partnerProfile?.id !== partnerProfile.id) {
      throw new ForbiddenException('Bạn không có quyền quản lý trạm thu gom này.');
    }

    // 2. Giải mã qrToken từ máy User
    if (location.status !== LocationStatus.APPROVED) {
      throw new BadRequestException('Trạm thu gom này hiện không hoạt động.');
    }

    let userId = '';
    try {
      const decoded = this.jwtService.verify(data.qrToken);
      if (decoded.type !== 'PERSONAL_QR') {
        throw new Error('Invalid token type');
      }
      userId = decoded.sub;
    } catch (e) {
      throw new BadRequestException('Mã QR không hợp lệ hoặc đã hết hạn.');
    }

    // 2.5 Chống Replay Attack (Mỗi QR token chỉ được dùng 1 lần)
    const tokenHash = crypto.createHash('sha256').update(data.qrToken).digest('hex');
    const redisKey = `used_qr:${tokenHash}`;
    let isUsed: string | null = null;

    if (this.localUsedTokens.has(tokenHash)) {
      isUsed = '1';
    } else if (this.redisClient && this.redisClient.status === 'ready') {
      try {
        isUsed = await Promise.race([
          this.redisClient.get(redisKey),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
        ]);
      } catch {}
    }

    if (isUsed) {
      await this.fraudService.flagDuplicateQr({
        userId,
        locationId: location.id,
        tokenHash,
      });
      throw new BadRequestException('Mã QR này đã được sử dụng. Vui lòng tạo mã mới.');
    }

    // Lưu vào Local Set & Redis
    this.localUsedTokens.add(tokenHash);
    const cleanupTimer = setTimeout(() => this.localUsedTokens.delete(tokenHash), 5 * 60 * 1000);
    cleanupTimer.unref?.();

    if (this.redisClient && this.redisClient.status === 'ready') {
      try {
        await Promise.race([
          this.redisClient.set(redisKey, '1', 'EX', 300),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 300)),
        ]);
      } catch {}
    }

    await this.fraudService.checkAbnormalCollectionVolume({
      userId,
      locationId: location.id,
      quantityValue: data.quantityValue,
      quantityUnit: data.quantityUnit,
      pointsAwarded: data.pointsAwarded,
    });

    // 3. Tính toán và kiểm soát trần điểm thưởng (tối đa 100 điểm / lượt nộp rác để tránh gian lận)
    const pointsAwarded = Math.min(Math.max(0, Number(data.pointsAwarded) || 0), 100);

    const saved = await this.dataSource.transaction(async (manager) => {
      const dropoff = manager.create(DropoffTransaction, {
        location: { id: location.id } as any,
        user: { id: userId } as any,
        status: DropoffStatus.VERIFIED,
        confirmedAt: new Date(),
        verifiedBy: { id: partnerUserId } as any,
        pointsAwarded: pointsAwarded,
        quantityValue: data.quantityValue ?? null,
        quantityUnit: data.quantityUnit ?? null,
      });

      if (data.acceptedWasteTypeId) {
        dropoff.acceptedWasteType = { id: data.acceptedWasteTypeId } as AcceptedWasteType;
      }

      const savedTx = await manager.save(DropoffTransaction, dropoff);

      // 4. Cộng điểm cho User
      if (pointsAwarded > 0) {
        await this.pointsService.addPoint(
          userId,
          pointsAwarded,
          PointTransactionType.EARN,
          PointSourceType.DROPOFF_TRANSACTION,
          savedTx.id,
          undefined,
          undefined,
          manager,
        );
      }
      return savedTx;
    });

    // Evaluate badge conditions asynchronously
    if (this.badgesService) {
      void this.badgesService.evaluateUserBadges(userId);
    }

    return saved;
  }

  async getMyCheckins(userId: string) {
    return this.dropoffRepo.find({
      where: { user: { id: userId } },
      relations: ['location', 'acceptedWasteType'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAdminTransactions() {
    return this.dropoffRepo.find({
      relations: ['user', 'location', 'acceptedWasteType'],
      order: { createdAt: 'DESC' },
      take: 100
    });
  }

  async getPartnerTransactions(userId: string) {
    const partnerProfile = await this.partnersService.getPartnerSummaryByUserId(userId);
    if (!partnerProfile || !partnerProfile.roleTypes.includes(PartnerRoleType.COLLECTOR)) {
      throw new ForbiddenException('Only approved collectors can view these transactions');
    }

    return this.dropoffRepo.find({
      where: { location: { partnerProfile: { id: partnerProfile.id } } },
      relations: ['user', 'location', 'acceptedWasteType'],
      order: { createdAt: 'DESC' },
    });
  }

}
