export type AdminRole = 'admin' | 'super_admin'

export type AccountStatus =
  | 'active'
  | 'pending_verification'
  | 'suspended'
  | 'disabled'

export type AdminIdentity = {
  id: string
  fullName: string
  email: string
  role: AdminRole
  status: 'active'
  emailVerified: boolean
  emailVerifiedAt: string | null
  createdAt: string
}

export type AuthTokens = {
  accessToken: string
  refreshToken: string
  tokenType: 'Bearer'
  expiresIn: string
}

export type AuthPayload = {
  user: AdminIdentity
  tokens: AuthTokens
}
