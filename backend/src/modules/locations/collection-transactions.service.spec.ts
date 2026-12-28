import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { CollectionTransactionsService } from './collection-transactions.service';
import { DropoffTransaction } from './entities/dropoff-transaction.entity';
import { Location } from './entities/location.entity';
import { PartnersService } from '../partner/partners.service';
import { PointsService } from '../points/points.service';
import { FraudService } from '../fraud/fraud.service';
import { BadgesService } from '../badges/badges.service';
import { PartnerRoleType } from '../partner/enum/partner-role-type.enum';
import { LocationStatus } from './enums/location-status.enum';

jest.mock('ioredis', () => {
  const mRedis = jest.fn().mockImplementation(() => ({
    status: 'ready',
    on: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  }));
  return { Redis: mRedis, default: mRedis };
});

describe('CollectionTransactionsService', () => {
  let service: CollectionTransactionsService;
  let dropoffRepo: any;
  let locationRepo: any;
  let partnersService: any;
  let pointsService: any;
  let fraudService: any;
  let jwtService: any;
  let badgesService: any;
  let dataSource: any;
  let mockRedis: any;

  beforeEach(async () => {
    dropoffRepo = {
      find: jest.fn(),
    };

    locationRepo = {
      findOne: jest.fn(),
    };

    partnersService = {
      getPartnerSummaryByUserId: jest.fn(),
    };

    pointsService = {
      addPoint: jest.fn().mockResolvedValue({}),
    };

    fraudService = {
      flagDuplicateQr: jest.fn().mockResolvedValue(undefined),
      checkAbnormalCollectionVolume: jest.fn().mockResolvedValue(false),
    };

    jwtService = {
      verify: jest.fn(),
    };

    badgesService = {
      evaluateUserBadges: jest.fn().mockResolvedValue(undefined),
    };

    const mockManager = {
      create: jest.fn().mockImplementation((entity, dto) => ({ id: 'tx-123', ...dto })),
      save: jest.fn().mockImplementation((entity, dto) => Promise.resolve({ id: 'tx-123', ...dto })),
    };

    dataSource = {
      transaction: jest.fn().mockImplementation((cb) => cb(mockManager)),
    };

    mockRedis = {
      status: 'ready',
      get: jest.fn(),
      set: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CollectionTransactionsService,
        { provide: getRepositoryToken(DropoffTransaction), useValue: dropoffRepo },
        { provide: getRepositoryToken(Location), useValue: locationRepo },
        { provide: PartnersService, useValue: partnersService },
        { provide: PointsService, useValue: pointsService },
        { provide: FraudService, useValue: fraudService },
        { provide: JwtService, useValue: jwtService },
        { provide: BadgesService, useValue: badgesService },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<CollectionTransactionsService>(CollectionTransactionsService);
    (service as any).redisClient = mockRedis;
  });

  describe('scanUserQr', () => {
    it('từ chối nếu partner không có vai trò COLLECTOR', async () => {
      partnersService.getPartnerSummaryByUserId.mockResolvedValue({
        id: 'pp-1',
        roleTypes: [PartnerRoleType.REWARD_PROVIDER], // Không có COLLECTOR
      });

      await expect(
        service.scanUserQr('partner-u1', { locationId: 'loc-1', qrToken: 'tok' } as any),
      ).rejects.toThrow(ForbiddenException);
    });

    it('từ chối nếu trạm thu gom không thuộc sở hữu của partner', async () => {
      partnersService.getPartnerSummaryByUserId.mockResolvedValue({
        id: 'pp-1',
        roleTypes: [PartnerRoleType.COLLECTOR],
      });

      locationRepo.findOne.mockResolvedValue({
        id: 'loc-1',
        partnerProfile: { id: 'other-partner' }, // Thuộc đối tác khác
      });

      await expect(
        service.scanUserQr('partner-u1', { locationId: 'loc-1', qrToken: 'tok' } as any),
      ).rejects.toThrow('Bạn không có quyền quản lý trạm thu gom này');
    });

    it('từ chối và ghi cờ fraud khi phát hiện Replay Attack (QR token dùng lại)', async () => {
      partnersService.getPartnerSummaryByUserId.mockResolvedValue({
        id: 'pp-1',
        roleTypes: [PartnerRoleType.COLLECTOR],
      });

      locationRepo.findOne.mockResolvedValue({
        id: 'loc-1',
        status: LocationStatus.APPROVED,
        partnerProfile: { id: 'pp-1' },
      });

      jwtService.verify.mockReturnValue({ sub: 'user-1', type: 'PERSONAL_QR' });
      mockRedis.get.mockResolvedValue('1'); // Đã có trong redis -> Replay attack

      await expect(
        service.scanUserQr('partner-u1', { locationId: 'loc-1', qrToken: 'duplicate-token' } as any),
      ).rejects.toThrow('Mã QR này đã được sử dụng');

      expect(fraudService.flagDuplicateQr).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-1', locationId: 'loc-1' }),
      );
    });

    it('xác nhận giao dịch nộp rác thành công và cộng điểm cho user', async () => {
      partnersService.getPartnerSummaryByUserId.mockResolvedValue({
        id: 'pp-1',
        roleTypes: [PartnerRoleType.COLLECTOR],
      });

      locationRepo.findOne.mockResolvedValue({
        id: 'loc-1',
        status: LocationStatus.APPROVED,
        partnerProfile: { id: 'pp-1' },
      });

      jwtService.verify.mockReturnValue({ sub: 'user-1', type: 'PERSONAL_QR' });
      mockRedis.get.mockResolvedValue(null); // Chưa dùng

      const res = await service.scanUserQr('partner-u1', {
        locationId: 'loc-1',
        qrToken: 'valid-qr-token',
        quantityValue: 5,
        quantityUnit: 'KG',
        pointsAwarded: 50,
      } as any);

      expect(res.id).toBe('tx-123');
      expect(pointsService.addPoint).toHaveBeenCalled();
      expect(mockRedis.set).toHaveBeenCalled();
      expect(badgesService.evaluateUserBadges).toHaveBeenCalledWith('user-1');
    });
  });

  describe('Xem lịch sử nộp rác', () => {
    it('getMyCheckins: trả về danh sách lượt nộp rác của user', async () => {
      dropoffRepo.find.mockResolvedValue([{ id: 'tx-1' }]);
      const res = await service.getMyCheckins('user-1');
      expect(res.length).toBe(1);
    });
  });
});

