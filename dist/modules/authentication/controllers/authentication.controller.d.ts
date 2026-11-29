import { AuthenticationService } from '../services/authentication.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
export declare class AuthenticationController {
    private readonly authService;
    constructor(authService: AuthenticationService);
    register(dto: RegisterDto, req: any): Promise<{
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
    login(dto: LoginDto, req: any): Promise<{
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
    refresh(dto: RefreshTokenDto, req: any): Promise<{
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
    logout(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    me(req: any): Promise<{
        success: boolean;
        data: {
            id: any;
            fullName: any;
            email: any;
            role: any;
            status: any;
            emailVerifiedAt: any;
            createdAt: any;
            updatedAt: any;
        };
    }>;
}
