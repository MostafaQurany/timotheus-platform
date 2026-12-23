import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, Search } from 'lucide-react'
import { toast } from 'sonner'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { useAcademyCopy } from '../academy-copy'
import { academyApi } from '../api/academy.api'
import { CourseEditor } from './course-editor'
import { WebsiteManager } from './website-manager'

export function AcademyPage() {
  const { messages, locale } = useLocale()
  const { t } = useAcademyCopy()
  const channelLabels = locale==='ar'?{programs:'البرامج المشتركة',website:'الموقع',mobile:'التطبيق'}:locale==='de'?{programs:'Gemeinsame Programme',website:'Website',mobile:'App'}:{programs:'Shared programs',website:'Website',mobile:'Mobile app'}
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'requests' | 'students' | 'courses' | 'website'>('requests')
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [courseSlug, setCourseSlug] = useState('')
  const programVisibility = useMutation({mutationFn: ({id,...visibility}:{id:string;visibleOnWebsite:boolean;visibleOnMobile:boolean})=>academyApi.updateProgramVisibility(id,visibility),onSuccess:()=>void queryClient.invalidateQueries({queryKey:['academy','programs']}),onError:()=>toast.error(t('failed'))})
  const [courseProgramId, setCourseProgramId] = useState('')
  const [courseTrackId, setCourseTrackId] = useState('')
  const [courseTitleEn, setCourseTitleEn] = useState('')
  const [courseTitleAr, setCourseTitleAr] = useState('')
  const [courseTitleDe, setCourseTitleDe] = useState('')

  const requests = useQuery({
    queryKey: ['academy', 'requests', status],
    queryFn: () => academyApi.listRequests(status || undefined),
  })
  const students = useQuery({
    queryKey: ['academy', 'students', search],
    queryFn: () => academyApi.listStudents(search || undefined),
  })
  const courses = useQuery({
    queryKey: ['academy', 'courses'],
    queryFn: academyApi.listCourses,
  })
  const programs = useQuery({
    queryKey: ['academy', 'programs'],
    queryFn: academyApi.listPrograms,
  })
  const tracks = useQuery({
    queryKey: ['academy', 'tracks'],
    queryFn: academyApi.listTracks,
  })

  const approve = useMutation({
    mutationFn: (id: string) => academyApi.approveRequest(id, reviewNotes[id]),
    onError: () => toast.error(t('failed')),
    onSuccess: () => {
      toast.success(messages.academyApprovedSuccess)
      void queryClient.invalidateQueries({ queryKey: ['academy'] })
    },
  })
  const reject = useMutation({
    mutationFn: (id: string) => academyApi.rejectRequest(id, reviewNotes[id]),
    onError: () => toast.error(t('failed')),
    onSuccess: () => {
      toast.success(messages.academyRejectedSuccess)
      void queryClient.invalidateQueries({ queryKey: ['academy'] })
    },
  })
  const reopen = useMutation({
    mutationFn: (id: string) => academyApi.reopenRequest(id, reviewNotes[id]),
    onError: () => toast.error(t('failed')),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['academy'] }),
  })
  const studentStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'deactivated' }) =>
      academyApi.changeStudentStatus(id, status),
    onError: () => toast.error(t('failed')),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['academy'] }),
  })
  const createCourse = useMutation({
    mutationFn: () =>
      academyApi.createCourse({
        programId: courseProgramId,
        trackId: courseTrackId || undefined,
        slug: courseSlug.trim(),
        displayOrder: 0,
        status: 'draft',
        translations: [
          { locale: 'en', title: courseTitleEn.trim() },
          { locale: 'ar', title: courseTitleAr.trim() },
          { locale: 'de', title: courseTitleDe.trim() },
        ],
      }),
    onError: () => toast.error(t('courseFailed')),
    onSuccess: () => {
      toast.success(t('saved'))
      setCourseSlug('')
      setCourseTitleEn('')
      setCourseTitleAr('')
      setCourseTitleDe('')
      void queryClient.invalidateQueries({ queryKey: ['academy', 'courses'] })
    },
  })

  const programTitle = (id: string) => {
    const program = programs.data?.find(item => item.id === id)
    return program?.title?.[locale] || program?.title?.en || '—'
  }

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
        {(['requests', 'students', 'courses', 'website'] as const).map((value) => (
          <Button
            key={value}
            variant={tab === value ? 'primary' : 'secondary'}
            onClick={() => setTab(value)}
          >
            {value === 'requests'
              ? messages.academyAdmissionRequests
              : value === 'students'
                ? messages.users
                : value === 'website' ? t('website') : messages.academyCourses}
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
            <ErrorState messages={messages} onRetry={() => void requests.refetch()} />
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
            <ErrorState messages={messages} onRetry={() => void students.refetch()} />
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

      {tab === 'website' && <WebsiteManager />}
      {tab === 'courses' && editingCourseId && courses.data?.find(course => course.id === editingCourseId) && <CourseEditor key={editingCourseId} course={courses.data.find(course => course.id === editingCourseId)!} onClose={() => setEditingCourseId(null)} />}
      {tab === 'courses' && !editingCourseId && <Card><div className="page-stack"><h3>{channelLabels.programs}</h3>{programs.data?.map(program=><div className="filter-bar" key={program.id}><strong>{program.title[locale]||program.title.en}</strong><label className="academy-checkbox"><input type="checkbox" checked={program.visibleOnWebsite} disabled={programVisibility.isPending} onChange={event=>programVisibility.mutate({id:program.id,visibleOnWebsite:event.target.checked,visibleOnMobile:program.visibleOnMobile})}/>{channelLabels.website}</label><label className="academy-checkbox"><input type="checkbox" checked={program.visibleOnMobile} disabled={programVisibility.isPending} onChange={event=>programVisibility.mutate({id:program.id,visibleOnWebsite:program.visibleOnWebsite,visibleOnMobile:event.target.checked})}/>{channelLabels.mobile}</label></div>)}</div></Card>}
      {tab === 'courses' && !editingCourseId && (
        <Card>
          <div className="filter-bar">
            <select
              aria-label={t('program')}
              value={courseProgramId}
              onChange={(event) => {
                setCourseProgramId(event.target.value)
                setCourseTrackId('')
              }}
            >
              <option value="">{t('chooseProgram')}</option>
              {programs.data?.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.title?.[locale] || program.title?.en || program.type}
                </option>
              ))}
            </select>
            <select
              aria-label={t('noTrack')}
              value={courseTrackId}
              onChange={(event) => setCourseTrackId(event.target.value)}
            >
              <option value="">{t('noTrack')}</option>
              {tracks.data
                ?.filter((track) => !courseProgramId || track.programId === courseProgramId)
                .map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.title?.[locale] || track.title?.en || track.slug}
                  </option>
                ))}
            </select>
            <input
              value={courseSlug}
              onChange={(event) => setCourseSlug(event.target.value)}
              aria-label={t('slug')} placeholder={t('slug')}
            />
            <input
              value={courseTitleEn}
              onChange={(event) => setCourseTitleEn(event.target.value)}
              aria-label={`${t('title')} · ${t('en')}`} placeholder={`${t('title')} · ${t('en')}`}
            />
            <input
              value={courseTitleAr}
              onChange={(event) => setCourseTitleAr(event.target.value)}
              aria-label={`${t('title')} · ${t('ar')}`} placeholder={`${t('title')} · ${t('ar')}`}
            />
            <input
              value={courseTitleDe}
              onChange={(event) => setCourseTitleDe(event.target.value)}
              aria-label={`${t('title')} · ${t('de')}`} placeholder={`${t('title')} · ${t('de')}`}
            />
            <Button
              disabled={
                !courseProgramId ||
                !courseSlug.trim() ||
                !courseTitleEn.trim() ||
                !courseTitleAr.trim() ||
                !courseTitleDe.trim() ||
                createCourse.isPending
              }
              onClick={() => createCourse.mutate()}
            >
              {t('createDraft')}
            </Button>
          </div>
          {courses.isLoading ? (
            <LoadingState label={messages.loading} />
          ) : courses.isError ? (
            <ErrorState messages={messages} onRetry={() => void courses.refetch()} />
          ) : (courses.data?.length ?? 0) === 0 ? (
            <EmptyState title={messages.academyNoCourses} description="" />
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('title')}</th>
                    <th>{t('program')}</th>
                    <th>{messages.status}</th>
                    <th>{messages.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.data?.map((course) => (
                    <tr key={course.id}>
                      <td>{course.translations.find(item => item.locale === locale)?.title || course.slug}</td>
                      <td>{programTitle(course.programId)}</td>
                      <td>{t(course.status)}</td>
                      <td><Button variant="secondary" onClick={() => setEditingCourseId(course.id)}>{messages.viewDetails}</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
