export type LocaleCode = 'en' | 'ar' | 'de'
export type LocalizedText = Partial<Record<LocaleCode, string>>
export type PrayerContentStatus = 'DRAFT' | 'PUBLISHED' | 'HIDDEN'
export type PrayerMeetingStatus = 'DRAFT' | 'PUBLISHED' | 'HIDDEN' | 'COMPLETED' | 'CANCELLED'

export type PrayerSchedule = {
  id: string
  title: LocalizedText
  description: LocalizedText | null
  prayerDay: string
  prayerTime: string
  timezone: string
  location: LocalizedText | null
  meetingLink: string | null
  instructions: LocalizedText | null
  displayOrder: number
  status: PrayerContentStatus
  createdAt: string
  updatedAt: string
}

export type PrayerGroup = {
  id: string
  name: LocalizedText
  description: LocalizedText | null
  imageUrl: string | null
  joiningLink: string | null
  joiningInstructions: LocalizedText | null
  additionalInformation: LocalizedText | null
  displayOrder: number
  status: PrayerContentStatus
  createdAt: string
  updatedAt: string
}

export type PrayerMeeting = {
  id: string
  title: LocalizedText
  description: LocalizedText | null
  meetingDate: string
  startTime: string
  endTime: string | null
  timezone: string
  location: LocalizedText | null
  meetingLink: string | null
  instructions: LocalizedText | null
  displayOrder: number
  status: PrayerMeetingStatus
  createdAt: string
  updatedAt: string
}

export type OpenHeavensOverview = {
  totalPrayerSchedules: number
  publishedSchedules: number
  hiddenSchedules: number
  totalPrayerGroups: number
  publishedGroups: number
  totalPrayerMeetings: number
  upcomingMeetings: number
}
