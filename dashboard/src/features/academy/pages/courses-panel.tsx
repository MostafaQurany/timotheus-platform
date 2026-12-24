import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff, ImageOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { ConfirmDialog } from '../../../components/ui/confirm-dialog'
import { useAcademyCopy } from '../academy-copy'
import { academyApi, type AcademyCourseRow } from '../api/academy.api'
import { CourseEditor } from './course-editor'
import { contentLanguages } from './language-tabs'

const pageSize = 10

export function CoursesPanel() {
  const { t, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [editing, setEditing] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [programId, setProgramId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [asking, setAsking] = useState<{ action: 'publish' | 'unpublish' | 'delete'; course: AcademyCourseRow } | null>(null)
  const courses = useQuery({ queryKey: ['academy', 'courses'], queryFn: academyApi.listCourses })
  const programs = useQuery({ queryKey: ['academy', 'programs'], queryFn: academyApi.listPrograms })

  const act = useMutation({
    mutationFn: async ({ action, course }: NonNullable<typeof asking>) => {
      if (action === 'delete') await academyApi.deleteCourse(course.id)
      else await academyApi.setCourseStatus(course.id, action === 'publish' ? 'published' : 'draft')
    },
    onSuccess: (_data, { action }) => { toast.success(t(action === 'delete' ? 'deleted' : 'saved')); setAsking(null) },
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
    onSettled: () => client.invalidateQueries({ queryKey: ['academy', 'courses'] }),
  })

  if (courses.isLoading || programs.isLoading) return <Card><LoadingState label={messages.loading} /></Card>
  if (courses.isError || programs.isError || !courses.data || !programs.data) {
    return <Card><ErrorState messages={messages} error={courses.error ?? programs.error} onRetry={() => { void courses.refetch(); void programs.refetch() }} /></Card>
  }

  if (editing !== null) {
    const course = courses.data.find((item) => item.id === editing)
    return <CourseEditor key={editing} course={course} programs={programs.data} onCreated={setEditing} onClose={() => setEditing(null)} />
  }

  const titleOf = (course: AcademyCourseRow) =>
    course.translations.find((item) => item.locale === locale)?.title || course.translations.find((item) => item.title)?.title || course.slug
  const programOf = (id: string) => {
    const program = programs.data.find((item) => item.id === id)
    return program?.title[locale] || program?.title.en || '—'
  }
  const day = (value: string | null) => value ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(value)) : '—'
  const wanted = search.trim().toLocaleLowerCase()
  const found = courses.data.filter((course) =>
    (!programId || course.programId === programId) && (!status || course.status === status) &&
    (!wanted || [course.slug, course.instructorName ?? '', ...course.translations.map((item) => item.title)].some((text) => text.toLocaleLowerCase().includes(wanted))))
  const pages = Math.max(1, Math.ceil(found.length / pageSize))
  const shownPage = Math.min(page, pages)
  const count = (value: string) => courses.data.filter((course) => course.status === value).length
  const filter = (set: (value: string) => void) => (event: { target: { value: string } }) => { set(event.target.value); setPage(1) }

  return (
    <div className="page-stack">
      <div className="course-totals">
        {[['', 'totalCourses', courses.data.length], ['published', 'published', count('published')], ['draft', 'draft', count('draft')], ['archived', 'archived', count('archived')]].map(([value, label, total]) => (
          <button key={label} type="button" aria-pressed={status === value} onClick={() => { setStatus(value as string); setPage(1) }}>
            <strong>{total}</strong>{t(label as 'draft')}
          </button>
        ))}
      </div>
      <Card>
        <div className="filter-bar course-toolbar">
          <label className="search-field"><Search aria-hidden="true" size={16} /><input type="search" aria-label={t('searchCourses')} placeholder={t('searchCourses')} value={search} onChange={filter(setSearch)} /></label>
          <select aria-label={t('program')} value={programId} onChange={filter(setProgramId)}>
            <option value="">{t('allPrograms')}</option>
            {programs.data.map((program) => <option key={program.id} value={program.id}>{programOf(program.id)}</option>)}
          </select>
          <Button type="button" onClick={() => setEditing('')}><Plus aria-hidden="true" size={16} />{t('newCourse')}</Button>
        </div>
        {courses.data.length === 0 ? <EmptyState title={messages.academyNoCourses} description={t('noCoursesHint')} />
          : found.length === 0 ? <EmptyState title={t('noMatch')} />
          : <div className="data-table-wrap"><table className="data-table course-table">
            <thead><tr><th>{t('title')}</th><th>{t('program')}</th><th>{t('lessons')}</th><th>{t('languages')}</th><th>{messages.status}</th><th>{t('createdAt')}</th><th>{t('updatedAt')}</th><th>{messages.actions}</th></tr></thead>
            <tbody>{found.slice((shownPage - 1) * pageSize, shownPage * pageSize).map((course) => {
              const title = titleOf(course)
              return <tr key={course.id}>
                <td><div className="course-name">
                  {course.coverImage ? <img src={course.coverImage} alt="" loading="lazy" /> : <span className="course-no-cover"><ImageOff aria-hidden="true" size={16} /></span>}
                  <span><button type="button" className="course-open" dir="auto" onClick={() => setEditing(course.id)}>{title}</button>{course.instructorName && <small dir="auto">{course.instructorName}</small>}</span>
                </div></td>
                <td>{programOf(course.programId)}</td>
                <td>{course.lessonCount}{course.lessonCount > 0 && <small className="course-sub">{course.publishedLessonCount} {t('publishedOf')}</small>}</td>
                <td>{contentLanguages.filter((language) => course.translations.some((item) => item.locale === language && item.title)).map((language) => language.toUpperCase()).join(' · ')}</td>
                <td><span className={`status-badge status-badge--${course.status}`}>{t(course.status)}</span></td>
                <td>{day(course.createdAt)}</td>
                <td>{day(course.updatedAt)}</td>
                <td><div className="events-row-actions">
                  <button type="button" className="icon-button" title={t('edit')} aria-label={`${t('edit')}: ${title}`} onClick={() => setEditing(course.id)}><Pencil aria-hidden="true" size={15} /></button>
                  {course.status === 'published'
                    ? <button type="button" className="icon-button" title={t('unpublish')} aria-label={`${t('unpublish')}: ${title}`} onClick={() => setAsking({ action: 'unpublish', course })}><EyeOff aria-hidden="true" size={15} /></button>
                    : <button type="button" className="icon-button" title={t('publish')} aria-label={`${t('publish')}: ${title}`} onClick={() => setAsking({ action: 'publish', course })}><Eye aria-hidden="true" size={15} /></button>}
                  <button type="button" className="icon-button events-delete-button" disabled={course.status === 'published'} title={course.status === 'published' ? t('deletePublishedHint') : t('delete')} aria-label={`${t('delete')}: ${title}`} onClick={() => setAsking({ action: 'delete', course })}><Trash2 aria-hidden="true" size={15} /></button>
                </div></td>
              </tr>
            })}</tbody>
          </table></div>}
        {pages > 1 && <div className="events-pagination"><span>{t('page')} {shownPage} / {pages}</span><div>
          <Button type="button" variant="secondary" disabled={shownPage === 1} onClick={() => setPage(shownPage - 1)}>{t('previous')}</Button>
          <Button type="button" variant="secondary" disabled={shownPage === pages} onClick={() => setPage(shownPage + 1)}>{t('next')}</Button>
        </div></div>}
      </Card>
      {asking && <ConfirmDialog
        title={titleOf(asking.course)}
        message={t(asking.action === 'delete' ? 'deleteCourseConfirm' : asking.action === 'unpublish' ? 'unpublishCourseConfirm' : asking.course.publishedLessonCount ? 'publishCourseConfirm' : 'publishEmptyConfirm')}
        confirmLabel={t(asking.action)} cancelLabel={t('cancel')} danger={asking.action === 'delete'} busy={act.isPending}
        onConfirm={() => act.mutate(asking)} onCancel={() => setAsking(null)} />}
    </div>
  )
}
