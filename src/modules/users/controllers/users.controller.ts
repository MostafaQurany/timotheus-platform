import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { DeleteAccountDto } from '../dto/delete-account.dto';
import { UpdateUserPreferencesDto } from '../dto/update-user-preferences.dto';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';
import { UserAvatarStorageService } from '../services/user-avatar-storage.service';
import { UsersService } from '../services/users.service';

interface AuthenticatedRequest extends Request {
  user: { id: string };
}

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('api/v1/users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly avatarStorage: UserAvatarStorageService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Retrieve the authenticated user profile' })
  async getMyProfile(@Req() req: AuthenticatedRequest) {
    return {
      success: true,
      data: await this.usersService.getMyProfile(req.user.id),
    };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the authenticated user profile' })
  async updateMyProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateUserProfileDto,
  ) {
    return {
      success: true,
      data: await this.usersService.updateMyProfile(req.user.id, dto),
    };
  }

  @Post('me/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!UserAvatarStorageService.supportsImageType(file.mimetype)) {
          callback(
            new BadRequestException(
              'Only JPEG, PNG, and WebP images are allowed',
            ),
            false,
          );
          return;
        }
        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload the authenticated user avatar' })
  async updateMyAvatar(
    @Req() req: AuthenticatedRequest,
    @UploadedFile()
    file: { mimetype: string; buffer: Buffer } | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('An image file is required');
    }

    return {
      success: true,
      data: await this.usersService.updateMyAvatar(req.user.id, file),
    };
  }

  @Delete('me/avatar')
  @ApiOperation({ summary: 'Remove the authenticated user avatar' })
  async removeMyAvatar(@Req() req: AuthenticatedRequest) {
    return {
      success: true,
      data: await this.usersService.removeMyAvatar(req.user.id),
    };
  }

  @Post('me/deactivate')
  @ApiOperation({ summary: 'Deactivate the authenticated user account' })
  async deactivateMyAccount(@Req() req: AuthenticatedRequest) {
    return {
      success: true,
      data: await this.usersService.deactivateMyAccount(req.user.id),
    };
  }

  @Post('me/delete')
  @HttpCode(200)
  @ApiOperation({ summary: 'Permanently delete the authenticated user account and its data' })
  async deleteMyAccount(
    @Req() req: AuthenticatedRequest,
    @Body() dto: DeleteAccountDto,
  ) {
    return {
      success: true,
      data: await this.usersService.deleteMyAccount(req.user.id, dto.password),
    };
  }

  @Get('me/preferences')
  @ApiOperation({ summary: 'Retrieve the authenticated user preferences' })
  async getMyPreferences(@Req() req: AuthenticatedRequest) {
    return {
      success: true,
      data: await this.usersService.getMyPreferences(req.user.id),
    };
  }

  @Patch('me/preferences')
  @ApiOperation({ summary: 'Update the authenticated user preferences' })
  async updateMyPreferences(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateUserPreferencesDto,
  ) {
    return {
      success: true,
      data: await this.usersService.updateMyPreferences(req.user.id, dto),
    };
  }
}
