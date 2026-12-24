import { Link } from 'react-router-dom'

import { useAreas } from '../../../app/areas'

import { EmptyState } from '../../../components/feedback/query-states'
import type { AppMessages, Locale } from '../../../i18n/messages'
import { formatDate, getAccountTypeLabel, getStatusLabel } from '../formatters'
import type { AdminUser } from '../types'

export function UsersTable({
  users,
  compact = false,
  locale,
  messages,
}: {
  users: AdminUser[]
  compact?: boolean
  locale: Locale
  messages: AppMessages
}) {
  const { area } = useAreas()
  if (users.length === 0) {
    return (
      <EmptyState
        title={compact ? messages.noRecentUsers : messages.noUsers}
        description={compact ? undefined : messages.noUsersDescription}
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className={`data-table${compact ? ' data-table--compact' : ''}`}>
        <thead>
          <tr>
            <th scope="col">{messages.fullName}</th>
            <th scope="col">{messages.email}</th>
            {!compact && <th scope="col">{messages.accountType}</th>}
            <th scope="col">{messages.status}</th>
            {!compact && <th scope="col">{messages.emailVerified}</th>}
            <th scope="col">{messages.registeredAt}</th>
            <th scope="col">{messages.actions}</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td className="user-name-cell">{user.fullName}</td>
              <td className="user-email-cell">{user.email}</td>
              {!compact && (
                <td>{getAccountTypeLabel(user.accountType, messages)}</td>
              )}
              <td>
                <span className={`status-badge status-badge--${user.status}`}>
                  {getStatusLabel(user.status, messages)}
                </span>
              </td>
              {!compact && (
                <td>
                  {user.emailVerified ? messages.verified : messages.unverified}
                </td>
              )}
              <td>{formatDate(user.createdAt, locale)}</td>
              <td>
                <Link
                  className="table-action-link"
                  to={`/${area}/users/${user.id}`}
                  aria-label={`${messages.viewDetails}: ${user.fullName}`}
                >
                  {messages.viewDetails}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
