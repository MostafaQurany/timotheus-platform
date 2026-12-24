import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import {
  Activity,
  Clock3,
  UserCheck,
  UserRoundX,
  UsersRound,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { dashboardApi } from '../api/dashboard.api'
import { UsersTable } from '../../users/components/users-table'
import { formatNumber } from '../../users/formatters'

const rangeOptions = [
  { value: 7, label: 'last7Days' },
  { value: 30, label: 'last30Days' },
  { value: 90, label: 'last90Days' },
] as const
const metricSkeletonKeys = ['total', 'active', 'pending', 'suspended'] as const

function MetricCard({
  icon: Icon,
  label,
  description,
  value,
  tone,
}: {
  icon: typeof UsersRound
  label: string
  description: string
  value: number
  tone: 'navy' | 'gold' | 'amber' | 'red'
}) {
  const { locale } = useLocale()

  return (
    <Card className="metric-card">
      <div className={`metric-icon metric-icon--${tone}`}>
        <Icon aria-hidden="true" size={19} />
      </div>
      <p className="metric-label">{label}</p>
      <strong className="metric-value">{formatNumber(value, locale)}</strong>
      <p className="metric-description">{description}</p>
    </Card>
  )
}

function chartDateLabel(value: string, locale: 'en' | 'ar' | 'de') {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(new Date(year, month - 1, day))
}

export function OverviewPage() {
  const { locale, messages } = useLocale()
  const [range, setRange] = useState(30)
  const overviewQuery = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: dashboardApi.getOverview,
  })
  const registrationsQuery = useQuery({
    queryKey: ['dashboard', 'registrations', range],
    queryFn: () => dashboardApi.getRegistrations(range),
  })
  const recentUsersQuery = useQuery({
    queryKey: ['dashboard', 'recent-users'],
    queryFn: dashboardApi.getRecentUsers,
  })

  const metrics = overviewQuery.data
    ? [
        {
          icon: UsersRound,
          label: messages.totalUsers,
          description: messages.registeredAccounts,
          value: overviewQuery.data.totalUsers,
          tone: 'navy' as const,
        },
        {
          icon: UserCheck,
          label: messages.activeUsers,
          description: messages.accountsCanSignIn,
          value: overviewQuery.data.activeUsers,
          tone: 'gold' as const,
        },
        {
          icon: Clock3,
          label: messages.pendingUsers,
          description: messages.accountsAwaitingReview,
          value: overviewQuery.data.pendingVerification,
          tone: 'amber' as const,
        },
        {
          icon: UserRoundX,
          label: messages.suspendedUsers,
          description: messages.accountsSuspended,
          value: overviewQuery.data.suspendedUsers,
          tone: 'red' as const,
        },
      ]
    : []

  return (
    <div className="page-stack">
      <div className="page-intro">
        <p>{messages.overviewSubtitle}</p>
      </div>

      <section className="metric-grid" aria-label={messages.overview}>
        {overviewQuery.isPending &&
          metricSkeletonKeys.map((key) => (
            <Card
              className="metric-card metric-card--skeleton"
              key={key}
            >
              <span className="skeleton-line skeleton-line--short" />
              <span className="skeleton-line skeleton-line--number" />
              <span className="skeleton-line" />
            </Card>
          ))}
        {overviewQuery.isError && (
          <div className="metric-error">
            <ErrorState
              messages={messages}
              error={overviewQuery.error}
              onRetry={() => void overviewQuery.refetch()}
            />
          </div>
        )}
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <Card className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>{messages.registrationsTitle}</h2>
          </div>
          <div className="range-switch" role="group" aria-label={messages.registrationsTitle}>
            {rangeOptions.map((option) => (
              <button
                className={range === option.value ? 'is-selected' : ''}
                key={option.value}
                type="button"
                aria-pressed={range === option.value}
                onClick={() => setRange(option.value)}
              >
                {messages[option.label]}
              </button>
            ))}
          </div>
        </div>
        {registrationsQuery.isPending && (
          <LoadingState label={messages.loading} />
        )}
        {registrationsQuery.isError && (
          <ErrorState
            messages={messages}
            error={registrationsQuery.error}
            onRetry={() => void registrationsQuery.refetch()}
          />
        )}
        {registrationsQuery.data && (
          registrationsQuery.data.registrations.every(
            (point) => point.count === 0,
          ) ? (
            <EmptyState title={messages.noRegistrations} />
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={registrationsQuery.data.registrations}
                  margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--color-border)"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={false}
                    dataKey="date"
                    minTickGap={24}
                    tick={{ fill: '#7b8795', fontSize: 11 }}
                    tickFormatter={(value: string) =>
                      chartDateLabel(value, locale)
                    }
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tick={{ fill: '#7b8795', fontSize: 11 }}
                    tickFormatter={(value: number) =>
                      formatNumber(value, locale)
                    }
                    tickLine={false}
                    width={34}
                  />
                  <Tooltip
                    labelFormatter={(value) =>
                      chartDateLabel(String(value), locale)
                    }
                    formatter={(value) => [
                      formatNumber(Number(value), locale),
                      messages.recentUsers,
                    ]}
                    contentStyle={{
                      border: '1px solid var(--color-border)',
                      borderRadius: 10,
                      boxShadow: 'var(--shadow-card)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="var(--color-gold)"
                    strokeWidth={2.5}
                    fill="rgb(185 139 66 / 14%)"
                    activeDot={{ r: 5, fill: 'var(--color-navy)' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )
        )}
      </Card>

      <Card className="panel recent-panel">
        <div className="panel-heading">
          <div>
            <h2>{messages.recentUsers}</h2>
            <p>{messages.registeredAccounts}</p>
          </div>
          <Link className="panel-link" to="/app/users">
            {messages.viewAllUsers}
            <Activity aria-hidden="true" size={15} />
          </Link>
        </div>
        {recentUsersQuery.isPending && (
          <LoadingState label={messages.loading} />
        )}
        {recentUsersQuery.isError && (
          <ErrorState
            messages={messages}
            error={recentUsersQuery.error}
            onRetry={() => void recentUsersQuery.refetch()}
          />
        )}
        {recentUsersQuery.data && (
          <UsersTable
            compact
            users={recentUsersQuery.data}
            locale={locale}
            messages={messages}
          />
        )}
      </Card>
    </div>
  )
}
