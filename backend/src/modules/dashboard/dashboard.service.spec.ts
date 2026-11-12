import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DropoffTransaction } from '../locations/entities/dropoff-transaction.entity';
import { Location } from '../locations/entities/location.entity';
import { Reward } from '../rewards/entities/reward.entity';
import { Redemption } from '../rewards/entities/redemption.entity';
import { User } from '../users/entities/user.entity';
import { PartnerProfile } from '../partner/entity/partner-profile.entity';
import { AiFeedback } from '../ai/entities/ai-feedback.entity';
import { TrashClassification } from '../ai/entities/trash-classification.entity';
import { FraudFlag } from '../fraud/entities/fraud-flag.entity';
import { PointTransaction } from '../points/entities/point-transaction.entity';
import { PartnerApprovalStatus } from '../partner/enum/partner-approval-status.enum';

describe('DashboardService', () => {
  let service: DashboardService;
  let partnerRepo: any;
  let locationRepo: any;
  let dropoffRepo: any;
  let rewardRepo: any;
  let redemptionRepo: any;
  let userRepo: any;
  let aiFeedbackRepo: any;
  let trashClassificationRepo: any;
  let fraudFlagRepo: any;
  let pointTransactionRepo: any;

  beforeEach(async () => {
    const mockQb: any = {
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orWhere: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue([]),
      getCount: jest.fn().mockResolvedValue(10),
    };

    partnerRepo = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn(),
    };
    locationRepo = { find: jest.fn().mockResolvedValue([]) };
    dropoffRepo = {
      find: jest.fn().mockResolvedValue([]),
      createQueryBuilder: jest.fn().mockReturnValue(mockQb),
    };
    rewardRepo = { find: jest.fn().mockResolvedValue([]) };
    redemptionRepo = { find: jest.fn().mockResolvedValue([]) };
    userRepo = {
      count: jest.fn().mockResolvedValue(100),
      find: jest.fn().mockResolvedValue([]),
      createQueryBuilder: jest.fn().mockReturnValue(mockQb),
    };
    aiFeedbackRepo = { find: jest.fn().mockResolvedValue([]) };
    trashClassificationRepo = {
      count: jest.fn().mockResolvedValue(500),
      createQueryBuilder: jest.fn().mockReturnValue(mockQb),
    };
    fraudFlagRepo = {
      count: jest.fn().mockResolvedValue(2),
      find: jest.fn().mockResolvedValue([]),
    };
    pointTransactionRepo = {
      find: jest.fn().mockResolvedValue([]),
      createQueryBuilder: jest.fn().mockReturnValue(mockQb),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(DropoffTransaction), useValue: dropoffRepo },
        { provide: getRepositoryToken(Location), useValue: locationRepo },
        { provide: getRepositoryToken(Reward), useValue: rewardRepo },
        { provide: getRepositoryToken(Redemption), useValue: redemptionRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(PartnerProfile), useValue: partnerRepo },
        { provide: getRepositoryToken(AiFeedback), useValue: aiFeedbackRepo },
        { provide: getRepositoryToken(TrashClassification), useValue: trashClassificationRepo },
        { provide: getRepositoryToken(FraudFlag), useValue: fraudFlagRepo },
        { provide: getRepositoryToken(PointTransaction), useValue: pointTransactionRepo },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  describe('getDashboardStats (Admin)', () => {
    it('tổng hợp các số liệu KPI hệ thống cho admin', async () => {
      const stats = await service.getDashboardStats('month');
      expect(stats.kpi.totalUsers).toBe(100);
      expect(stats.aiFraud.totalScans).toBe(500);
      expect(stats.kpi.fraudWarningCount).toBe(2);
    });
  });

  describe('getPartnerDashboardStats (Partner)', () => {
    it('chặn truy cập nếu đối tác chưa được duyệt (PENDING)', async () => {
      partnerRepo.findOne.mockResolvedValue({
        id: 'pp-1',
        approvalStatus: PartnerApprovalStatus.PENDING,
      });

      await expect(service.getPartnerDashboardStats('u-p1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('tổng hợp số liệu đối tác thành công khi APPROVED', async () => {
      partnerRepo.findOne.mockResolvedValue({
        id: 'pp-1',
        approvalStatus: PartnerApprovalStatus.APPROVED,
        roleTypes: [],
      });

      const stats = await service.getPartnerDashboardStats('u-p1', 'month');
      expect(stats.kpi).toBeDefined();
    });
  });
});
