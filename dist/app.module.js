"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const authentication_module_1 = require("./modules/authentication/authentication.module");
const admin_module_1 = require("./modules/admin/admin.module");
const programs_module_1 = require("./modules/programs/programs.module");
const home_module_1 = require("./modules/home/home.module");
const user_entity_1 = require("./modules/users/entities/user.entity");
const session_entity_1 = require("./modules/users/entities/session.entity");
const password_reset_token_entity_1 = require("./modules/users/entities/password-reset-token.entity");
const program_entity_1 = require("./modules/programs/entities/program.entity");
const lighthouse_module_1 = require("./modules/lighthouse/lighthouse.module");
const lighthouse_link_entity_1 = require("./modules/lighthouse/entities/lighthouse-link.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    type: 'postgres',
                    host: config.get('DB_HOST', 'localhost'),
                    port: config.get('DB_PORT', 5432),
                    username: config.get('DB_USERNAME', 'postgres'),
                    password: config.get('DB_PASSWORD', 'postgres'),
                    database: config.get('DB_NAME', 'timotheus_db'),
                    entities: [
                        user_entity_1.UserEntity,
                        session_entity_1.SessionEntity,
                        password_reset_token_entity_1.PasswordResetTokenEntity,
                        program_entity_1.ProgramEntity,
                        lighthouse_link_entity_1.LighthouseLinkEntity,
                    ],
                    synchronize: config.get('NODE_ENV') === 'development',
                    ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
                }),
            }),
            authentication_module_1.AuthenticationModule,
            admin_module_1.AdminModule,
            programs_module_1.ProgramsModule,
            home_module_1.HomeModule,
            lighthouse_module_1.LighthouseModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map