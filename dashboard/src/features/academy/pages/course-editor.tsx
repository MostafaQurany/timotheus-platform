import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { ArrowDown, ArrowUp, Eye, EyeOff, ImageOff, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { ConfirmDialog } from '../../../components/ui/confirm-dialog'
import { useAcademyCopy, type AcademyCopyKey } from '../academy-copy'
import { academyApi, type AcademyCourse, type AcademyLesson, type AcademyProgram, type AcademyTranslation } from '../api/academy.api'
import { contentLanguages, LanguageTabs, type ContentLanguage } from './language-tabs'

type LessonDraft = Omit<AcademyLesson, 'courseId'>
type Errors = Partial<Record<string, AcademyCopyKey>>

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const toSlug = (title: string) => title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 100).replace(/^-+|-+$/g, '')
const isLink = (value: string) => { try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false } }
const allLanguages = (values: AcademyTranslation[]) => contentLanguages.map((locale) => values.find((value) => value.locale === locale) ?? { locale, title: '' })
const isTaken = (error: unknown) => isAxiosError(error) && error.response?.status === 409

function checkSlugAndTitles(slug: string, translations: AcademyTranslation[]): Errors {
  const errors: Errors = {}
  for (const item of translations) if (!item.title.trim()) errors[item.locale] = 'requiredField'
  if (!slug) errors.slug = 'requiredField'
  else if (!slugPattern.test(slug)) errors.slug = 'slugInvalid'
  return errors
}

function FieldError({ error }: { error?: AcademyCopyKey }) {
  const { t } = useAcademyCopy()
  return error ? <small className="field-error" role="alert">{t(error)}</small> : null
}

function TranslationFields({ values, language, onLanguage, onChange, errors, lesson = false }: {
  values: AcademyTranslation[]; language: ContentLanguage; onLanguage: (value: ContentLanguage) => void
  onChange: (values: AcademyTranslation[]) => void; errors: Errors; lesson?: boolean
}) {
  const { t } = useAcademyCopy()
  const current = values.find((item) => item.locale === language)!
  const update = (key: keyof AcademyTranslation) => (event: { target: { value: string } }) =>
    onChange(values.map((item) => item.locale === language ? { ...item, [key]: event.target.value } : item))
  // Empty lines stay while typing and are dropped when the course is saved.
  const updateLines = (key: 'outcomes' | 'steps') => (event: { target: { value: string } }) =>
    onChange(values.map((item) => item.locale === language ? { ...item, [key]: event.target.value.split('\n') } : item))
  return <div className="course-texts">
    <LanguageTabs value={language} onChange={onLanguage} missing={(value) => !values.find((item) => item.locale === value)?.title.trim()} />
    <label className="form-field"><span>{t('title')} · {t(language)} *</span><input dir="auto" maxLength={200} aria-invalid={Boolean(errors[language])} value={current.title} onChange={update('title')} /><FieldError error={errors[language]} /></label>
    {!lesson && <label className="form-field"><span>{t('shortDescription')}</span><input dir="auto" maxLength={500} value={current.shortDescription ?? ''} onChange={update('shortDescription')} /></label>}
    <label className="form-field"><span>{t('description')}</span><textarea dir="auto" rows={4} maxLength={8000} value={current.description ?? ''} onChange={update('description')} /></label>
    {!lesson && <>
      <div className="academy-review-fields">
        <label className="form-field"><span>{t('courseDuration')}</span><input dir="auto" maxLength={200} value={current.duration ?? ''} onChange={update('duration')} /></label>
        <label className="form-field"><span>{t('courseSchedule')}</span><input dir="auto" maxLength={200} value={current.schedule ?? ''} onChange={update('schedule')} /></label>
        <label className="form-field"><span>{t('courseFormat')}</span><input dir="auto" maxLength={200} value={current.format ?? ''} onChange={update('format')} /><small className="field-hint">{t('courseFormatHint')}</small></label>
      </div>
      <label className="form-field"><span>{t('courseOutcomes')}</span><textarea dir="auto" rows={4} value={(current.outcomes ?? []).join('\n')} onChange={updateLines('outcomes')} /><small className="field-hint">{t('onePerLine')}</small></label>
      <label className="form-field"><span>{t('courseSteps')}</span><textarea dir="auto" rows={4} value={(current.steps ?? []).join('\n')} onChange={updateLines('steps')} /><small className="field-hint">{t('onePerLine')}</small></label>
    </>}
    {lesson && <label className="form-field"><span>{t('lessonText')}</span><textarea dir="auto" rows={10} maxLength={20000} value={current.supportingText ?? ''} onChange={update('supportingText')} /></label>}
  </div>
}

/** The points and steps keep empty lines while being typed; saving drops them. */
function withoutEmptyLines(course: AcademyCourse): AcademyCourse {
  const clean = (lines?: string[]) => lines?.map((line) => line.trim()).filter(Boolean)
  return { ...course, translations: course.translations.map((item) => ({ ...item, outcomes: clean(item.outcomes), steps: clean(item.steps) })) }
}

function StatusField({ value, onChange }: { value: AcademyCourse['status']; onChange: (value: AcademyCourse['status']) => void }) {
  const { t, messages } = useAcademyCopy()
  return <label className="form-field"><span>{messages.status}</span><select value={value} onChange={(event) => onChange(event.target.value as AcademyCourse['status'])}>
    {(['draft', 'published', 'archived'] as const).map((status) => <option key={status} value={status}>{t(status)}</option>)}
  </select></label>
}

function useLeaveWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
}

function LessonEditor({ courseId, existing, nextOrder, onClose }: { courseId: string; existing?: AcademyLesson; nextOrder: number; onClose: () => void }) {
  const { t, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [initial] = useState<LessonDraft>(() => ({
    id: existing?.id ?? '', slug: existing?.slug ?? '', status: existing?.status ?? 'draft', displayOrder: existing?.displayOrder ?? nextOrder,
    translations: allLanguages(existing?.translations ?? []), videoUrl: existing?.videoUrl ?? '', attachments: existing?.attachments ?? [],
  }))
  const [draft, setDraft] = useState(initial)
  const [language, setLanguage] = useState<ContentLanguage>(locale)
  const [errors, setErrors] = useState<Errors>({})
  // A new item gets its address from the English title until it is typed by hand.
  const [typed, setTyped] = useState(false)
  const dirty = draft !== initial
  useLeaveWarning(dirty)
  const save = useMutation({
    mutationFn: () => academyApi.saveLesson(courseId, { ...draft, videoUrl: draft.videoUrl?.trim() || null, attachments: draft.attachments.map((link) => link.trim()).filter(Boolean) }),
    onSuccess: async () => {
      await Promise.all([client.invalidateQueries({ queryKey: ['academy', 'lessons', courseId] }), client.invalidateQueries({ queryKey: ['academy', 'courses'] })])
      toast.success(t('saved')); onClose()
    },
    onError: (error) => { if (isTaken(error)) setErrors({ slug: 'slugTaken' }); toast.error(t('failed'), { description: getApiErrorDetail(error) }) },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = checkSlugAndTitles(draft.slug, draft.translations)
    if (draft.videoUrl?.trim() && !isLink(draft.videoUrl.trim())) found.videoUrl = 'linkInvalid'
    draft.attachments.forEach((link, index) => { if (link.trim() && !isLink(link.trim())) found[`link${index}`] = 'linkInvalid' })
    setErrors(found)
    if (!Object.keys(found).length) return save.mutate()
    const first = contentLanguages.find((value) => found[value])
    if (first && !found[language]) setLanguage(first)
    toast.error(t('checkFields'))
  }
  const setLink = (index: number, value: string) => setDraft({ ...draft, attachments: draft.attachments.map((link, position) => position === index ? value : link) })
  return <form className="lesson-form" noValidate onSubmit={submit}>
    <h4>{t(existing ? 'edit' : 'newLesson')}</h4>
    <TranslationFields lesson values={draft.translations} language={language} onLanguage={setLanguage} errors={errors} onChange={(translations) => setDraft({ ...draft, translations, slug: existing || typed ? draft.slug : toSlug(translations.find((item) => item.locale === 'en')!.title) })} />
    <label className="form-field"><span>{t('videoUrl')}</span><input type="url" dir="ltr" placeholder="https://" aria-invalid={Boolean(errors.videoUrl)} value={draft.videoUrl ?? ''} onChange={(event) => setDraft({ ...draft, videoUrl: event.target.value })} /><FieldError error={errors.videoUrl} /></label>
    <div className="lesson-links" role="group" aria-label={t('links')}><span>{t('links')}</span>
      {draft.attachments.map((link, index) => <div key={index}>
        <input type="url" dir="ltr" placeholder="https://" aria-label={`${t('links')} ${index + 1}`} aria-invalid={Boolean(errors[`link${index}`])} value={link} onChange={(event) => setLink(index, event.target.value)} />
        <button type="button" className="icon-button events-delete-button" aria-label={`${t('removeLink')} ${index + 1}`} onClick={() => setDraft({ ...draft, attachments: draft.attachments.filter((_, position) => position !== index) })}><Trash2 aria-hidden="true" size={15} /></button>
        <FieldError error={errors[`link${index}`]} />
      </div>)}
      {draft.attachments.length < 20 && <Button type="button" variant="secondary" onClick={() => setDraft({ ...draft, attachments: [...draft.attachments, ''] })}><Plus aria-hidden="true" size={15} />{t('addLink')}</Button>}
    </div>
    <div className="academy-review-fields">
      <StatusField value={draft.status} onChange={(status) => setDraft({ ...draft, status })} />
      <label className="form-field"><span>{t('slug')} *</span><input dir="ltr" maxLength={120} aria-invalid={Boolean(errors.slug)} value={draft.slug} onChange={(event) => { setTyped(true); setDraft({ ...draft, slug: event.target.value }) }} /><FieldError error={errors.slug} /></label>
    </div>
    <div className="filter-bar"><Button type="submit" disabled={save.isPending}>{t('saveLesson')}</Button><Button type="button" variant="secondary" onClick={() => { if (!dirty || window.confirm(t('leaveConfirm'))) onClose() }}>{t('cancel')}</Button></div>
  </form>
}

function LessonsCard({ courseId }: { courseId: string }) {
  const { t, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [openId, setOpenId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<AcademyLesson | null>(null)
  const lessons = useQuery({ queryKey: ['academy', 'lessons', courseId], queryFn: () => academyApi.listLessons(courseId) })
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ['academy', 'lessons', courseId] }), client.invalidateQueries({ queryKey: ['academy', 'courses'] })])
  const change = useMutation({ mutationFn: (action: () => Promise<void>) => action(), onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }), onSettled: refresh })
  const items = lessons.data ?? []
  const titleOf = (lesson: AcademyLesson) => lesson.translations.find((item) => item.locale === locale)?.title || lesson.translations.find((item) => item.title)?.title || lesson.slug
  const move = (index: number, step: number) => {
    const ids = items.map((lesson) => lesson.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    change.mutate(() => academyApi.reorderLessons(courseId, ids))
  }
  const nextOrder = Math.max(-1, ...items.map((lesson) => lesson.displayOrder)) + 1
  return <Card>
    <div className="course-section-head"><h3>{t('lessons')} {items.length > 0 && <small>({items.length})</small>}</h3>{openId === null && lessons.isSuccess && <Button type="button" onClick={() => setOpenId('')}><Plus aria-hidden="true" size={16} />{t('addLesson')}</Button>}</div>
    {lessons.isLoading ? <LoadingState label={messages.loading} /> : lessons.isError ? <ErrorState messages={messages} error={lessons.error} onRetry={() => void lessons.refetch()} /> : <>
      {items.length === 0 && openId === null && <EmptyState title={t('noLessons')} />}
      <ol className="lesson-list">{items.map((lesson, index) => <li key={lesson.id}>
        {openId === lesson.id ? <LessonEditor courseId={courseId} existing={lesson} nextOrder={nextOrder} onClose={() => setOpenId(null)} /> : <>
          <span className="lesson-number">{index + 1}</span>
          <span className="lesson-title"><strong dir="auto">{titleOf(lesson)}</strong><small><span className={`status-badge status-badge--${lesson.status}`}>{t(lesson.status)}</span>{lesson.videoUrl && <span>{t('hasVideo')}</span>}{lesson.attachments.length > 0 && <span>{t('links')}: {lesson.attachments.length}</span>}</small></span>
          <div className="events-row-actions">
            <button type="button" className="icon-button" title={t('moveUp')} aria-label={`${t('moveUp')}: ${titleOf(lesson)}`} disabled={index === 0 || change.isPending} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" size={15} /></button>
            <button type="button" className="icon-button" title={t('moveDown')} aria-label={`${t('moveDown')}: ${titleOf(lesson)}`} disabled={index === items.length - 1 || change.isPending} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" size={15} /></button>
            <button type="button" className="icon-button" title={t(lesson.status === 'published' ? 'unpublish' : 'publish')} aria-label={`${t(lesson.status === 'published' ? 'unpublish' : 'publish')}: ${titleOf(lesson)}`} disabled={change.isPending} onClick={() => change.mutate(() => academyApi.setLessonStatus(lesson.id, lesson.status === 'published' ? 'draft' : 'published'))}>{lesson.status === 'published' ? <EyeOff aria-hidden="true" size={15} /> : <Eye aria-hidden="true" size={15} />}</button>
            <button type="button" className="icon-button" title={t('edit')} aria-label={`${t('edit')}: ${titleOf(lesson)}`} disabled={openId !== null} onClick={() => setOpenId(lesson.id)}><Pencil aria-hidden="true" size={15} /></button>
            <button type="button" className="icon-button events-delete-button" title={t('delete')} aria-label={`${t('delete')}: ${titleOf(lesson)}`} onClick={() => setDeleting(lesson)}><Trash2 aria-hidden="true" size={15} /></button>
          </div>
        </>}
      </li>)}</ol>
      {openId === '' && <LessonEditor courseId={courseId} nextOrder={nextOrder} onClose={() => setOpenId(null)} />}
    </>}
    {deleting && <ConfirmDialog title={titleOf(deleting)} message={t('deleteLessonConfirm')} confirmLabel={t('delete')} cancelLabel={t('cancel')} danger busy={change.isPending} onCancel={() => setDeleting(null)}
      onConfirm={() => change.mutate(() => academyApi.deleteLesson(deleting.id), { onSuccess: () => toast.success(t('deleted')), onSettled: () => setDeleting(null) })} />}
  </Card>
}

/** Creates a course when none is given, then stays open for its lessons. */
export function CourseEditor({ course, programs, onCreated, onClose }: { course?: AcademyCourse; programs: AcademyProgram[]; onCreated: (id: string) => void; onClose: () => void }) {
  const { t, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [saved, setSaved] = useState<AcademyCourse>(() => ({
    id: course?.id ?? '', programId: course?.programId ?? (programs.length === 1 ? programs[0].id : ''), trackId: course?.trackId ?? null, slug: course?.slug ?? '',
    instructorName: course?.instructorName ?? '', coverImage: course?.coverImage ?? null, displayOrder: course?.displayOrder ?? 0, status: course?.status ?? 'draft',
    translations: allLanguages(course?.translations ?? []),
  }))
  const [draft, setDraft] = useState(saved)
  const [language, setLanguage] = useState<ContentLanguage>(locale)
  const [errors, setErrors] = useState<Errors>({})
  // A new item gets its address from the English title until it is typed by hand.
  const [typed, setTyped] = useState(false)
  const dirty = draft !== saved
  useLeaveWarning(dirty)
  const fileInput = useRef<HTMLInputElement>(null)
  const tracks = useQuery({ queryKey: ['academy', 'tracks'], queryFn: academyApi.listTracks })
  const programTracks = tracks.data?.filter((track) => track.programId === draft.programId) ?? []
  const promoInput = useRef<HTMLInputElement>(null)
  const uploadPromo = useMutation({ mutationFn: academyApi.uploadCover, onSuccess: (promoVideoUrl) => setDraft((current) => ({ ...current, promoVideoUrl })), onError: (error) => toast.error(t('videoFailed'), { description: getApiErrorDetail(error) }) })
  const upload = useMutation({ mutationFn: academyApi.uploadCover, onSuccess: (coverImage) => setDraft((current) => ({ ...current, coverImage })), onError: (error) => toast.error(t('imageFailed'), { description: getApiErrorDetail(error) }) })
  const save = useMutation({
    mutationFn: async (draftValue: AcademyCourse) => {
      const value = withoutEmptyLines(draftValue)
      const { id, ...input } = value
      if (!id) return academyApi.createCourse(input)
      await academyApi.updateCourse(value)
      return id
    },
    onSuccess: async (id, value) => {
      setSaved(value); setDraft((current) => current === value ? value : current)
      await client.invalidateQueries({ queryKey: ['academy', 'courses'] })
      toast.success(t(value.id ? 'saved' : 'courseCreated'))
      if (!value.id) onCreated(id)
    },
    onError: (error) => { if (isTaken(error)) setErrors({ slug: 'slugTaken' }); toast.error(t('failed'), { description: getApiErrorDetail(error) }) },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = checkSlugAndTitles(draft.slug, draft.translations)
    if (!draft.programId) found.programId = 'requiredField'
    setErrors(found)
    if (!Object.keys(found).length) return save.mutate(draft)
    const first = contentLanguages.find((value) => found[value])
    if (first && !found[language]) setLanguage(first)
    toast.error(t('checkFields'))
  }
  const heading = course?.translations.find((item) => item.locale === locale)?.title || course?.slug || t('newCourse')
  return <div className="page-stack">
    <div className="course-section-head"><div><h3 dir="auto">{heading}</h3>{course && <span className={`status-badge status-badge--${course.status}`}>{t(course.status)}</span>}</div>
      <Button type="button" variant="secondary" onClick={() => { if (!dirty || window.confirm(t('leaveConfirm'))) onClose() }}>{t('backCourses')}</Button></div>
    <Card><form className="page-stack" noValidate onSubmit={submit}>
      <h3 className="card-title">{t('editCourse')}</h3>
      <p className="field-hint">{t('requiredHint')}</p>
      <div className="site-media">
        <div className="site-media-frame">{draft.coverImage ? <img src={draft.coverImage} alt={t('cover')} /> : <ImageOff aria-hidden="true" size={26} />}</div>
        <div className="site-media-side"><strong>{t('cover')}</strong><small className="field-hint">{t('coverHint')}</small>
          <div className="filter-bar">
            <Button type="button" variant="secondary" disabled={upload.isPending} onClick={() => fileInput.current?.click()}><Upload aria-hidden="true" size={16} />{t(upload.isPending ? 'uploading' : 'changeImage')}</Button>
            <input ref={fileInput} hidden type="file" aria-label={t('cover')} accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) upload.mutate(file) }} />
            {draft.coverImage && <Button type="button" variant="secondary" onClick={() => setDraft({ ...draft, coverImage: null })}>{t('removeCover')}</Button>}
          </div></div>
      </div>
      <div className="site-media">
        <div className="site-media-frame">{draft.promoVideoUrl && /\.(mp4|mov|webm)(\?|$)/i.test(draft.promoVideoUrl) ? <video src={draft.promoVideoUrl} controls preload="metadata" /> : <ImageOff aria-hidden="true" size={26} />}</div>
        <div className="site-media-side"><strong>{t('promoVideo')}</strong><small className="field-hint">{t('promoHint')}</small>
          <div className="filter-bar">
            <Button type="button" variant="secondary" disabled={uploadPromo.isPending} onClick={() => promoInput.current?.click()}><Upload aria-hidden="true" size={16} />{t(uploadPromo.isPending ? 'uploading' : 'changeVideo')}</Button>
            <input ref={promoInput} hidden type="file" aria-label={t('promoVideo')} accept="video/mp4,video/quicktime,video/webm" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) uploadPromo.mutate(file) }} />
            {draft.promoVideoUrl && <Button type="button" variant="secondary" onClick={() => setDraft({ ...draft, promoVideoUrl: null })}>{t('removeVideo')}</Button>}
          </div>
          <label className="form-field"><span>{t('promoLink')}</span><input type="url" dir="ltr" placeholder="https://" value={draft.promoVideoUrl ?? ''} onChange={(event) => setDraft({ ...draft, promoVideoUrl: event.target.value || null })} /></label>
        </div>
      </div>
      <TranslationFields values={draft.translations} language={language} onLanguage={setLanguage} errors={errors} onChange={(translations) => setDraft({ ...draft, translations, slug: course || typed ? draft.slug : toSlug(translations.find((item) => item.locale === 'en')!.title) })} />
      <div className="academy-review-fields">
        <label className="form-field"><span>{t('program')} *</span><select aria-invalid={Boolean(errors.programId)} value={draft.programId} onChange={(event) => setDraft({ ...draft, programId: event.target.value, trackId: null })}><option value="">{t('chooseProgram')}</option>{programs.map((program) => <option key={program.id} value={program.id}>{program.title[locale] || program.title.en}</option>)}</select><FieldError error={errors.programId} /></label>
        {(programTracks.length > 0 || draft.trackId) && <label className="form-field"><span>{t('track')}</span><select value={draft.trackId ?? ''} onChange={(event) => setDraft({ ...draft, trackId: event.target.value || null })}><option value="">{t('noTrack')}</option>{programTracks.map((track) => <option key={track.id} value={track.id}>{track.title[locale] || track.title.en || track.slug}</option>)}</select></label>}
        <label className="form-field"><span>{t('instructor')}</span><input dir="auto" maxLength={150} value={draft.instructorName ?? ''} onChange={(event) => setDraft({ ...draft, instructorName: event.target.value })} /></label>
        <label className="form-field"><span>{t('registrationLink')}</span><input type="url" dir="ltr" placeholder="https://" maxLength={2048} value={draft.registrationUrl ?? ''} onChange={(event) => setDraft({ ...draft, registrationUrl: event.target.value || null })} /><small className="field-hint">{t('registrationHint')}</small></label>
        <StatusField value={draft.status} onChange={(status) => setDraft({ ...draft, status })} />
        <label className="form-field"><span>{t('order')}</span><input type="number" min={0} step={1} value={draft.displayOrder} onChange={(event) => setDraft({ ...draft, displayOrder: Math.max(0, Math.trunc(Number(event.target.value) || 0)) })} /><small className="field-hint">{t('orderHint')}</small></label>
        <label className="form-field"><span>{t('slug')} *</span><input dir="ltr" maxLength={120} aria-invalid={Boolean(errors.slug)} value={draft.slug} onChange={(event) => { setTyped(true); setDraft({ ...draft, slug: event.target.value }) }} /><FieldError error={errors.slug} /></label>
      </div>
      <div className="filter-bar"><Button type="submit" disabled={save.isPending || upload.isPending || uploadPromo.isPending}>{t(course ? 'saveCourse' : 'createCourse')}</Button>{course && dirty && <span className="field-hint">{t('unsaved')}</span>}</div>
    </form></Card>
    {course ? <LessonsCard courseId={course.id} /> : <p className="field-hint">{t('lessonsAfterSave')}</p>}
  </div>
}
