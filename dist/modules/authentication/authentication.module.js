"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../users/entities/user.entity");
const session_entity_1 = require("../users/entities/session.entity");
const password_reset_token_entity_1 = require("../users/entities/password-reset-token.entity");
const authentication_service_1 = require("./services/authentication.service");
const password_service_1 = require("./services/password.service");
const authentication_controller_1 = require("./controllers/authentication.controller");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
let AuthenticationModule = class AuthenticationModule {
};
exports.AuthenticationModule = AuthenticationModule;
exports.AuthenticationModule = AuthenticationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.UserEntity,
                session_entity_1.SessionEntity,
                password_reset_token_entity_1.PasswordResetTokenEntity,
            ]),
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => {
                    const secret = config.get('JWT_ACCESS_SECRET');
                    if (!secret || secret.length < 32) {
                        throw new Error('JWT_ACCESS_SECRET must be configured with at least 32 characters');
                    }
                    return {
                        secret,
                        signOptions: {
                            expiresIn: config.get('JWT_ACCESS_EXPIRES_IN') || '15m',
                        },
                    };
                },
            }),
        ],
        controllers: [authentication_controller_1.AuthenticationController],
        providers: [
            authentication_service_1.AuthenticationService,
            password_service_1.PasswordService,
            jwt_strategy_1.JwtStrategy,
        ],
        exports: [authentication_service_1.AuthenticationService, password_service_1.PasswordService],
    })
], AuthenticationModule);
//# sourceMappingURL=authentication.module.js.map