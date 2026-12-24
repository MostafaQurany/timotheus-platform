import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, Search } from 'lucide-react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import type { Area } from '../../../app/areas'
import { useLocale } from '../../../i18n/use-locale'
import { useAcademyCopy } from '../academy-copy'
import { academyApi } from '../api/academy.api'
import { CoursesPanel } from './courses-panel'
import { ProgramsPanel } from './programs-panel'

export function AcademyPage({ area }: { area: Area }) {
  const { messages } = useLocale()
  const { t } = useAcademyCopy()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'requests' | 'students' | 'courses' | 'programs'>('requests')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})

  const requests = useQuery({
    queryKey: ['academy', 'requests', status],
    queryFn: () => academyApi.listRequests(status || undefined),
  })
  const students = useQuery({
    queryKey: ['academy', 'students', search],
    queryFn: () => academyApi.listStudents(search || undefined),
  })

  const approve = useMutation({
    mutationFn: (id: string) => academyApi.approveRequest(id, reviewNotes[id]),
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
    onSuccess: () => {
      toast.success(messages.academyApprovedSuccess)
      void queryClient.invalidateQueries({ queryKey: ['academy'] })
    },
  })
  const reject = useMutation({
    mutationFn: (id: string) => academyApi.rejectRequest(id, reviewNotes[id]),
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
    onSuccess: () => {
      toast.success(messages.academyRejectedSuccess)
      void queryClient.invalidateQueries({ queryKey: ['academy'] })
    },
  })
  const reopen = useMutation({
    mutationFn: (id: string) => academyApi.reopenRequest(id, reviewNotes[id]),
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['academy'] }),
  })
  const studentStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'deactivated' }) =>
      academyApi.changeStudentStatus(id, status),
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['academy'] }),
  })
  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="page-heading-eyebrow">{messages.academyManagement}</p>
          <h2>{messages.academyStudentsAndContent}</h2>
        </div>
        <Button
          variant="secondary"
          onClick={() => void queryClient.invalidateQueries({ queryKey: ['academy'] })}
        >
          <RefreshCw size={16} />
          {messages.refresh}
        </Button>
      </div>

      <div className="filter-bar">
        {(['requests', 'students', 'courses', 'programs'] as const).map((value) => (
          <Button
            key={value}
            variant={tab === value ? 'primary' : 'secondary'}
            onClick={() => setTab(value)}
          >
            {value === 'requests'
              ? messages.academyAdmissionRequests
              : t(value)}
          </Button>
        ))}
      </div>

      {tab === 'requests' && (
        <Card>
          <div className="filter-bar">
            <select aria-label={messages.status} value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">{t('allStatuses')}</option>
              <option value="pending">{t('pending')}</option>
              <option value="approved">{t('approved')}</option>
              <option value="rejected">{t('rejected')}</option>
            </select>
          </div>
          {requests.isLoading ? (
            <LoadingState label={messages.loading} />
          ) : requests.isError ? (
            <ErrorState messages={messages} error={requests.error} onRetry={() => void requests.refetch()} />
          ) : (requests.data?.items.length ?? 0) === 0 ? (
            <EmptyState title={messages.academyNoAdmissionRequests} description="" />
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{messages.fullName}</th>
                    <th>{messages.email}</th>
                    <th>{messages.status}</th>
                    <th>{messages.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.data?.items.map((request) => (
                    <tr key={request.id}>
                      <td>{request.applicant?.fullName ?? '—'}</td>
                      <td>{request.applicant?.email ?? '—'}</td>
                      <td>{t(request.status as 'pending' | 'approved' | 'rejected')}</td>
                      <td>
                        <input aria-label={t('reviewNote')} placeholder={t('reviewNote')} value={reviewNotes[request.id] ?? ''} onChange={event => setReviewNotes(current => ({ ...current, [request.id]: event.target.value }))} />
                        {request.applicantNote && <p>{request.applicantNote}</p>}
                        {request.status !== 'pending' && <Button variant="secondary" onClick={() => reopen.mutate(request.id)} disabled={reopen.isPending}>{t('reopen')}</Button>}
                        {request.status === 'pending' && (
                          <div className="table-actions">
                            <Button
                              onClick={() => approve.mutate(request.id)}
                              disabled={approve.isPending}
                            >
                              {t('approve')}
                            </Button>
                            <Button
                              variant="secondary"
                              onClick={() => reject.mutate(request.id)}
                              disabled={reject.isPending}
                            >
                              {t('reject')}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'students' && (
        <Card>
          <div className="filter-bar">
            <label className="search-field">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={messages.searchUsers}
              />
            </label>
          </div>
          {students.isLoading ? (
            <LoadingState label={messages.loading} />
          ) : students.isError ? (
            <ErrorState messages={messages} error={students.error} onRetry={() => void students.refetch()} />
          ) : (students.data?.length ?? 0) === 0 ? (
            <EmptyState title={messages.academyNoStudents} description="" />
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{messages.academyStudentId}</th>
                    <th>{messages.fullName}</th>
                    <th>{messages.email}</th>
                    <th>{messages.academyActiveEnrollments}</th>
                    <th>{messages.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {students.data?.map((student) => (
                    <tr key={student.id}>
                      <td>{student.studentNumber}</td>
                      <td>{student.user?.fullName ?? '—'}</td>
                      <td>{student.user?.email ?? '—'}</td>
                      <td>{student.activeEnrollmentCount ?? 0}</td>
                      <td>
                        <div className="table-actions">
                          <Button
                            variant="secondary"
                            onClick={() =>
                              studentStatus.mutate({
                                id: student.id,
                                status: student.status === 'active' ? 'deactivated' : 'active',
                              })
                            }
                          >
                            {student.status === 'active' ? t('deactivate') : t('reactivate')}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'courses' && <CoursesPanel />}
      {tab === 'programs' && <ProgramsPanel area={area} />}
    </div>
  )
}
