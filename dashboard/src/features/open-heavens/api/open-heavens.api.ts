import { apiClient } from '../../../lib/axios'
import type {
  OpenHeavensOverview,
  PrayerGroup,
  PrayerMeeting,
  PrayerSchedule,
} from '../types'

type Envelope<T> = { success: boolean; data: T }

export const openHeavensApi = {
  overview: async () => (await apiClient.get<Envelope<OpenHeavensOverview>>('/open-heavens/admin/overview')).data.data,
  schedules: async () => (await apiClient.get<Envelope<PrayerSchedule[]>>('/open-heavens/admin/schedules')).data.data,
  schedule: async (id: string) => (await apiClient.get<Envelope<PrayerSchedule>>(`/open-heavens/admin/schedules/${id}`)).data.data,
  createSchedule: async (input: Partial<PrayerSchedule>) => (await apiClient.post<Envelope<PrayerSchedule>>('/open-heavens/admin/schedules', input)).data.data,
  updateSchedule: async (id: string, input: Partial<PrayerSchedule>) => (await apiClient.patch<Envelope<PrayerSchedule>>(`/open-heavens/admin/schedules/${id}`, input)).data.data,
  scheduleStatus: async (id: string, status: string) => (await apiClient.patch<Envelope<PrayerSchedule>>(`/open-heavens/admin/schedules/${id}/status`, { status })).data.data,
  deleteSchedule: async (id: string) => apiClient.delete(`/open-heavens/admin/schedules/${id}`),
  groups: async () => (await apiClient.get<Envelope<PrayerGroup[]>>('/open-heavens/admin/groups')).data.data,
  group: async (id: string) => (await apiClient.get<Envelope<PrayerGroup>>(`/open-heavens/admin/groups/${id}`)).data.data,
  createGroup: async (input: Partial<PrayerGroup>) => (await apiClient.post<Envelope<PrayerGroup>>('/open-heavens/admin/groups', input)).data.data,
  updateGroup: async (id: string, input: Partial<PrayerGroup>) => (await apiClient.patch<Envelope<PrayerGroup>>(`/open-heavens/admin/groups/${id}`, input)).data.data,
  groupStatus: async (id: string, status: string) => (await apiClient.patch<Envelope<PrayerGroup>>(`/open-heavens/admin/groups/${id}/status`, { status })).data.data,
  deleteGroup: async (id: string) => apiClient.delete(`/open-heavens/admin/groups/${id}`),
  meetings: async () => (await apiClient.get<Envelope<PrayerMeeting[]>>('/open-heavens/admin/meetings')).data.data,
  meeting: async (id: string) => (await apiClient.get<Envelope<PrayerMeeting>>(`/open-heavens/admin/meetings/${id}`)).data.data,
  createMeeting: async (input: Partial<PrayerMeeting>) => (await apiClient.post<Envelope<PrayerMeeting>>('/open-heavens/admin/meetings', input)).data.data,
  updateMeeting: async (id: string, input: Partial<PrayerMeeting>) => (await apiClient.patch<Envelope<PrayerMeeting>>(`/open-heavens/admin/meetings/${id}`, input)).data.data,
  meetingStatus: async (id: string, status: string) => (await apiClient.patch<Envelope<PrayerMeeting>>(`/open-heavens/admin/meetings/${id}/status`, { status })).data.data,
  deleteMeeting: async (id: string) => apiClient.delete(`/open-heavens/admin/meetings/${id}`),
}
