import type { AdminUser } from '../users/types'

export type DashboardOverview = {
  totalUsers: number
  activeUsers: number
  pendingVerification: number
  suspendedUsers: number
}

export type RegistrationPoint = {
  date: string
  count: number
}

export type RegistrationStatistics = {
  range: number
  registrations: RegistrationPoint[]
}

export type DashboardData = {
  overview: DashboardOverview
  registrations: RegistrationStatistics
  recentUsers: AdminUser[]
}
