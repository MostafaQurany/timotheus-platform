import type { AccountStatus } from '../authentication/types'

export type AccountType =
  | 'student'
  | 'servant'
  | 'leader'
  | 'admin'
  | 'super_admin'

export type AdminUser = {
  id: string
  fullName: string
  email: string
  accountType: AccountType
  status: AccountStatus
  emailVerified: boolean
  emailVerifiedAt: string | null
  createdAt: string
}

export type UsersQuery = {
  page: number
  limit: number
  search?: string
  status?: AccountStatus
  accountType?: AccountType
  emailVerified?: boolean
  registeredFrom?: string
  registeredTo?: string
}

export type PaginatedUsers = {
  data: AdminUser[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
