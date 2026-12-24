import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RefreshCw, Search, X } from 'lucide-react'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import type { AccountStatus } from '../../authentication/types'
import { usersApi } from '../api/users.api'
import { UsersTable } from '../components/users-table'
import type { AccountType } from '../types'
import { formatNumber } from '../formatters'

const accountTypes: AccountType[] = [
  'student',
  'servant',
  'leader',
  'admin',
  'super_admin',
]
const statuses: AccountStatus[] = [
  'active',
  'pending_verification',
  'suspended',
  'disabled',
]

export function UsersPage() {
  const { locale, messages } = useLocale()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [status, setStatus] = useState<AccountStatus | ''>('')
  const [accountType, setAccountType] = useState<AccountType | ''>('')
  const [emailVerified, setEmailVerified] = useState<'' | 'true' | 'false'>('')
  const [registeredFrom, setRegisteredFrom] = useState('')
  const [registeredTo, setRegisteredTo] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const query = useQuery({
    queryKey: [
      'users',
      {
        page,
        limit,
        search,
        status,
        accountType,
        emailVerified,
        registeredFrom,
        registeredTo,
      },
    ],
    queryFn: () =>
      usersApi.list({
        page,
        limit,
        search: search || undefined,
        status: status || undefined,
        accountType: accountType || undefined,
        emailVerified:
          emailVerified === ''
            ? undefined
            : emailVerified === 'true',
        registeredFrom: registeredFrom
          ? `${registeredFrom}T00:00:00.000Z`
          : undefined,
        registeredTo: registeredTo
          ? `${registeredTo}T23:59:59.999Z`
          : undefined,
      }),
    placeholderData: (previousData) => previousData,
  })

  const clearFilters = () => {
    setSearchInput('')
    setSearch('')
    setStatus('')
    setAccountType('')
    setEmailVerified('')
    setRegisteredFrom('')
    setRegisteredTo('')
    setPage(1)
  }

  const meta = query.data?.meta
  const firstResult = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0
  const lastResult = meta ? Math.min(meta.page * meta.limit, meta.total) : 0
  const resultSummary = messages.showingResults
    .replace('{from}', formatNumber(firstResult, locale))
    .replace('{to}', formatNumber(lastResult, locale))
    .replace('{total}', formatNumber(meta?.total ?? 0, locale))

  return (
    <div className="page-stack">
      <div className="page-intro page-intro--row">
        <p>{messages.usersSubtitle}</p>
        <Button
          type="button"
          variant="secondary"
          className="refresh-button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
        >
          <RefreshCw
            aria-hidden="true"
            className={query.isFetching ? 'is-spinning' : ''}
            size={16}
          />
          {messages.refresh}
        </Button>
      </div>

      <Card className="panel users-panel">
        <div className="users-toolbar">
          <label className="search-field">
            <Search aria-hidden="true" size={18} />
            <input
              type="search"
              placeholder={messages.searchUsers}
              value={searchInput}
              onChange={(event) => setSearchInput(event.currentTarget.value)}
            />
          </label>

          <label className="filter-field">
            <span>{messages.filterStatus}</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.currentTarget.value as AccountStatus | '')
                setPage(1)
              }}
            >
              <option value="">{messages.allStatuses}</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {messages[
                    value === 'pending_verification'
                      ? 'pendingVerification'
                      : value
                  ]}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>{messages.filterAccountType}</span>
            <select
              value={accountType}
              onChange={(event) => {
                setAccountType(event.currentTarget.value as AccountType | '')
                setPage(1)
              }}
            >
              <option value="">{messages.allAccountTypes}</option>
              {accountTypes.map((value) => (
                <option key={value} value={value}>
                  {messages[value === 'super_admin' ? 'superAdmin' : value]}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>{messages.filterVerification}</span>
            <select
              value={emailVerified}
              onChange={(event) => {
                setEmailVerified(
                  event.currentTarget.value as '' | 'true' | 'false',
                )
                setPage(1)
              }}
            >
              <option value="">{messages.allVerification}</option>
              <option value="true">{messages.verified}</option>
              <option value="false">{messages.unverified}</option>
            </select>
          </label>

          <label className="filter-field">
            <span>{messages.registeredFrom}</span>
            <input
              type="date"
              value={registeredFrom}
              onChange={(event) => {
                setRegisteredFrom(event.currentTarget.value)
                setPage(1)
              }}
            />
          </label>

          <label className="filter-field">
            <span>{messages.registeredTo}</span>
            <input
              type="date"
              value={registeredTo}
              onChange={(event) => {
                setRegisteredTo(event.currentTarget.value)
                setPage(1)
              }}
            />
          </label>

          <Button
            className="clear-filters"
            type="button"
            variant="secondary"
            onClick={clearFilters}
          >
            <X aria-hidden="true" size={15} />
            {messages.clearFilters}
          </Button>
        </div>

        <div className="table-summary">
          <span>{resultSummary}</span>
          <label className="page-size-control">
            <span>{messages.pageSize}</span>
            <select
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.currentTarget.value))
                setPage(1)
              }}
            >
              {[20, 50, 100].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        {query.isPending && <LoadingState label={messages.loading} />}
        {query.isError && (
          <ErrorState messages={messages} error={query.error} onRetry={() => void query.refetch()} />
        )}
        {query.data?.data.length === 0 && (
          <EmptyState
            title={messages.noUsers}
            description={messages.noUsersDescription}
          />
        )}
        {query.data && query.data.data.length > 0 && (
          <UsersTable
            users={query.data.data}
            locale={locale}
            messages={messages}
          />
        )}

        <div className="pagination">
          <Button
            type="button"
            variant="secondary"
            disabled={!meta || page <= 1 || query.isFetching}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            {messages.previousPage}
          </Button>
          <span>
            {meta ? `${formatNumber(meta.page, locale)} / ${formatNumber(Math.max(meta.totalPages, 1), locale)}` : '—'}
          </span>
          <Button
            type="button"
            variant="secondary"
            disabled={!meta || page >= meta.totalPages || query.isFetching}
            onClick={() => setPage((current) => current + 1)}
          >
            {messages.nextPage}
          </Button>
        </div>
      </Card>
    </div>
  )
}
