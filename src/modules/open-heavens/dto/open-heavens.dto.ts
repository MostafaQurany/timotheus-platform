import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  IsObject,
  Matches,
} from 'class-validator';
import { PrayerContentStatus, PrayerMeetingStatus } from '../entities/open-heavens.entity';
import { PartialType } from '@nestjs/swagger';

export class LocalizedTextDto {
  @IsOptional() @IsString() en?: string;
  @IsOptional() @IsString() ar?: string;
  @IsOptional() @IsString() de?: string;
}

export class CreatePrayerScheduleDto {
  @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) title: LocalizedTextDto;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @IsString() @MaxLength(100) prayerDay: string;
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/) prayerTime: string;
  @IsString() @MaxLength(100) timezone: string;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) location?: LocalizedTextDto;
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) meetingLink?: string;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) instructions?: LocalizedTextDto;
  @IsOptional() @IsInt() @Min(0) @Max(9999) displayOrder?: number;
  @IsOptional() @IsEnum(PrayerContentStatus) status?: PrayerContentStatus;
}

export class UpdatePrayerScheduleDto extends PartialType(CreatePrayerScheduleDto) {}

export class CreatePrayerGroupDto {
  @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) name: LocalizedTextDto;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) imageUrl?: string;
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) joiningLink?: string;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) joiningInstructions?: LocalizedTextDto;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) additionalInformation?: LocalizedTextDto;
  @IsOptional() @IsInt() @Min(0) @Max(9999) displayOrder?: number;
  @IsOptional() @IsEnum(PrayerContentStatus) status?: PrayerContentStatus;
}

export class UpdatePrayerGroupDto extends PartialType(CreatePrayerGroupDto) {}

export class CreatePrayerMeetingDto {
  @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) title: LocalizedTextDto;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) description?: LocalizedTextDto;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) meetingDate: string;
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/) startTime: string;
  @IsOptional() @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/) endTime?: string;
  @IsString() @MaxLength(100) timezone: string;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) location?: LocalizedTextDto;
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @MaxLength(2048) meetingLink?: string;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => LocalizedTextDto) instructions?: LocalizedTextDto;
  @IsOptional() @IsInt() @Min(0) @Max(9999) displayOrder?: number;
  @IsOptional() @IsEnum(PrayerMeetingStatus) status?: PrayerMeetingStatus;
}

export class UpdatePrayerMeetingDto extends PartialType(CreatePrayerMeetingDto) {}
