import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('check: trả về success: true và thông báo Backend is running', () => {
    const res = controller.check();
    expect(res.success).toBe(true);
    expect(res.message).toBe('Backend is running');
  });
});

