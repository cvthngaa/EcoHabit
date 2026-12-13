import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RewardsService } from './rewards.service';
import { RewardStatus } from './enums/reward-status.enum';
import { RedemptionStatus } from './enums/redemption-status.enum';

/**
 * Unit tests for reward redemption. `dataSource.transaction` runs the
 * callback with a fake EntityManager; the pessimistic-lock query builder
 * returns a fixed reward row.
 */
describe('RewardsService.redeemReward', () => {
  const userId = 'user-1';

  function setup(reward: Record<string, unknown> | null) {
    const rewardRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(async (r: unknown) => r),
    };
    const redemptionRepo = {
      create: jest.fn((dto: Record<string, unknown>) => dto),
      save: jest.fn(async (dto: Record<string, unknown>) => ({
        id: 'redemption-1',
        ...dto,
      })),
      find: jest.fn(),
    };
    const pickupOptionRepo = { find: jest.fn().mockResolvedValue([]) };

    const qb: Record<string, jest.Mock> = {};
    for (const method of ['where', 'setLock']) {
      qb[method] = jest.fn().mockReturnValue(qb);
    }
    qb.getOne = jest.fn().mockResolvedValue(reward);

    const manager = {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
      getRepository: jest.fn((entity: { name: string }) => {
        if (entity.name === 'Reward') return rewardRepo;
        if (entity.name === 'Redemption') return redemptionRepo;
        return pickupOptionRepo;
      }),
    };
    const dataSource = {
      transaction: jest.fn(
        async (cb: (em: typeof manager) => Promise<unknown>) => cb(manager),
      ),
    };
    const pointsService = {
      deductPoints: jest.fn().mockResolvedValue({ balanceAfter: 40 }),
    };
    const auditService = { log: jest.fn() };
    const fraudService = { checkRewardAbuse: jest.fn() };

    const service = new RewardsService(
      rewardRepo as never,
      redemptionRepo as never,
      pickupOptionRepo as never,
      dataSource as never,
      pointsService as never,
      auditService as never,
      fraudService as never,
    );
    return { service, rewardRepo, redemptionRepo, pointsService };
  }

  const activeReward = {
    id: 'reward-1',
    name: 'Voucher',
    pointsCost: 60,
    stock: 3,
    status: RewardStatus.ACTIVE,
    pickupOptions: [],
  };

  it('redeems a digital reward, deducts points and decrements stock', async () => {
    const { service, rewardRepo, pointsService } = setup({ ...activeReward });
    const result = await service.redeemReward(userId, {
      rewardId: 'reward-1',
    } as never);
    expect(pointsService.deductPoints).toHaveBeenCalledWith(
      userId,
      60,
      expect.anything(),
      'redemption-1',
      'REDEMPTION',
      expect.any(String),
      expect.anything(),
    );
    expect(result.pointsSpent).toBe(60);
    expect(result.balanceAfter).toBe(40);
    expect(result.reward.stock).toBe(2);
    expect(result.redemption.status).toBe(RedemptionStatus.FULFILLED);
    expect(rewardRepo.save).toHaveBeenCalled();
  });

  it('rejects redeeming an out-of-stock reward without deducting points', async () => {
    const { service, pointsService } = setup({ ...activeReward, stock: 0 });
    await expect(
      service.redeemReward(userId, { rewardId: 'reward-1' } as never),
    ).rejects.toThrow('Reward is out of stock');
    expect(pointsService.deductPoints).not.toHaveBeenCalled();
  });

  it('rejects redeeming an inactive reward', async () => {
    const { service, pointsService } = setup({
      ...activeReward,
      status: RewardStatus.INACTIVE,
    });
    await expect(
      service.redeemReward(userId, { rewardId: 'reward-1' } as never),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(pointsService.deductPoints).not.toHaveBeenCalled();
  });

  it('rejects redeeming a reward that does not exist', async () => {
    const { service } = setup(null);
    await expect(
      service.redeemReward(userId, { rewardId: 'missing' } as never),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('propagates insufficient-points and does not decrement stock', async () => {
    const { service, rewardRepo, pointsService } = setup({
      ...activeReward,
    });
    pointsService.deductPoints.mockRejectedValue(
      new BadRequestException('Not enough points'),
    );
    await expect(
      service.redeemReward(userId, { rewardId: 'reward-1' } as never),
    ).rejects.toThrow('Not enough points');
    // In production the surrounding DB transaction rolls the redemption
    // insert back; here we assert stock was never saved as decremented.
    expect(rewardRepo.save).not.toHaveBeenCalled();
  });
});
