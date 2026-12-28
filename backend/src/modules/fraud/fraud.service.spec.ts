import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { FraudService } from './fraud.service';
import { FraudFlag } from './entities/fraud-flag.entity';
import { AuditService } from '../audit/audit.service';
import { FraudStatus } from './enums/fraud-status.enum';
import { FraudSeverity } from './enums/fraud-severity.enum';
import { FraudSourceType } from './enums/fraud-source-type.enum';

describe('FraudService', () => {
  let service: FraudService;
  let fraudFlagRepo: jest.Mocked<Partial<Repository<FraudFlag>>>;
  let auditService: jest.Mocked<Partial<AuditService>>;

  beforeEach(async () => {
    fraudFlagRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
      create: jest.fn().mockImplementation((dto) => ({ id: 'flag-1', ...dto })),
      count: jest.fn().mockResolvedValue(0),
      createQueryBuilder: jest.fn(),
      manager: {
        query: jest.fn(),
      } as any,
    };

    auditService = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FraudService,
        { provide: getRepositoryToken(FraudFlag), useValue: fraudFlagRepo },
        { provide: AuditService, useValue: auditService },
      ],
    }).compile();

    service = module.get<FraudService>(FraudService);
  });

  describe('Tạo cảnh báo gian lận (createFlag)', () => {
    it('không tạo cờ trùng lặp nếu cờ cùng user và mã vi phạm đang OPEN', async () => {
      const existingFlag = {
        id: 'existing-flag',
        flagCode: 'DAILY_POINT_LIMIT_EXCEEDED',
        status: FraudStatus.OPEN,
      } as any;

      fraudFlagRepo.findOne!.mockResolvedValue(existingFlag);

      const flag = await service.createFlag({
        userId: 'u-1',
        sourceType: FraudSourceType.POINTS,
        flagCode: 'DAILY_POINT_LIMIT_EXCEEDED',
        description: 'Vượt điểm',
        severity: FraudSeverity.HIGH,
      });

      expect(flag).toBe(existingFlag);
      expect(fraudFlagRepo.save).not.toHaveBeenCalled();
    });

    it('tạo cờ mới thành công khi chưa tồn tại cờ vi phạm tương tự', async () => {
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve({ id: 'new-flag', ...dto }));

      const flag = await service.createFlag({
        userId: 'u-1',
        sourceType: FraudSourceType.POINTS,
        flagCode: 'DAILY_POINT_LIMIT_EXCEEDED',
        description: 'Vượt điểm ngày',
        severity: FraudSeverity.HIGH,
      });

      expect(flag?.id).toBeDefined();
      expect(fraudFlagRepo.save).toHaveBeenCalled();
    });
  });

  describe('Phát hiện giao dịch bất thường (Rules Detection)', () => {
    it('flagDuplicateQr: phải tạo cờ HIGH severity khi phát hiện mã QR dùng lại (Replay attack)', async () => {
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      await service.flagDuplicateQr({
        userId: 'u-1',
        locationId: 'loc-1',
        tokenHash: 'sha256-hash-value',
      });

      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'DUPLICATE_QR',
          severity: FraudSeverity.HIGH,
          sourceType: FraudSourceType.COLLECTION,
        }),
      );
    });

    it('checkAbnormalCollectionVolume: trả true và tạo cờ khi khối lượng nộp rác vượt 50kg', async () => {
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      const isAbnormal = await service.checkAbnormalCollectionVolume({
        userId: 'u-1',
        locationId: 'loc-1',
        quantityValue: 60, // 60 kg > ngưỡng 50kg
        quantityUnit: 'KG',
      });

      expect(isAbnormal).toBe(true);
      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'ABNORMAL_VOLUME',
          severity: FraudSeverity.HIGH,
        }),
      );
    });

    it('checkDailyPointLimit: trả true và gắn cờ khi tổng điểm EARN trong ngày > 500', async () => {
      fraudFlagRepo.manager.query = jest.fn().mockResolvedValue([
        { total: '550' }, // 550 điểm > 500
      ]);
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      const isExceeded = await service.checkDailyPointLimit('u-1');

      expect(isExceeded).toBe(true);
      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'DAILY_POINT_LIMIT_EXCEEDED',
          severity: FraudSeverity.HIGH,
        }),
      );
    });

    it('checkRewardAbuse: trả true và gắn cờ khi số lần đổi quà trong ngày >= 5', async () => {
      fraudFlagRepo.manager.query = jest.fn().mockResolvedValue([
        { count: '5' }, // 5 lần đổi quà
      ]);
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      const isAbuse = await service.checkRewardAbuse('user-1', 'rew-1');

      expect(isAbuse).toBe(true);
      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'REWARD_REDEMPTION_FREQUENCY_HIGH',
          severity: FraudSeverity.MEDIUM,
        }),
      );
    });

    it('checkAiClassificationAbuse: tạo cờ cảnh báo khi số lần scan ảnh rác trong ngày > 20', async () => {
      fraudFlagRepo.manager.query = jest.fn().mockResolvedValue([
        { count: '25' }, // 25 lần
      ]);
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      await service.checkAiClassificationAbuse('user-1');

      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'AI_CLASSIFICATION_FREQUENCY_HIGH',
          severity: FraudSeverity.LOW,
        }),
      );
    });
  });

  describe('Cập nhật trạng thái cờ gian lận (updateFlagStatus)', () => {
    it('phải ném NotFoundException nếu cờ không tồn tại', async () => {
      fraudFlagRepo.findOne!.mockResolvedValue(null);

      await expect(
        service.updateFlagStatus('invalid-id', { status: FraudStatus.RESOLVED }, 'admin-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('phải cập nhật trạng thái và ghi log audit cho admin', async () => {
      const existingFlag = {
        id: 'flag-1',
        flagCode: 'DUPLICATE_QR',
        status: FraudStatus.OPEN,
        user: { id: 'u-1' },
      } as any;

      fraudFlagRepo.findOne!.mockResolvedValue(existingFlag);
      fraudFlagRepo.save!.mockImplementation((flag) => Promise.resolve(flag as any));

      const updated = await service.updateFlagStatus(
        'flag-1',
        { status: FraudStatus.RESOLVED, reviewNote: 'Đã xác minh nhầm lẫn' },
        'admin-1',
        'admin@ecohabit.vn',
      );

      expect(updated.status).toBe(FraudStatus.RESOLVED);
      expect(auditService.log).toHaveBeenCalled();
    });
  });

  describe('Admin Quản lý Flags & Kiểm tra spam dồn dập', () => {
    it('listFlags: phân trang và lọc cờ gian lận', async () => {
      const qb: any = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[ { id: 'flag-1' } as any ], 1]),
      };
      fraudFlagRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const res = await service.listFlags({
        status: FraudStatus.OPEN,
        severity: FraudSeverity.HIGH,
        sourceType: FraudSourceType.POINTS,
      } as any);

      expect(res.data.length).toBe(1);
      expect(res.meta.total).toBe(1);
    });

    it('getFlagDetail: trả về chi tiết cờ hoặc ném NotFoundException', async () => {
      fraudFlagRepo.findOne!.mockResolvedValueOnce({ id: 'flag-1' } as any);
      const detail = await service.getFlagDetail('flag-1');
      expect(detail.id).toBe('flag-1');

      fraudFlagRepo.findOne!.mockResolvedValueOnce(null);
      await expect(service.getFlagDetail('not-exist')).rejects.toThrow(NotFoundException);
    });

    it('checkQuizAbuse: tạo cờ khi phát hiện nộp quiz lặp lại trong ngày', async () => {
      fraudFlagRepo.findOne!.mockResolvedValue(null);
      fraudFlagRepo.save!.mockImplementation((dto: any) => Promise.resolve(dto));

      await service.checkQuizAbuse('u-1', 'topic-123');
      expect(fraudFlagRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          flagCode: 'QUIZ_REPEAT_ATTEMPT',
          severity: FraudSeverity.LOW,
          sourceType: FraudSourceType.QUIZ,
        }),
      );
    });

    it('getStats: tổng hợp thống kê số lượng flag cho admin', async () => {
      fraudFlagRepo.count!.mockResolvedValue(10);
      const qb: any = {
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([{ sourceType: 'POINTS', count: '5' }]),
        getCount: jest.fn().mockResolvedValue(2),
      };
      fraudFlagRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const stats = await service.getStats();
      expect(stats.total).toBe(10);
      expect(stats.bySourceType['POINTS']).toBe(5);
      expect(stats.recentOpenCount).toBe(2);
    });
  });
});
