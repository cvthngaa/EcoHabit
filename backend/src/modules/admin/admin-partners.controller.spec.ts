import { Test, TestingModule } from '@nestjs/testing';
import { AdminPartnersController } from './admin-partners.controller';
import { PartnersService } from '../partner/partners.service';

describe('AdminPartnersController', () => {
  let controller: AdminPartnersController;
  let partnersService: any;

  beforeEach(async () => {
    partnersService = {
      getAdminPartnerStats: jest.fn().mockResolvedValue({ totalPartners: 10 }),
      getAllPartners: jest.fn().mockResolvedValue({ data: [], meta: { total: 0 } }),
      getPartnerDetail: jest.fn().mockResolvedValue({ id: 'pp-1' }),
      updatePartnerApproval: jest.fn().mockResolvedValue({ id: 'pp-1', approvalStatus: 'APPROVED' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminPartnersController],
      providers: [{ provide: PartnersService, useValue: partnersService }],
    }).compile();

    controller = module.get<AdminPartnersController>(AdminPartnersController);
  });

  it('getPartnerStats: gọi service lấy thống kê partner', async () => {
    const res = await controller.getPartnerStats();
    expect(res.totalPartners).toBe(10);
    expect(partnersService.getAdminPartnerStats).toHaveBeenCalled();
  });

  it('updatePartnerApproval: cập nhật trạng thái duyệt đối tác', async () => {
    const req = { user: { id: 'admin-1', fullName: 'Admin' } } as any;
    const res = await controller.updatePartnerApproval(req, 'pp-1', { status: 'APPROVED' } as any);
    expect(res.approvalStatus).toBe('APPROVED');
    expect(partnersService.updatePartnerApproval).toHaveBeenCalled();
  });
});

