import { createContext } from 'react'

import type { AdminIdentity } from './types'

export type AdminAuthStatus =
  | 'checking'
  | 'authenticated'
  | 'unauthenticated'
  | 'error'

export type AdminAuthContextValue = {
  admin: AdminIdentity | null
  status: AdminAuthStatus
  sessionError: unknown
  signIn: (credentials: { email: string; password: string }) => Promise<void>
  signOut: () => Promise<boolean>
  restoreSession: () => Promise<void>
}

export const AdminAuthContext =
  createContext<AdminAuthContextValue | null>(null)
