import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RewardsService } from './rewards.service';
import { Reward } from './entities/reward.entity';
import { Redemption } from './entities/redemption.entity';
import { RewardPickupOption } from './entities/reward-pickup-option.entity';
import { PointsService } from '../points/points.service';
import { AuditService } from '../audit/audit.service';
import { FraudService } from '../fraud/fraud.service';
import { RewardStatus } from './enums/reward-status.enum';
import { RedemptionStatus } from './enums/redemption-status.enum';

describe('RewardsService', () => {
  let service: RewardsService;
  let rewardRepo: jest.Mocked<Partial<Repository<Reward>>>;
  let redemptionRepo: jest.Mocked<Partial<Repository<Redemption>>>;
  let pickupOptionRepo: jest.Mocked<Partial<Repository<RewardPickupOption>>>;
  let pointsService: jest.Mocked<Partial<PointsService>>;
  let auditService: jest.Mocked<Partial<AuditService>>;
  let fraudService: jest.Mocked<Partial<FraudService>>;
  let dataSource: any;

  beforeEach(async () => {
    rewardRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      save: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    redemptionRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    };

    pickupOptionRepo = {
      find: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      create: jest.fn().mockImplementation((dto) => dto),
    };

    pointsService = {
      deductPoints: jest.fn(),
      addPoint: jest.fn().mockResolvedValue({}),
    };

    auditService = {
      log: jest.fn(),
    };

    fraudService = {
      checkRewardAbuse: jest.fn().mockResolvedValue(false),
    };

    dataSource = {
      transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RewardsService,
        { provide: getRepositoryToken(Reward), useValue: rewardRepo },
        { provide: getRepositoryToken(Redemption), useValue: redemptionRepo },
        { provide: getRepositoryToken(RewardPickupOption), useValue: pickupOptionRepo },
        { provide: PointsService, useValue: pointsService },
        { provide: AuditService, useValue: auditService },
        { provide: FraudService, useValue: fraudService },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<RewardsService>(RewardsService);
  });

  describe('Đổi quà tặng (redeemReward)', () => {
    it('phải từ chối khi không tìm thấy phần thưởng trong hệ thống', async () => {
      const mockQueryBuilder: any = {
        where: jest.fn().mockReturnThis(),
        setLock: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return rewardRepo;
          if (entity === Redemption) return redemptionRepo;
          if (entity === RewardPickupOption) return pickupOptionRepo;
        }),
        createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      };

      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      await expect(service.redeemReward('user-1', { rewardId: 'non-existent' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('phải từ chối khi phần thưởng đã hết hàng (stock <= 0)', async () => {
      const mockReward = {
        id: 'rew-1',
        name: 'Túi vải Canvas',
        status: RewardStatus.ACTIVE,
        stock: 0, // hết hàng
        pointsCost: 500,
        pickupOptions: [],
      };

      const mockQueryBuilder: any = {
        where: jest.fn().mockReturnThis(),
        setLock: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockReward),
      };

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return rewardRepo;
          if (entity === Redemption) return redemptionRepo;
          if (entity === RewardPickupOption) return { find: jest.fn().mockResolvedValue([]) };
        }),
        createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      };

      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      await expect(service.redeemReward('user-1', { rewardId: 'rew-1' })).rejects.toThrow(
        'Reward is out of stock',
      );
    });

    it('phải từ chối khi người dùng không đủ điểm (rethrow từ pointsService)', async () => {
      const mockReward = {
        id: 'rew-1',
        name: 'Bình giữ nhiệt Eco',
        status: RewardStatus.ACTIVE,
        stock: 10,
        pointsCost: 1500,
        pickupOptions: [],
      };

      const mockQueryBuilder: any = {
        where: jest.fn().mockReturnThis(),
        setLock: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockReward),
      };

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return rewardRepo;
          if (entity === Redemption) return {
            create: jest.fn().mockReturnValue({ id: 'red-1' }),
            save: jest.fn().mockResolvedValue({ id: 'red-1' }),
          };
          if (entity === RewardPickupOption) return { find: jest.fn().mockResolvedValue([]) };
        }),
        createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      };

      pointsService.deductPoints!.mockRejectedValue(new BadRequestException('Not enough points'));
      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      await expect(service.redeemReward('user-1', { rewardId: 'rew-1' })).rejects.toThrow(
        'Not enough points',
      );
    });

    it('phải đổi quà thành công: trừ điểm đúng, giảm 1 tồn kho, kiểm tra abuse', async () => {
      const mockReward = {
        id: 'rew-1',
        name: 'Voucher Green Cafe',
        status: RewardStatus.ACTIVE,
        stock: 5,
        pointsCost: 400,
        pickupOptions: [],
      };

      const mockQueryBuilder: any = {
        where: jest.fn().mockReturnThis(),
        setLock: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockReward),
      };

      const mockSavedRedemption = {
        id: 'red-123',
        pointsSpent: 400,
        status: RedemptionStatus.FULFILLED,
      };

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return { save: jest.fn().mockResolvedValue(mockReward) };
          if (entity === Redemption) return {
            create: jest.fn().mockReturnValue(mockSavedRedemption),
            save: jest.fn().mockResolvedValue(mockSavedRedemption),
          };
          if (entity === RewardPickupOption) return { find: jest.fn().mockResolvedValue([]) };
        }),
        createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
      };

      pointsService.deductPoints!.mockResolvedValue({
        balanceAfter: 600,
      } as any);

      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      const res = await service.redeemReward('user-1', { rewardId: 'rew-1' });

      expect(res.pointsSpent).toBe(400);
      expect(res.balanceAfter).toBe(600);
      expect(mockReward.stock).toBe(4); // 5 - 1 = 4
      expect(fraudService.checkRewardAbuse).toHaveBeenCalledWith('user-1', 'rew-1');
    });
  });

  describe('Xem danh mục phần thưởng', () => {
    it('getAllRewards chỉ lấy các phần thưởng có status ACTIVE', async () => {
      rewardRepo.find!.mockResolvedValue([
        { id: '1', name: 'Quà A', status: RewardStatus.ACTIVE } as any,
      ]);

      const res = await service.getAllRewards();
      expect(res.length).toBe(1);
      expect(rewardRepo.find).toHaveBeenCalledWith({
        where: { status: RewardStatus.ACTIVE },
      });
    });

    it('getRewards: trả về thông tin chi tiết một phần thưởng', async () => {
      rewardRepo.findOne!.mockResolvedValue({ id: 'rew-1', name: 'Chi tiết quà' } as any);
      const res = await service.getRewards('rew-1');
      expect(res?.name).toBe('Chi tiết quà');
    });

    it('getTopRewards: lấy top quà phổ biến', async () => {
      const qb: any = {
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        addGroupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([{ id: 'r-1', name: 'Top 1', redeemCount: '15' }]),
      };
      rewardRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);

      const top = await service.getTopRewards(5);
      expect(top.length).toBe(1);
      expect(top[0].name).toBe('Top 1');
    });
  });

  describe('CRUD Rewards & Quản lý Redemption', () => {
    it('createRewards: tạo mới quà tặng thành công', async () => {
      const mockSaved = { id: 'r-new', name: 'Mũ vải' };
      rewardRepo.create = jest.fn().mockReturnValue(mockSaved);
      rewardRepo.save!.mockResolvedValue(mockSaved as any);
      rewardRepo.findOne!.mockResolvedValue(mockSaved as any);

      const res = await service.createRewards(
        { name: 'Mũ vải', pointsCost: 100, stock: 10, pickupLocationIds: ['loc-1'] } as any,
        'partner-1',
        'admin-1',
        'admin@test.com',
      );

      expect(res?.id).toBe('r-new');
      expect(pickupOptionRepo.save).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalled();
    });

    it('updateRewards: ném ForbiddenException nếu không phải owner', async () => {
      rewardRepo.findOne!.mockResolvedValue({
        id: 'r-1',
        partnerProfile: { id: 'partner-other' },
      } as any);

      await expect(
        service.updateRewards('r-1', { name: 'New Name' } as any, 'partner-me'),
      ).rejects.toThrow('You can only update your own rewards');
    });

    it('updateRewardStatus: cập nhật trạng thái quà và audit log', async () => {
      rewardRepo.findOne!.mockResolvedValue({ id: 'r-1', status: RewardStatus.ACTIVE } as any);
      rewardRepo.save!.mockResolvedValue({ id: 'r-1', status: RewardStatus.INACTIVE } as any);

      const res = await service.updateRewardStatus(
        'r-1',
        { status: RewardStatus.INACTIVE } as any,
        'admin-1',
        'admin@test.com',
      );

      expect(res.status).toBe(RewardStatus.INACTIVE);
      expect(auditService.log).toHaveBeenCalled();
    });

    it('getUserRedemptions: trả về danh sách lịch sử đổi quà của user', async () => {
      redemptionRepo.find!.mockResolvedValue([
        { id: 'red-1', reward: { name: 'Quà A' } } as any,
      ]);

      const list = await service.getUserRedemptions('u-1');
      expect(list.length).toBe(1);
    });

    it('cancelRedemption/updateRedemptionStatus: hoàn điểm cho user khi hủy đổi quà PENDING sang CANCELED', async () => {
      const mockRedemption = {
        id: 'red-1',
        user: { id: 'u-1' },
        pointsSpent: 200,
        status: RedemptionStatus.PENDING,
        reward: { id: 'r-1', stock: 5 },
      };
      redemptionRepo.findOne!.mockResolvedValue(mockRedemption as any);

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return { save: jest.fn() };
          if (entity === Redemption) return {
            findOne: jest.fn().mockResolvedValue(mockRedemption),
            save: jest.fn().mockResolvedValue({ ...mockRedemption, status: RedemptionStatus.CANCELED }),
          };
        }),
      };
      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      const res = await service.updateRedemptionStatus(
        'red-1',
        { status: RedemptionStatus.CANCELED },
        undefined,
        'admin-1',
        'admin@test.com',
      );
      expect(res.status).toBe(RedemptionStatus.CANCELED);
      expect(pointsService.addPoint).toHaveBeenCalled();
    });

    it('getPartnerRewards: trả về danh sách quà theo partnerProfileId', async () => {
      rewardRepo.find!.mockResolvedValue([{ id: 'r-p1' }] as any);
      const res = await service.getPartnerRewards('partner-1');
      expect(res.length).toBe(1);
    });

    it('updateRewards: cập nhật thành công và thay thế pickup location ids', async () => {
      const existing = {
        id: 'r-1',
        name: 'Quà cũ',
        pointsCost: 50,
        stock: 5,
        partnerProfile: { id: 'partner-1' },
      };
      rewardRepo.findOne!.mockResolvedValue(existing as any);
      rewardRepo.save!.mockResolvedValue(existing as any);

      const res = await service.updateRewards(
        'r-1',
        { name: 'Quà mới', pickupLocationIds: ['loc-2'] } as any,
        'partner-1',
        'admin-1',
        'admin@test.com',
      );
      expect(pickupOptionRepo.delete).toHaveBeenCalled();
      expect(pickupOptionRepo.save).toHaveBeenCalled();
    });

    it('deleteRewards: xóa quà thành công và ghi log audit', async () => {
      const existing = {
        id: 'r-del',
        name: 'Quà xoá',
        partnerProfile: { id: 'partner-1' },
      };
      rewardRepo.findOne!.mockResolvedValue(existing as any);
      (rewardRepo as any).remove = jest.fn().mockResolvedValue(existing);

      const res = await service.deleteRewards('r-del', 'partner-1', 'admin-1', 'admin@test.com');
      expect(res.id).toBe('r-del');
      expect(auditService.log).toHaveBeenCalled();
    });

    it('getAdminRewards: phân trang và lọc theo trạng thái', async () => {
      rewardRepo.findAndCount!.mockResolvedValue([[ { id: 'r-admin' } as any ], 1]);
      const res = await service.getAdminRewards({ status: RewardStatus.ACTIVE, page: 1, limit: 10 } as any);
      expect(res.data.length).toBe(1);
      expect(res.meta.total).toBe(1);
    });

    it('processStuckRedemptions: cronjob tự động hoàn điểm và hủy đơn kẹt > 48h', async () => {
      const stuck = [
        {
          id: 'red-stuck',
          pointsSpent: 100,
          user: { id: 'u-1' },
          reward: { id: 'r-1', stock: 10 },
          status: RedemptionStatus.PENDING,
        },
      ];
      redemptionRepo.find!.mockResolvedValue(stuck as any);

      const mockManager = {
        getRepository: jest.fn().mockImplementation((entity) => {
          if (entity === Reward) return {
            findOne: jest.fn().mockResolvedValue({ id: 'r-1', stock: 10 }),
            save: jest.fn(),
          };
          if (entity === Redemption) return { save: jest.fn() };
        }),
      };
      dataSource.transaction.mockImplementation((cb: any) => cb(mockManager));

      await service.processStuckRedemptions();
      expect(pointsService.addPoint).toHaveBeenCalled();
    });
  });
});
