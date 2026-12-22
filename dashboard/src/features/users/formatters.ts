import type { AppMessages, Locale } from '../../i18n/messages'
import type { AccountStatus } from '../authentication/types'
import type { AccountType } from './types'

const statusMessageKeys: Record<AccountStatus, keyof AppMessages> = {
  active: 'active',
  pending_verification: 'pendingVerification',
  suspended: 'suspended',
  disabled: 'disabled',
}

const accountTypeMessageKeys: Record<AccountType, keyof AppMessages> = {
  student: 'student',
  servant: 'servant',
  leader: 'leader',
  admin: 'admin',
  super_admin: 'superAdmin',
}

export function getStatusLabel(status: AccountStatus, messages: AppMessages) {
  return messages[statusMessageKeys[status]]
}

export function getAccountTypeLabel(
  accountType: AccountType,
  messages: AppMessages,
) {
  return messages[accountTypeMessageKeys[accountType]]
}

export function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale).format(value)
}
