import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// AuthService constructs a Redis client and a mail transporter in its
// constructor; replace both with in-memory fakes so unit tests never touch
// the network.
jest.mock('ioredis', () => ({
  Redis: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    disconnect: jest.fn(),
  })),
}));
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn(),
    close: jest.fn(),
  }),
}));

import { AuthService } from './auth.service';
import { UserRole } from '../users/enums/user-role.enum';
import { UserStatus } from '../users/enums/user-status.enum';

process.env.REDIS_URL ??= 'redis://localhost:6379';

describe('AuthService.login', () => {
  const passwordHash = bcrypt.hashSync('correct-password', 4);

  function setup(user: Record<string, unknown> | null) {
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue(user),
      findById: jest.fn().mockResolvedValue(user),
    };
    const jwtService = { sign: jest.fn().mockReturnValue('access-token') };
    const partnersService = { getPartnerSummaryByUserId: jest.fn() };
    const service = new AuthService(
      usersService as never,
      jwtService as never,
      partnersService as never,
    );
    const redis = {
      get: jest.fn(),
      set: jest.fn().mockResolvedValue('OK'),
      del: jest.fn().mockResolvedValue(1),
      disconnect: jest.fn(),
    };
    (service as unknown as { redisClient: unknown }).redisClient = redis;
    return { service, usersService, jwtService, redis };
  }

  const activeUser = {
    id: 'user-1',
    email: 'demo@ecohabit.local',
    passwordHash,
    fullName: 'Demo',
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    pointsBalance: 100,
    avatarUrl: null,
    dateOfBirth: null,
  };

  it('rejects login for an unknown email', async () => {
    const { service } = setup(null);
    await expect(
      service.login('nobody@ecohabit.local', 'whatever'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects login with a wrong password', async () => {
    const { service } = setup({ ...activeUser });
    await expect(
      service.login(activeUser.email, 'wrong-password'),
    ).rejects.toThrow('Wrong password');
  });

  it('rejects login for a locked account even with the right password', async () => {
    const { service } = setup({ ...activeUser, status: UserStatus.LOCKED });
    await expect(
      service.login(activeUser.email, 'correct-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects login for a banned account even with the right password', async () => {
    const { service } = setup({ ...activeUser, status: UserStatus.BANNED });
    await expect(
      service.login(activeUser.email, 'correct-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('logs in an active user and stores a refresh token', async () => {
    const { service, jwtService, redis } = setup({ ...activeUser });
    const result = await service.login(
      activeUser.email,
      'correct-password',
    );
    expect(result.access_token).toBe('access-token');
    expect(result.refresh_token).toBeTruthy();
    expect(result.user.email).toBe(activeUser.email);
    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({ sub: 'user-1', role: UserRole.USER }),
    );
    expect(redis.set).toHaveBeenCalled();
  });

  it('rejects refresh for a banned account', async () => {
    const { service, redis } = setup({
      ...activeUser,
      status: UserStatus.BANNED,
    });
    redis.get.mockResolvedValue('user-1');
    await expect(service.refreshToken('old-token')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
