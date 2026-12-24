import { useState } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, Clock3, Mail, Shield, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { useAreas } from '../../../app/areas'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import {
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import type { AccountStatus } from '../../authentication/types'
import { useAdminAuth } from '../../authentication/use-admin-auth'
import { usersApi } from '../api/users.api'
import { formatDate, getAccountTypeLabel, getStatusLabel } from '../formatters'

export function UserDetailsPage() {
  const { area } = useAreas()
  const { id } = useParams()
  const { admin } = useAdminAuth()
  const { locale, messages } = useLocale()
  const queryClient = useQueryClient()
  const [pendingStatus, setPendingStatus] = useState<AccountStatus | null>(null)

  const userQuery = useQuery({
    queryKey: ['users', 'detail', id],
    queryFn: () => {
      if (!id) throw new Error('A user ID is required')
      return usersApi.getById(id)
    },
    enabled: Boolean(id),
  })

  const updateMutation = useMutation({
    mutationFn: (status: AccountStatus) => {
      if (!id) throw new Error('A user ID is required')
      return usersApi.updateStatus(id, status)
    },
  })

  const user = userQuery.data
  const hasPermissionToManage = Boolean(
    admin &&
      user &&
      user.id !== admin.id &&
      (user.accountType !== 'admin' &&
        user.accountType !== 'super_admin' ||
        admin.role === 'super_admin'),
  )
  const nextStatus =
    user?.status === 'active' ? 'suspended' : 'active'

  const confirmStatusChange = async () => {
    if (!pendingStatus) return
    try {
      const updatedUser = await updateMutation.mutateAsync(pendingStatus)
      queryClient.setQueryData(['users', 'detail', id], updatedUser)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ])
      toast.success(messages.statusUpdated)
    } catch (error) {
      toast.error(messages.statusUpdateFailed, { description: getApiErrorDetail(error) })
    } finally {
      setPendingStatus(null)
    }
  }

  return (
    <div className="page-stack">
      <Link className="back-link" to={`/${area}/users`}>
        <ArrowLeft aria-hidden="true" size={17} />
        {messages.backToUsers}
      </Link>

      {userQuery.isPending && <LoadingState label={messages.loading} />}
      {userQuery.isError && (
        <ErrorState
          messages={messages}
          error={userQuery.error}
          onRetry={() => void userQuery.refetch()}
        />
      )}

      {user && (
        <>
          <div className="detail-heading">
            <div className="detail-avatar" aria-hidden="true">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="detail-heading-copy">
              <h2>{user.fullName}</h2>
              <p>{user.email}</p>
            </div>
            <span className={`status-badge status-badge--${user.status}`}>
              {getStatusLabel(user.status, messages)}
            </span>
            {hasPermissionToManage && (
              <Button
                type="button"
                variant={nextStatus === 'suspended' ? 'secondary' : 'primary'}
                onClick={() => setPendingStatus(nextStatus)}
              >
                {nextStatus === 'suspended'
                  ? messages.suspendAccount
                  : messages.activateAccount}
              </Button>
            )}
          </div>

          <div className="details-grid">
            <Card className="panel detail-panel">
              <div className="panel-heading">
                <h2>{messages.personalInformation}</h2>
                <UserRound aria-hidden="true" size={18} />
              </div>
              <DetailField label={messages.userId} value={user.id} mono />
              <DetailField label={messages.fullName} value={user.fullName} />
              <DetailField label={messages.email} value={user.email} />
            </Card>

            <Card className="panel detail-panel">
              <div className="panel-heading">
                <h2>{messages.accountInformation}</h2>
                <Shield aria-hidden="true" size={18} />
              </div>
              <DetailField
                label={messages.accountType}
                value={getAccountTypeLabel(user.accountType, messages)}
              />
              <DetailField
                label={messages.status}
                value={getStatusLabel(user.status, messages)}
              />
              <DetailField
                label={messages.emailVerifiedDate}
                value={
                  user.emailVerified ? messages.verified : messages.unverified
                }
                icon={
                  user.emailVerified ? (
                    <Check aria-hidden="true" size={15} />
                  ) : (
                    <Mail aria-hidden="true" size={15} />
                  )
                }
              />
              {user.emailVerifiedAt && (
                <DetailField
                  label={messages.emailVerified}
                  value={formatDate(user.emailVerifiedAt, locale)}
                />
              )}
              <DetailField
                label={messages.registeredAt}
                value={formatDate(user.createdAt, locale)}
                icon={<Clock3 aria-hidden="true" size={15} />}
              />
            </Card>
          </div>
        </>
      )}

      {pendingStatus && user && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-status-title"
          >
            <h2 id="confirm-status-title">{messages.confirmStatusTitle}</h2>
            <p>
              {pendingStatus === 'suspended'
                ? messages.confirmSuspend
                : messages.confirmActivate}
            </p>
            <div className="dialog-actions">
              <Button
                type="button"
                variant="secondary"
                disabled={updateMutation.isPending}
                onClick={() => setPendingStatus(null)}
              >
                {messages.cancel}
              </Button>
              <Button
                type="button"
                disabled={updateMutation.isPending}
                onClick={() => void confirmStatusChange()}
              >
                {updateMutation.isPending
                  ? messages.loading
                  : messages.confirm}
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function DetailField({
  label,
  value,
  mono = false,
  icon,
}: {
  label: string
  value: string
  mono?: boolean
  icon?: ReactNode
}) {
  return (
    <div className="detail-field">
      <span>{label}</span>
      <strong className={mono ? 'detail-value-mono' : ''}>
        {icon}
        {value}
      </strong>
    </div>
  )
}
