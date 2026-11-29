"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const roles_enum_1 = require("../../../common/enums/roles.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const jwt_strategy_1 = require("./jwt.strategy");
describe('JwtStrategy', () => {
    const user = Object.assign(new user_entity_1.UserEntity(), {
        id: 'user-id',
        email: 'admin@example.com',
        fullName: 'Admin User',
        role: roles_enum_1.UserRole.ADMIN,
        status: roles_enum_1.AccountStatus.ACTIVE,
    });
    const payload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        sid: 'session-id',
    };
    function createStrategy(session) {
        const userRepository = {
            findOne: jest.fn().mockResolvedValue(user),
        };
        const sessionRepository = {
            findOne: jest.fn().mockResolvedValue(session),
        };
        const configService = {
            getOrThrow: jest.fn().mockReturnValue('a'.repeat(32)),
        };
        return new jwt_strategy_1.JwtStrategy(configService, userRepository, sessionRepository);
    }
    it('rejects revoked sessions immediately', async () => {
        const strategy = createStrategy({
            id: payload.sid,
            userId: user.id,
            revokedAt: new Date(),
            expiresAt: new Date(Date.now() + 60_000),
        });
        await expect(strategy.validate(payload)).rejects.toThrow(common_1.UnauthorizedException);
    });
    it('returns the session id for a valid active session', async () => {
        const strategy = createStrategy({
            id: payload.sid,
            userId: user.id,
            revokedAt: null,
            expiresAt: new Date(Date.now() + 60_000),
        });
        await expect(strategy.validate(payload)).resolves.toMatchObject({
            id: user.id,
            sid: payload.sid,
        });
    });
});
//# sourceMappingURL=jwt.strategy.spec.js.map