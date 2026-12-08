import { IsEnum } from 'class-validator';
import { PrayerContentStatus, PrayerMeetingStatus } from '../entities/open-heavens.entity';

export class PrayerContentStatusDto {
  @IsEnum(PrayerContentStatus)
  status: PrayerContentStatus;
}

export class PrayerMeetingStatusDto {
  @IsEnum(PrayerMeetingStatus)
  status: PrayerMeetingStatus;
}
