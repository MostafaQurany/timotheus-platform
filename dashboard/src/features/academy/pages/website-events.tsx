import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { eventMessages } from '../../../i18n/messages'
import { useLocale } from '../../../i18n/use-locale'
import { apiClient } from '../../../lib/axios'
import { toLocalDateTime } from '../../events/local-date-time'
import { FormModal, LocalizedFields } from '../../events/pages/event-form-parts'
import type { EventLocalizedContent as Localized } from '../../events/types'
import { useAcademyCopy } from '../academy-copy'
import { partPath, textIn } from '../website-parts'
import { MediaField } from './website-fields'

type Texts = { title: Localized; description: Localized; location: Localized; dateText: Localized }
type WebsiteEvent = Texts & { id: string; status: 'draft' | 'published'; startAt: string | null; endAt: string | null; image: string | null; videoUrl: string | null; link: string | null }
type Form = Texts & { startAt: string; endAt: string; image: string; videoUrl: string; link: string }

const base = '/admin/academy/website/events'
const key = ['website-events']
const copy = {
  intro: ['These events belong to the website only. The app has its own events page.', 'الأحداث دي بتاعة الموقع بس. التطبيق ليه صفحة أحداث لوحده.', 'Diese Veranstaltungen gehören nur zur Website. Die App hat eine eigene Seite.'],
  pageTexts: ['Page texts and visibility', 'نصوص الصفحة وإظهارها', 'Seitentexte und Sichtbarkeit'],
  picture: ['Event picture', 'صورة الحدث', 'Bild der Veranstaltung'],
  video: ['Event video (optional)', 'فيديو الحدث (اختياري)', 'Video der Veranstaltung (optional)'],
  dateText: ['Text shown instead of the date (optional)', 'نص بيظهر بدل التاريخ (اختياري)', 'Text statt des Datums (optional)'],
  uploaded: ['Uploaded. Save the event to use it.', 'اترفع. احفظ الحدث عشان يتسجل.', 'Hochgeladen. Speichern Sie die Veranstaltung.'],
  saved: ['Event saved', 'الحدث اتحفظ', 'Veranstaltung gespeichert'],
  deleted: ['Event deleted', 'الحدث اتمسح', 'Veranstaltung gelöscht'],
  save: ['Save changes', 'حفظ التعديلات', 'Änderungen speichern'],
} as const

const empty = (): Localized => ({ en: '', ar: '', de: '' })
const toForm = (event?: WebsiteEvent): Form => ({
  title: { ...empty(), ...event?.title }, description: { ...empty(), ...event?.description }, location: { ...empty(), ...event?.location }, dateText: { ...empty(), ...event?.dateText },
  startAt: toLocalDateTime(event?.startAt ?? ''), endAt: toLocalDateTime(event?.endAt ?? ''), image: event?.image ?? '', videoUrl: event?.videoUrl ?? '', link: event?.link ?? '',
})

export function WebsiteEventsPage() {
  const { locale, messages } = useLocale()
  const { t } = useAcademyCopy()
  const labels = eventMessages[locale]
  const text = (name: keyof typeof copy) => textIn(copy[name], locale)
  const client = useQueryClient()
  const [editor, setEditor] = useState<{ event: WebsiteEvent | null; form: Form } | null>(null)
  const events = useQuery({ queryKey: key, queryFn: async () => (await apiClient.get<{ data: WebsiteEvent[] }>(base)).data.data })
  const done = (message: string) => { toast.success(message); void client.invalidateQueries({ queryKey: key }) }
  const failed = (error: unknown) => toast.error(t('failed'), { description: getApiErrorDetail(error) })

  const save = useMutation({
    mutationFn: async (publish: boolean) => {
      if (!editor) return
      const { form, event } = editor
      const input = { ...form, startAt: form.startAt ? new Date(form.startAt).toISOString() : null, endAt: form.endAt ? new Date(form.endAt).toISOString() : null, image: form.image.trim() || null, videoUrl: form.videoUrl.trim() || null, link: form.link.trim() || null }
      const { data } = event ? await apiClient.put<{ data: WebsiteEvent }>(`${base}/${event.id}`, input) : await apiClient.post<{ data: WebsiteEvent }>(base, input)
      // Keeps a new event from being added twice when only publishing is refused.
      if (!event) setEditor(current => current && { ...current, event: data.data })
      if (publish) await apiClient.post(`${base}/${data.data.id}/publish`)
    },
    onSuccess: () => { setEditor(null); done(text('saved')) },
    onError: error => { failed(error); void client.invalidateQueries({ queryKey: key }) },
  })
  const setStatus = useMutation({ mutationFn: ({ id, action }: { id: string; action: 'publish' | 'unpublish' }) => apiClient.post(`${base}/${id}/${action}`), onSuccess: () => done(text('saved')), onError: failed })
  const remove = useMutation({ mutationFn: (id: string) => apiClient.delete(`${base}/${id}`), onSuccess: () => done(text('deleted')), onError: failed })

  const change = (values: Partial<Form>) => setEditor(current => current && { ...current, form: { ...current.form, ...values } })
  const localized = (field: keyof Texts, label: string, multiline = false) => editor && <LocalizedFields label={label} multiline={multiline} value={editor.form[field]} onChange={(language, value) => setEditor(current => current && { ...current, form: { ...current.form, [field]: { ...current.form[field], [language]: value } } })} />
  const title = (event: WebsiteEvent) => event.title[locale] || event.title.en || event.title.ar || event.title.de || '—'
  const when = (event: WebsiteEvent) => event.dateText[locale] || (event.startAt ? new Date(event.startAt).toLocaleString(locale) : '—')

  return <div className="page-stack">
    <p className="page-intro">{text('intro')}</p>
    <div className="filter-bar">
      <Button type="button" onClick={() => setEditor({ event: null, form: toForm() })}><Plus aria-hidden="true" size={16} />{labels.addEvent}</Button>
      <Link className="button button--secondary" to={partPath('events')}>{text('pageTexts')}</Link>
    </div>
    {events.isLoading && <LoadingState label={messages.loading} />}
    {events.isError && <ErrorState messages={messages} error={events.error} onRetry={() => void events.refetch()} />}
    {events.data?.length === 0 && <EmptyState title={labels.noEvents} description="" />}
    {Boolean(events.data?.length) && <Card><div className="events-table-scroll"><table className="events-table">
      <thead><tr><th>{labels.cover}</th><th>{labels.title}</th><th>{labels.startAt}</th><th>{labels.status}</th><th>{labels.actions}</th></tr></thead>
      <tbody>{events.data?.map(event => <tr key={event.id}>
        <td>{event.image ? <img className="event-cover-thumb" src={event.image} alt="" /> : <CalendarDays aria-hidden="true" size={22} />}</td>
        <td className="events-title-cell">{title(event)}</td>
        <td>{when(event)}</td>
        <td><span className={`event-status event-status--${event.status}`}>{labels[event.status]}</span></td>
        <td><div className="events-row-actions">
          <button type="button" className="icon-button" title={labels.edit} aria-label={`${labels.edit}: ${title(event)}`} onClick={() => setEditor({ event, form: toForm(event) })}><Pencil size={16} /></button>
          {event.status === 'published'
            ? <button type="button" className="icon-button" title={labels.unpublish} aria-label={`${labels.unpublish}: ${title(event)}`} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: event.id, action: 'unpublish' })}><X size={16} /></button>
            : <button type="button" className="icon-button" title={labels.publish} aria-label={`${labels.publish}: ${title(event)}`} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: event.id, action: 'publish' })}><Upload size={16} /></button>}
          <button type="button" className="icon-button events-delete-button" title={labels.delete} aria-label={`${labels.delete}: ${title(event)}`} disabled={remove.isPending} onClick={() => { if (window.confirm(labels.deleteConfirm)) remove.mutate(event.id) }}><Trash2 size={16} /></button>
        </div></td>
      </tr>)}</tbody>
    </table></div></Card>}
    {editor && <FormModal title={editor.event ? labels.edit : labels.addEvent} closeDisabled={save.isPending} onClose={() => setEditor(null)}>
      <form className="events-form" onSubmit={event => { event.preventDefault(); save.mutate(false) }}>
        {localized('title', labels.titleLabel)}
        {localized('description', labels.fullDescription, true)}
        {localized('location', labels.location)}
        <div className="events-field-grid">
          <label className="events-field"><span>{labels.startAt}</span><input type="datetime-local" value={editor.form.startAt} onChange={event => change({ startAt: event.target.value })} /></label>
          <label className="events-field"><span>{labels.endAt}</span><input type="datetime-local" value={editor.form.endAt} onChange={event => change({ endAt: event.target.value })} /></label>
        </div>
        {localized('dateText', text('dateText'))}
        <label className="events-field"><span>{labels.registrationUrl}</span><input dir="ltr" placeholder="https://…" value={editor.form.link} onChange={event => change({ link: event.target.value })} /></label>
        <MediaField name={text('picture')} video={false} value={editor.form.image} ready={text('uploaded')} onChange={image => change({ image })} />
        <MediaField name={text('video')} video value={editor.form.videoUrl} ready={text('uploaded')} onChange={videoUrl => change({ videoUrl })} />
        <div className="events-form-actions">
          <Button type="submit" variant="secondary" disabled={save.isPending}>{editor.event?.status === 'published' ? text('save') : labels.saveDraft}</Button>
          {editor.event?.status !== 'published' && <Button type="button" disabled={save.isPending} onClick={() => save.mutate(true)}>{labels.saveAndPublish}</Button>}
        </div>
      </form>
    </FormModal>}
  </div>
}
