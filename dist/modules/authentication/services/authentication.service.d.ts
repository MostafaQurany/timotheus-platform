import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from '../../users/entities/user.entity';
import { SessionEntity } from '../../users/entities/session.entity';
import { PasswordResetTokenEntity } from '../../users/entities/password-reset-token.entity';
import { PasswordService } from './password.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
export declare class AuthenticationService {
    private readonly userRepository;
    private readonly sessionRepository;
    private readonly passwordResetRepository;
    private readonly passwordService;
    private readonly jwtService;
    private readonly configService;
    constructor(userRepository: Repository<UserEntity>, sessionRepository: Repository<SessionEntity>, passwordResetRepository: Repository<PasswordResetTokenEntity>, passwordService: PasswordService, jwtService: JwtService, configService: ConfigService);
    register(dto: RegisterDto, ipAddress?: string, userAgent?: string): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: UserRole;
                status: AccountStatus;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
                tokenType: string;
                expiresIn: any;
            };
        };
    }>;
    login(dto: LoginDto, ipAddress?: string, userAgent?: string, allowedRoles?: readonly UserRole[]): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: UserRole;
                status: AccountStatus;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
                tokenType: string;
                expiresIn: any;
            };
        };
    }>;
    refreshTokens(dto: RefreshTokenDto, ipAddress?: string, userAgent?: string, allowedRoles?: readonly UserRole[]): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: UserRole;
                status: AccountStatus;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
                tokenType: string;
                expiresIn: any;
            };
        };
    }>;
    logout(userId: string, sessionId?: string): Promise<{
        success: boolean;
        message: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto, allowedRoles?: readonly UserRole[]): Promise<{
        success: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto, allowedRoles?: readonly UserRole[]): Promise<{
        success: boolean;
        message: string;
    }>;
    private createSession;
}
