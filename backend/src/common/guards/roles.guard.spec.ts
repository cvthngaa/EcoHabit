import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserRole } from '../../modules/users/enums/user-role.enum';

function contextWithUser(user: unknown): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  function guardWithRoles(roles: UserRole[] | undefined): RolesGuard {
    const reflector = {
      get: jest.fn().mockReturnValue(roles),
    } as unknown as Reflector;
    return new RolesGuard(reflector);
  }

  it('allows access when the route declares no roles', () => {
    const guard = guardWithRoles(undefined);
    expect(
      guard.canActivate(contextWithUser({ role: UserRole.USER })),
    ).toBe(true);
  });

  it('allows a user whose role is listed', () => {
    const guard = guardWithRoles([UserRole.ADMIN]);
    expect(
      guard.canActivate(contextWithUser({ role: UserRole.ADMIN })),
    ).toBe(true);
  });

  it('denies a user whose role is not listed', () => {
    const guard = guardWithRoles([UserRole.ADMIN]);
    expect(
      guard.canActivate(contextWithUser({ role: UserRole.USER })),
    ).toBe(false);
  });

  it('denies when there is no authenticated user', () => {
    const guard = guardWithRoles([UserRole.ADMIN]);
    expect(guard.canActivate(contextWithUser(undefined))).toBe(false);
  });
});
