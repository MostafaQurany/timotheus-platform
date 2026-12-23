import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useAcademyCopy } from '../academy-copy'
import { academyApi, type AcademyCourse, type AcademyLesson, type AcademyTranslation } from '../api/academy.api'

const locales = ['en', 'ar', 'de'] as const

function translationsFor(values: AcademyTranslation[]): AcademyTranslation[] {
  return locales.map(locale => values.find(value => value.locale === locale) ?? { locale, title: '' })
}

function TranslationFields({ values, onChange, lesson = false }: { values: AcademyTranslation[]; onChange: (values: AcademyTranslation[]) => void; lesson?: boolean }) {
  const { t } = useAcademyCopy()
  return <div className="page-stack">
    {translationsFor(values).map(translation => {
      const update = (key: keyof AcademyTranslation, value: string) => {
        onChange(translationsFor(values).map(item => item.locale === translation.locale ? { ...item, [key]: value } : item))
      }
      return <fieldset key={translation.locale} className="card" dir={translation.locale === 'ar' ? 'rtl' : 'ltr'}>
        <legend>{t(translation.locale)}</legend>
        <label className="form-field">{t('title')}<input required value={translation.title} onChange={event => update('title', event.target.value)} /></label>
        {!lesson && <label className="form-field">{t('shortDescription')}<input value={translation.shortDescription ?? ''} onChange={event => update('shortDescription', event.target.value)} /></label>}
        <label className="form-field">{t('description')}<textarea rows={3} value={translation.description ?? ''} onChange={event => update('description', event.target.value)} /></label>
        {lesson && <label className="form-field">{t('lessonText')}<textarea rows={6} value={translation.supportingText ?? ''} onChange={event => update('supportingText', event.target.value)} /></label>}
      </fieldset>
    })}
  </div>
}

function LessonEditor({ courseId, existing, onClose }: { courseId: string; existing?: AcademyLesson; onClose: () => void }) {
  const { t, messages } = useAcademyCopy()
  const client = useQueryClient()
  const [lesson, setLesson] = useState<Omit<AcademyLesson, 'courseId'>>(existing ? { id: existing.id, slug: existing.slug, status: existing.status, displayOrder: existing.displayOrder, translations: translationsFor(existing.translations), videoUrl: existing.videoUrl, attachments: existing.attachments } : { id: '', slug: '', status: 'draft', displayOrder: 0, translations: translationsFor([]), videoUrl: null, attachments: [] })
  const save = useMutation({ mutationFn: () => academyApi.saveLesson(courseId, { ...lesson, videoUrl: lesson.videoUrl || null, attachments: lesson.attachments.map(value => value.trim()).filter(Boolean) }), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'lessons', courseId] }); onClose() }, onError: () => toast.error(t('failed')) })
  return <form className="page-stack" onSubmit={event => { event.preventDefault(); save.mutate() }}>
    <div className="filter-bar">
      <label className="form-field">{t('slug')}<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={lesson.slug} onChange={event => setLesson({ ...lesson, slug: event.target.value })} /></label>
      <label className="form-field">{t('order')}<input type="number" min={0} value={lesson.displayOrder} onChange={event => setLesson({ ...lesson, displayOrder: Number(event.target.value) })} /></label>
      <label className="form-field">{messages.status}<select value={lesson.status} onChange={event => setLesson({ ...lesson, status: event.target.value as AcademyLesson['status'] })}><option value="draft">{t('draft')}</option><option value="published">{t('published')}</option><option value="archived">{t('archived')}</option></select></label>
    </div>
    <TranslationFields lesson values={lesson.translations} onChange={translations => setLesson({ ...lesson, translations })} />
    <label className="form-field">{t('videoUrl')}<input type="url" value={lesson.videoUrl ?? ''} onChange={event => setLesson({ ...lesson, videoUrl: event.target.value })} /></label>
    <label className="form-field">{t('attachments')}<textarea rows={3} value={lesson.attachments.join('\n')} onChange={event => setLesson({ ...lesson, attachments: event.target.value.split('\n') })} /></label>
    <div className="filter-bar"><Button type="submit" disabled={save.isPending}>{t('saveLesson')}</Button><Button type="button" variant="secondary" onClick={onClose}>{t('cancel')}</Button></div>
  </form>
}

export function CourseEditor({ course, onClose }: { course: AcademyCourse; onClose: () => void }) {
  const { t, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [draft, setDraft] = useState<AcademyCourse>({ ...course, translations: translationsFor(course.translations) })
  const [lessonId, setLessonId] = useState<string | null>(null)
  const lessons = useQuery({ queryKey: ['academy', 'lessons', course.id], queryFn: () => academyApi.listLessons(course.id) })
  const save = useMutation({ mutationFn: () => academyApi.updateCourse(draft), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'courses'] }) }, onError: () => toast.error(t('failed')) })
  return <div className="page-stack">
    <Card><div className="filter-bar"><h3>{course.slug}</h3><Button variant="secondary" onClick={onClose}>{t('backCourses')}</Button></div>
      <form className="page-stack" onSubmit={event => { event.preventDefault(); save.mutate() }}>
        <div className="filter-bar">
          <label className="form-field">{t('slug')}<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.slug} onChange={event => setDraft({ ...draft, slug: event.target.value })} /></label>
          <label className="form-field">{t('instructor')}<input value={draft.instructorName ?? ''} onChange={event => setDraft({ ...draft, instructorName: event.target.value })} /></label>
          <label className="form-field">{t('order')}<input type="number" min={0} value={draft.displayOrder} onChange={event => setDraft({ ...draft, displayOrder: Number(event.target.value) })} /></label>
          <label className="form-field">{messages.status}<select value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value as AcademyCourse['status'] })}><option value="draft">{t('draft')}</option><option value="published">{t('published')}</option><option value="archived">{t('archived')}</option></select></label>
        </div>
        <TranslationFields values={draft.translations} onChange={translations => setDraft({ ...draft, translations })} />
        <Button type="submit" disabled={save.isPending}>{t('saveCourse')}</Button>
      </form>
    </Card>
    <Card>
      <div className="filter-bar"><h3>{t('lessons')}</h3><Button onClick={() => setLessonId('new')}>{t('addLesson')}</Button></div>
      {lessons.isLoading && <p>{messages.loading}</p>}
      {lessons.isError && <p role="alert">{messages.loadingFailed}</p>}
      {lessons.data?.map(lesson => <div className="filter-bar" key={lesson.id}><span>{(lesson.translations.find(item => item.locale === locale)?.title || lesson.translations[0]?.title) ?? lesson.slug} · {t(lesson.status)}</span><Button variant="secondary" onClick={() => setLessonId(lesson.id)}>{t('edit')}</Button></div>)}
      {lessons.data?.length === 0 && lessonId === null && <p>{t('noLessons')}</p>}
      {lessonId !== null && <LessonEditor key={lessonId} courseId={course.id} existing={lessons.data?.find(lesson => lesson.id === lessonId)} onClose={() => setLessonId(null)} />}
    </Card>
  </div>
}
