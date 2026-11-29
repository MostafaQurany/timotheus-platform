"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const execution_context_host_1 = require("@nestjs/core/helpers/execution-context-host");
const roles_enum_1 = require("../enums/roles.enum");
const admin_roles_guard_1 = require("./admin-roles.guard");
describe('AdminRolesGuard', () => {
    const guard = new admin_roles_guard_1.AdminRolesGuard();
    it.each([roles_enum_1.UserRole.ADMIN, roles_enum_1.UserRole.SUPER_ADMIN])('allows role %s', (role) => {
        const context = new execution_context_host_1.ExecutionContextHost([{ user: { role } }]);
        expect(guard.canActivate(context)).toBe(true);
    });
    it('rejects a regular user role', () => {
        const context = new execution_context_host_1.ExecutionContextHost([
            { user: { role: roles_enum_1.UserRole.STUDENT } },
        ]);
        expect(() => guard.canActivate(context)).toThrow('Admin access is required');
    });
});
//# sourceMappingURL=admin-roles.guard.spec.js.map