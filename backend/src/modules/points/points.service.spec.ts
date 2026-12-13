import { BadRequestException, ConflictException } from '@nestjs/common';
import { PointsService } from './points.service';
import { PointTransactionType } from './enums/point-transaction-type.enum';
import { PointSourceType } from './enums/point-source-type.enum';

/**
 * Unit tests for the points ledger. The database is replaced by small
 * hand-written fakes: `dataSource.transaction` runs the callback with a
 * fake EntityManager whose query builder reports a fixed balance and whose
 * raw queries are recorded.
 */
describe('PointsService', () => {
  const userId = 'user-1';

  function balanceQueryBuilder(total: string) {
    const qb: Record<string, jest.Mock> = {};
    for (const method of ['innerJoin', 'select', 'where']) {
      qb[method] = jest.fn().mockReturnValue(qb);
    }
    qb.getRawOne = jest.fn().mockResolvedValue({ total });
    return qb;
  }

  function setup(balance: number) {
    const transactionRepo = {
      createQueryBuilder: jest
        .fn()
        .mockReturnValue(balanceQueryBuilder(String(balance))),
      exists: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    const ruleRepo = {
      findOne: jest.fn(),
      create: jest.fn((dto: unknown) => dto),
      save: jest.fn(async (rule: unknown) => rule),
      find: jest.fn(),
    };
    const userRepo = { findOne: jest.fn() };

    const managerQuery = jest.fn(async (sql: string, params: unknown[]) => {
      if (sql.includes('INSERT INTO point_transactions')) {
        return [
          {
            id: params[0],
            user_id: params[1],
            type: params[2],
            points: params[3],
            balance_after: params[4],
            balanceAfter: params[4],
          },
        ];
      }
      return [];
    });
    const manager = {
      query: managerQuery,
      getRepository: jest.fn().mockReturnValue({
        createQueryBuilder: jest
          .fn()
          .mockReturnValue(balanceQueryBuilder(String(balance))),
        query: managerQuery,
      }),
    };
    const dataSource = {
      transaction: jest.fn(
        async (cb: (em: typeof manager) => Promise<unknown>) => cb(manager),
      ),
    };
    const auditService = { log: jest.fn() };
    const fraudService = { checkDailyPointLimit: jest.fn() };

    const service = new PointsService(
      transactionRepo as never,
      ruleRepo as never,
      userRepo as never,
      dataSource as never,
      auditService as never,
      fraudService as never,
    );
    return { service, transactionRepo, ruleRepo, dataSource, managerQuery };
  }

  it('rejects adding zero points', async () => {
    const { service } = setup(100);
    await expect(
      service.addPoint(userId, 0, PointTransactionType.EARN),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('adds points inside a transaction and reports the new balance', async () => {
    const { service, dataSource, managerQuery } = setup(100);
    const tx = await service.addPoint(
      userId,
      50,
      PointTransactionType.EARN,
      PointSourceType.QUIZ,
      'quiz-1',
    );
    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    expect(tx.balanceAfter).toBe(150);
    const sql = managerQuery.mock.calls.map((c) => String(c[0]));
    expect(sql.some((s) => s.includes('FOR UPDATE'))).toBe(true);
    expect(sql.some((s) => s.includes('INSERT INTO point_transactions'))).toBe(
      true,
    );
    expect(sql.some((s) => s.includes('UPDATE users'))).toBe(true);
  });

  it('rejects deducting more points than the balance', async () => {
    const { service, dataSource } = setup(50);
    await expect(
      service.deductPoints(userId, 80, PointSourceType.REDEMPTION),
    ).rejects.toThrow('Not enough points');
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('deducts points and reports the remaining balance', async () => {
    const { service } = setup(100);
    const tx = await service.deductPoints(
      userId,
      30,
      PointSourceType.REDEMPTION,
      'redemption-1',
    );
    expect(tx.balanceAfter).toBe(70);
    expect(tx.points).toBe(-30);
  });

  it('returns the configured rule points when an active rule exists', async () => {
    const { service, ruleRepo } = setup(0);
    ruleRepo.findOne.mockResolvedValue({ code: 'QUIZ', points: 20 });
    await expect(service.getRulePoints('QUIZ', 5)).resolves.toBe(20);
  });

  it('falls back to default points when no active rule exists', async () => {
    const { service, ruleRepo } = setup(0);
    ruleRepo.findOne.mockResolvedValue(null);
    await expect(service.getRulePoints('QUIZ', 5)).resolves.toBe(5);
  });

  it('rejects creating a point rule with a duplicate code', async () => {
    const { service, ruleRepo } = setup(0);
    ruleRepo.findOne.mockResolvedValue({ id: 'rule-1', code: 'QUIZ' });
    await expect(
      service.createRule({
        code: 'QUIZ',
        name: 'Quiz',
        eventType: 'QUIZ_COMPLETED',
        points: 10,
      } as never),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
