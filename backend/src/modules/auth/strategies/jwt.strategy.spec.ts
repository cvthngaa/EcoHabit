import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';
import { UserRole } from '../../users/enums/user-role.enum';
import { UserStatus } from '../../users/enums/user-status.enum';

describe('JwtStrategy.validate', () => {
  function setup(user: Record<string, unknown> | null) {
    const configService = { get: jest.fn().mockReturnValue('test-secret') };
    const usersService = { findById: jest.fn().mockResolvedValue(user) };
    return new JwtStrategy(configService as never, usersService as never);
  }

  const payload = {
    sub: 'user-1',
    role: UserRole.ADMIN,
    fullName: 'Demo',
    email: 'demo@ecohabit.local',
  };

  it('uses the current database role, not the stale role in the token', async () => {
    const strategy = setup({
      id: 'user-1',
      email: 'demo@ecohabit.local',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
    });
    const result = await strategy.validate(payload as never);
    expect(result.role).toBe(UserRole.USER);
    expect(result.userId).toBe('user-1');
  });

  it('rejects a banned account even with a valid token', async () => {
    const strategy = setup({
      id: 'user-1',
      email: 'demo@ecohabit.local',
      role: UserRole.USER,
      status: UserStatus.BANNED,
    });
    await expect(strategy.validate(payload as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects a token whose user no longer exists', async () => {
    const strategy = setup(null);
    await expect(strategy.validate(payload as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
