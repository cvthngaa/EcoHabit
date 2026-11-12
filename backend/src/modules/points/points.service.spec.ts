import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PointsService } from './points.service';
import { PointTransaction } from './entities/point-transaction.entity';
import { PointRule } from './entities/point-rule.entity';
import { User } from '../users/entities/user.entity';
import { AuditService } from '../audit/audit.service';
import { FraudService } from '../fraud/fraud.service';
import { PointTransactionType } from './enums/point-transaction-type.enum';
import { PointSourceType } from './enums/point-source-type.enum';

describe('PointsService', () => {
  let service: PointsService;
  let transactionRepo: jest.Mocked<Partial<Repository<PointTransaction>>>;
  let ruleRepo: jest.Mocked<Partial<Repository<PointRule>>>;
  let userRepo: jest.Mocked<Partial<Repository<User>>>;
  let auditService: jest.Mocked<Partial<AuditService>>;
  let fraudService: jest.Mocked<Partial<FraudService>>;
  let dataSource: any;

  beforeEach(async () => {
    transactionRepo = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
      exists: jest.fn(),
      query: jest.fn().mockResolvedValue([{ id: 'tx-adj', points: 50, balance_after: 150 }]),
      manager: {
        query: jest.fn(),
      } as any,
    };

    ruleRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
    };

    userRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    auditService = {
      log: jest.fn(),
    };

    fraudService = {
      checkDailyPointLimit: jest.fn().mockResolvedValue(false),
    };

    const mockManager = {
      query: jest.fn(),
      getRepository: jest.fn().mockImplementation((entity) => {
        if (entity === PointTransaction) return transactionRepo;
        if (entity === PointRule) return ruleRepo;
        return null;
      }),
    };

    dataSource = {
      transaction: jest.fn().mockImplementation((cb) => cb(mockManager)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PointsService,
        { provide: getRepositoryToken(PointTransaction), useValue: transactionRepo },
        { provide: getRepositoryToken(PointRule), useValue: ruleRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: DataSource, useValue: dataSource },
        { provide: AuditService, useValue: auditService },
        { provide: FraudService, useValue: fraudService },
      ],
    }).compile();

    service = module.get<PointsService>(PointsService);
  });

  describe('Cộng điểm (addPoint)', () => {
    it('phải từ chối cộng 0 điểm (amount must not be zero)', async () => {
      await expect(
        service.addPoint('u-1', 0, PointTransactionType.EARN, PointSourceType.TRASH_CLASSIFICATION),
      ).rejects.toThrow(BadRequestException);
    });

    it('phải cộng điểm thành công và gọi kiểm tra giới hạn điểm trong ngày', async () => {
      const mockManager = {
        query: jest.fn()
          .mockResolvedValueOnce([{ id: 'u-1' }]) // SELECT FOR UPDATE
          .mockResolvedValueOnce([ // INSERT RETURNING
            {
              id: 'tx-1',
              user_id: 'u-1',
              type: PointTransactionType.EARN,
              points: 20,
              balance_after: 120,
              source_type: PointSourceType.TRASH_CLASSIFICATION,
            },
          ])
          .mockResolvedValueOnce([]), // UPDATE users
        getRepository: jest.fn().mockReturnValue(transactionRepo),
      };

      // Mock getBalanceByUserId
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '100' }),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      dataSource.transaction = jest.fn().mockImplementation((cb) => cb(mockManager));

      const res = await service.addPoint(
        'u-1',
        20,
        PointTransactionType.EARN,
        PointSourceType.TRASH_CLASSIFICATION,
        'classif-1',
      );

      expect(res.points).toBe(20);
      expect(res.balance_after).toBe(120);
      expect(fraudService.checkDailyPointLimit).toHaveBeenCalledWith('u-1');
    });
  });

  describe('Trừ điểm đổi quà (deductPoints)', () => {
    it('phải từ chối khi số dư điểm không đủ (Not enough points)', async () => {
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '50' }), // hiện có 50 điểm
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      await expect(
        service.deductPoints('u-1', 200, PointSourceType.REDEMPTION, 'reward-1'),
      ).rejects.toThrow('Not enough points');
    });

    it('phải trừ điểm thành công khi số dư điểm lớn hơn hoặc bằng số điểm đổi quà', async () => {
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '300' }),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const mockManager = {
        query: jest.fn()
          .mockResolvedValueOnce([{ id: 'u-1' }]) // SELECT FOR UPDATE
          .mockResolvedValueOnce([ // INSERT RETURNING
            {
              id: 'tx-2',
              user_id: 'u-1',
              type: PointTransactionType.DEDUCT,
              points: -100,
              balance_after: 200,
              source_type: PointSourceType.REDEMPTION,
            },
          ])
          .mockResolvedValueOnce([]), // UPDATE users
        getRepository: jest.fn().mockReturnValue(transactionRepo),
      };

      dataSource.transaction = jest.fn().mockImplementation((cb) => cb(mockManager));

      const res = await service.deductPoints(
        'u-1',
        100,
        PointSourceType.REDEMPTION,
        'reward-1',
        'REDEMPTION',
        'Voucher EcoStore',
        mockManager as any,
      );

      expect(res.balance_after).toBe(200);
      expect(res.points).toBe(-100);
    });
  });

  describe('Lấy số dư điểm (getBalanceByUserId)', () => {
    it('phải trả về 0 nếu user chưa có bất kỳ giao dịch nào', async () => {
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: null }),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const balance = await service.getBalanceByUserId('u-new');
      expect(balance).toBe(0);
    });

    it('phải parse đúng tổng điểm tích lũy', async () => {
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '450' }),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const balance = await service.getBalanceByUserId('u-1');
      expect(balance).toBe(450);
    });
  });

  describe('Rule Points & Lịch sử & Admin operations', () => {
    it('getRulePoints: trả về rule points hoặc defaultPoints', async () => {
      ruleRepo.findOne!.mockResolvedValueOnce({ points: 50 } as any);
      const pts = await service.getRulePoints('RECYCLE_PLASTIC', 10);
      expect(pts).toBe(50);

      ruleRepo.findOne!.mockResolvedValueOnce(null);
      const defaultPts = await service.getRulePoints('UNKNOWN_RULE', 10);
      expect(defaultPts).toBe(10);
    });

    it('hasTransactionForSource: kiểm tra transaction đã tồn tại', async () => {
      transactionRepo.exists!.mockResolvedValue(true);
      const exists = await service.hasTransactionForSource('u-1', PointSourceType.TRASH_CLASSIFICATION, 'src-1');
      expect(exists).toBe(true);
    });

    it('getPoint: lấy lịch sử và gán title tương ứng', async () => {
      const qb: any = {
        select: jest.fn().mockReturnThis(),
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 'tx-1', sourceType: PointSourceType.TRASH_CLASSIFICATION, sourceId: 'cls-1' },
          { id: 'tx-2', sourceType: PointSourceType.REDEMPTION },
          { id: 'tx-3', sourceType: PointSourceType.DROPOFF_TRANSACTION },
          { id: 'tx-4', sourceType: PointSourceType.ADMIN },
          { id: 'tx-5', sourceType: PointSourceType.QUIZ, sourceId: 'Day 1' },
        ]),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);
      (transactionRepo.manager as any).query = jest.fn().mockResolvedValue([{ predicted_label: 'Chai nhựa' }]);

      const history = await service.getPoint('u-1');
      expect(history.length).toBe(5);
      expect(history[0].title).toBe('Chai nhựa');
      expect(history[1].title).toBe('Đổi quà');
      expect(history[2].title).toBe('Điểm thu gom');
      expect(history[3].title).toBe('Hệ thống thưởng');
      expect(history[4].title).toBe('Quiz: Day 1');
    });

    it('createRule: tạo rule mới hoặc ném ConflictException nếu code đã tồn tại', async () => {
      ruleRepo.findOne!.mockResolvedValueOnce({ id: 'r-1', code: 'EXISTING' } as any);
      await expect(
        service.createRule({ code: 'EXISTING', name: 'Rule Exists', points: 10 } as any),
      ).rejects.toThrow('already exists');

      ruleRepo.findOne!.mockResolvedValueOnce(null);
      ruleRepo.create = jest.fn().mockReturnValue({ id: 'r-2', code: 'NEW_RULE' });
      ruleRepo.save!.mockResolvedValueOnce({ id: 'r-2', code: 'NEW_RULE' } as any);

      const created = await service.createRule({ code: 'NEW_RULE', name: 'New Rule', points: 20 } as any);
      expect(created.id).toBe('r-2');
    });

    it('adjustUserPoints: điều chỉnh điểm thủ công bởi admin và ghi audit log', async () => {
      userRepo.findOne!.mockResolvedValue({ id: 'u-1', email: 'user@test.com' } as any);

      // getBalanceByUserId mock
      const qb: any = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '100' }),
      };
      transactionRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const mockManager = {
        getRepository: jest.fn().mockReturnValue(transactionRepo),
        query: jest.fn().mockResolvedValue([{ id: 'tx-adj', points: 50, balance_after: 150 }]),
      };
      dataSource.transaction = jest.fn().mockImplementation((cb) => cb(mockManager));

      const res = await service.adjustUserPoints('admin-1', 'u-1', {
        points: 50,
        reason: 'THUONG_DONG_GOP',
        note: 'Tặng điểm tích cực',
      } as any, 'admin@ecohabit.vn');

      expect(res.balanceAfter).toBe(150);
      expect(auditService.log).toHaveBeenCalledWith(
        'admin-1',
        'admin@ecohabit.vn',
        expect.anything(),
        'u-1',
        expect.anything(),
      );
    });
  });
});
