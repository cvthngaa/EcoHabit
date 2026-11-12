import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { PartnersService } from './partners.service';
import { PartnerProfile } from './entity/partner-profile.entity';
import { PartnerRoleTypeEntity } from './entity/partner-role-type.entity';
import { User } from '../users/entities/user.entity';
import { Location } from '../locations/entities/location.entity';
import { AuditService } from '../audit/audit.service';
import { PartnerApprovalStatus } from './enum/partner-approval-status.enum';
import { PartnerRoleType } from './enum/partner-role-type.enum';

describe('PartnersService', () => {
  let service: PartnersService;
  let partnerProfileRepo: any;
  let partnerRoleTypeRepo: any;
  let userRepo: any;
  let locationRepo: any;
  let auditService: any;

  beforeEach(async () => {
    partnerProfileRepo = {
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'pp-1', ...dto })),
      findOne: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
      createQueryBuilder: jest.fn(),
    };

    partnerRoleTypeRepo = {
      count: jest.fn().mockResolvedValue(0),
      delete: jest.fn().mockResolvedValue({}),
      save: jest.fn().mockResolvedValue([]),
    };

    userRepo = {
      save: jest.fn(),
    };

    locationRepo = {
      update: jest.fn(),
    };

    auditService = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PartnersService,
        { provide: getRepositoryToken(PartnerProfile), useValue: partnerProfileRepo },
        { provide: getRepositoryToken(PartnerRoleTypeEntity), useValue: partnerRoleTypeRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Location), useValue: locationRepo },
        { provide: AuditService, useValue: auditService },
      ],
    }).compile();

    service = module.get<PartnersService>(PartnersService);
  });

  describe('Tạo và xem hồ sơ đối tác', () => {
    it('createPartnerProfile: tạo profile với status PENDING', async () => {
      const res = await service.createPartnerProfile({ id: 'u-1' } as any, {
        organizationName: 'Eco Green Corp',
        contactName: 'Nguyen Van B',
        contactPhone: '0912345678',
        contactEmail: 'contact@ecogreen.vn',
      });

      expect(res.organizationName).toBe('Eco Green Corp');
      expect(res.approvalStatus).toBe(PartnerApprovalStatus.PENDING);
      expect(partnerProfileRepo.save).toHaveBeenCalled();
    });

    it('getPartnerSummaryByUserId: trả về summary hoặc null', async () => {
      partnerProfileRepo.findOne.mockResolvedValueOnce({
        id: 'pp-1',
        organizationName: 'Green Partner',
        approvalStatus: PartnerApprovalStatus.APPROVED,
        roleTypes: [{ roleType: PartnerRoleType.COLLECTOR }],
      });

      const summary = await service.getPartnerSummaryByUserId('u-1');
      expect(summary?.organizationName).toBe('Green Partner');
      expect(summary?.roleTypes).toContain(PartnerRoleType.COLLECTOR);

      partnerProfileRepo.findOne.mockResolvedValueOnce(null);
      const nullSummary = await service.getPartnerSummaryByUserId('u-none');
      expect(nullSummary).toBeNull();
    });

    it('getMyProfile: ném NotFoundException nếu không tìm thấy profile', async () => {
      partnerProfileRepo.findOne.mockResolvedValue(null);
      await expect(service.getMyProfile('u-not-found')).rejects.toThrow(NotFoundException);
    });
  });

  describe('Admin phê duyệt và quản lý roles đối tác', () => {
    it('updatePartnerApproval: phê duyệt đối tác thành APPROVED và ghi audit log', async () => {
      const existing = {
        id: 'pp-1',
        organizationName: 'Green Co',
        approvalStatus: PartnerApprovalStatus.PENDING,
        user: { id: 'u-1' },
        roleTypes: [],
      };
      partnerProfileRepo.findOne.mockResolvedValue(existing);

      const updated = await service.updatePartnerApproval(
        'pp-1',
        { status: PartnerApprovalStatus.APPROVED } as any,
        'admin-1',
        'Admin Name',
      );

      expect(existing.approvalStatus).toBe(PartnerApprovalStatus.APPROVED);
      expect(auditService.log).toHaveBeenCalled();
    });

    it('updatePartnerRoles: cập nhật danh sách vai trò đối tác', async () => {
      const existing = {
        id: 'pp-1',
        organizationName: 'Green Co',
        user: { id: 'u-1' },
        roleTypes: [],
      };
      partnerProfileRepo.findOne.mockResolvedValue(existing);

      await service.updatePartnerRoles(
        'pp-1',
        { roles: [PartnerRoleType.COLLECTOR, PartnerRoleType.REWARD_PROVIDER] } as any,
        'admin-1',
        'Admin Name',
      );

      expect(partnerRoleTypeRepo.delete).toHaveBeenCalledWith({ partnerProfile: { id: 'pp-1' } });
      expect(partnerRoleTypeRepo.save).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalled();
    });
  });
});

