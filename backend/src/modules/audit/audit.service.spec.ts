import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AdminAuditLog } from './entities/admin-audit-log.entity';
import { AdminAuditAction } from './enums/admin-audit-action.enum';

describe('AuditService', () => {
  let service: AuditService;
  let auditLogRepo: any;

  beforeEach(async () => {
    auditLogRepo = {
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest.fn().mockImplementation((dto) => Promise.resolve({ id: 'log-1', ...dto })),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: getRepositoryToken(AdminAuditLog), useValue: auditLogRepo },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
  });

  it('log: ghi audit log thành công', async () => {
    await service.log(
      'admin-1',
      'admin@ecohabit.vn',
      AdminAuditAction.POINTS_ADJUST,
      'u-target',
      { reason: 'Tặng điểm' },
    );

    expect(auditLogRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        adminId: 'admin-1',
        adminEmail: 'admin@ecohabit.vn',
        action: AdminAuditAction.POINTS_ADJUST,
        targetUserId: 'u-target',
      }),
    );
    expect(auditLogRepo.save).toHaveBeenCalled();
  });

  it('listLogs: phân trang và lọc theo action', async () => {
    const qb: any = {
      orderBy: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[ { id: 'log-1' } ], 1]),
    };
    auditLogRepo.createQueryBuilder.mockReturnValue(qb);

    const res = await service.listLogs({ action: AdminAuditAction.POINTS_ADJUST, page: 1, limit: 10 } as any);
    expect(res.data.length).toBe(1);
    expect(res.meta.total).toBe(1);
  });

  it('getLogById: trả về log hoặc ném NotFoundException', async () => {
    auditLogRepo.findOne.mockResolvedValueOnce({ id: 'log-1' });
    const log = await service.getLogById('log-1');
    expect(log.id).toBe('log-1');

    auditLogRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.getLogById('not-found')).rejects.toThrow(NotFoundException);
  });
});

