import { Request } from 'express';
import { ForgotPasswordDto } from '../../authentication/dto/forgot-password.dto';
import { LoginDto } from '../../authentication/dto/login.dto';
import { RefreshTokenDto } from '../../authentication/dto/refresh-token.dto';
import { ResetPasswordDto } from '../../authentication/dto/reset-password.dto';
import { AuthenticationService } from '../../authentication/services/authentication.service';
import { AdminRequest } from '../types/admin-request.type';
export declare class AdminAuthController {
    private readonly authenticationService;
    constructor(authenticationService: AuthenticationService);
    login(dto: LoginDto, request: Request): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: import("../../../common/enums/roles.enum").UserRole;
                status: import("../../../common/enums/roles.enum").AccountStatus;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
                tokenType: string;
                expiresIn: any;
            };
        };
    }>;
    refresh(dto: RefreshTokenDto, request: Request): Promise<{
        success: boolean;
        data: {
            user: {
                id: string;
                fullName: string;
                email: string;
                role: import("../../../common/enums/roles.enum").UserRole;
                status: import("../../../common/enums/roles.enum").AccountStatus;
            };
            tokens: {
                accessToken: string;
                refreshToken: string;
                tokenType: string;
                expiresIn: any;
            };
        };
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    logout(request: AdminRequest): Promise<{
        success: boolean;
        message: string;
    }>;
    me(request: AdminRequest): {
        success: boolean;
        data: {
            id: string;
            fullName: string;
            email: string;
            role: import("../../../common/enums/roles.enum").UserRole;
            status: import("../../../common/enums/roles.enum").AccountStatus;
            emailVerified: boolean;
            emailVerifiedAt: Date;
            createdAt: Date;
        };
    };
    private getClientMetadata;
}
