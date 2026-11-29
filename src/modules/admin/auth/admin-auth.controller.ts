import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { ADMIN_ROLES } from '../../../common/constants/admin-roles.constant';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';
import { ForgotPasswordDto } from '../../authentication/dto/forgot-password.dto';
import { LoginDto } from '../../authentication/dto/login.dto';
import { RefreshTokenDto } from '../../authentication/dto/refresh-token.dto';
import { ResetPasswordDto } from '../../authentication/dto/reset-password.dto';
import { AuthenticationService } from '../../authentication/services/authentication.service';
import { AdminRequest } from '../types/admin-request.type';

@ApiTags('Admin Authentication')
@Controller('api/v1/admin/auth')
export class AdminAuthController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in with an existing admin account' })
  @ApiResponse({ status: 200, description: 'Admin authentication successful' })
  @ApiResponse({ status: 401, description: 'Invalid admin credentials' })
  login(@Body() dto: LoginDto, @Req() request: Request) {
    const metadata = this.getClientMetadata(request);
    return this.authenticationService.login(
      dto,
      metadata.ipAddress,
      metadata.userAgent,
      ADMIN_ROLES,
    );
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate an admin refresh token' })
  refresh(@Body() dto: RefreshTokenDto, @Req() request: Request) {
    const metadata = this.getClientMetadata(request);
    return this.authenticationService.refreshTokens(
      dto,
      metadata.ipAddress,
      metadata.userAgent,
      ADMIN_ROLES,
    );
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password recovery for an admin account' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authenticationService.forgotPassword(dto, ADMIN_ROLES);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset an admin password with a valid token' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authenticationService.resetPassword(dto, ADMIN_ROLES);
  }

  @UseGuards(AuthGuard('jwt'), AdminRolesGuard)
  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke the current admin session' })
  logout(@Req() request: AdminRequest) {
    return this.authenticationService.logout(
      request.user.id,
      request.user.sid,
    );
  }

  @UseGuards(AuthGuard('jwt'), AdminRolesGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Retrieve the current admin profile' })
  me(@Req() request: AdminRequest) {
    const { id, fullName, email, role, status, emailVerifiedAt, createdAt } =
      request.user;
    return {
      success: true,
      data: {
        id,
        fullName,
        email,
        role,
        status,
        emailVerified: emailVerifiedAt !== null,
        emailVerifiedAt,
        createdAt,
      },
    };
  }

  private getClientMetadata(request: Request) {
    return {
      ipAddress: request.ip || request.socket.remoteAddress,
      userAgent: request.get('user-agent'),
    };
  }
}
