import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { UserRole } from '../enums/roles.enum';
import { AdminRolesGuard } from './admin-roles.guard';

describe('AdminRolesGuard', () => {
  const guard = new AdminRolesGuard();

  it.each([UserRole.ADMIN, UserRole.SUPER_ADMIN])(
    'allows role %s',
    (role) => {
      const context = new ExecutionContextHost([{ user: { role } }]);

      expect(guard.canActivate(context)).toBe(true);
    },
  );

  it('rejects a regular user role', () => {
    const context = new ExecutionContextHost([
      { user: { role: UserRole.STUDENT } },
    ]);

    expect(() => guard.canActivate(context)).toThrow(
      'Admin access is required',
    );
  });
});
