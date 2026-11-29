"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const roles_enum_1 = require("../../../common/enums/roles.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const admin_user_response_1 = require("./admin-user-response");
describe('toAdminUserResponse', () => {
    it('returns only fields supported by the user model and omits secrets', () => {
        const user = Object.assign(new user_entity_1.UserEntity(), {
            id: 'user-id',
            fullName: 'Sample User',
            email: 'user@example.com',
            passwordHash: 'must-not-be-exposed',
            role: roles_enum_1.UserRole.STUDENT,
            status: roles_enum_1.AccountStatus.ACTIVE,
            emailVerifiedAt: null,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
        });
        expect((0, admin_user_response_1.toAdminUserResponse)(user)).toEqual({
            id: 'user-id',
            fullName: 'Sample User',
            email: 'user@example.com',
            accountType: roles_enum_1.UserRole.STUDENT,
            status: roles_enum_1.AccountStatus.ACTIVE,
            emailVerified: false,
            emailVerifiedAt: null,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
        });
        expect((0, admin_user_response_1.toAdminUserResponse)(user)).not.toHaveProperty('passwordHash');
    });
});
//# sourceMappingURL=admin-user-response.spec.js.map