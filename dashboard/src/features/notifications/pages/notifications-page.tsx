import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { ConfirmDialog } from '../../../components/ui/confirm-dialog'
import { useAcademyCopy } from '../../academy/academy-copy'
import { contentLanguages, LanguageTabs, type ContentLanguage } from '../../academy/pages/language-tabs'
import { notificationsApi, type AppNotification, type NotificationInput } from '../api/notifications.api'

const copy = {
  hint: ['Messages that appear in the notifications list inside the app. They are not push alerts on the phone screen.', 'رسايل بتظهر في قايمة الإشعارات جوه الأبليكيشن. مش بتطلع كتنبيه على شاشة الموبايل.', 'Nachrichten in der Benachrichtigungsliste der App. Es sind keine Push-Meldungen auf dem Sperrbildschirm.'],
  create: ['New notification', 'إشعار جديد', 'Neue Benachrichtigung'],
  edit: ['Edit draft', 'تعديل المسودة', 'Entwurf bearbeiten'],
  body: ['Message', 'نص الرسالة', 'Nachricht'],
  category: ['Category', 'النوع', 'Kategorie'],
  general: ['General', 'عام', 'Allgemein'],
  academy: ['Academy', 'الأكاديمية', 'Akademie'],
  events: ['Events', 'الأحداث', 'Veranstaltungen'],
  required: ['The title and message are needed in all three languages.', 'العنوان والرسالة مطلوبين باللغات التلاتة.', 'Titel und Nachricht werden in allen drei Sprachen benötigt.'],
  send: ['Send', 'إرسال', 'Senden'],
  saveSend: ['Save and send', 'حفظ وإرسال', 'Speichern und senden'],
  sent: ['Sent', 'اتبعت', 'Gesendet'],
  date: ['Date', 'التاريخ', 'Datum'],
  readBy: ['Read by', 'قرأه', 'Gelesen von'],
  sendConfirm: ['Send this to everyone who uses the app? A sent notification cannot be edited.', 'يتبعت لكل مستخدمي الأبليكيشن؟ بعد الإرسال مش هينفع يتعدّل.', 'An alle Nutzer der App senden? Gesendete Benachrichtigungen können nicht bearbeitet werden.'],
  deleteDraft: ['Delete this draft?', 'تمسح المسودة دي؟', 'Diesen Entwurf löschen?'],
  deleteSent: ['Delete this notification? It will also disappear from the app.', 'تمسح الإشعار ده؟ هيختفي من الأبليكيشن كمان.', 'Diese Benachrichtigung löschen? Sie verschwindet auch aus der App.'],
  empty: ['No notifications yet', 'مفيش إشعارات لسه', 'Noch keine Benachrichtigungen'],
  sendFailed: ['The notification was not sent.', 'الإشعار ماتبعتش.', 'Die Benachrichtigung wurde nicht gesendet.'],
} as const

const empty: NotificationInput = { title: { en: '', ar: '', de: '' }, body: { en: '', ar: '', de: '' }, category: 'general' }

export function NotificationsPage() {
  const { t, messages, locale } = useAcademyCopy()
  const c = (key: keyof typeof copy) => copy[key][locale === 'ar' ? 1 : locale === 'de' ? 2 : 0]
  const client = useQueryClient()
  const [draft, setDraft] = useState<(NotificationInput & { id: string }) | null>(null)
  const [language, setLanguage] = useState<ContentLanguage>(locale)
  const [checked, setChecked] = useState(false)
  const [asking, setAsking] = useState<{ action: 'send' | 'delete'; item: { id: string; title: string; sent: boolean } } | null>(null)
  const list = useQuery({ queryKey: ['notifications'], queryFn: notificationsApi.list })
  const refresh = () => client.invalidateQueries({ queryKey: ['notifications'] })
  const save = useMutation({
    mutationFn: ({ input }: { input: NotificationInput & { id: string }; send: boolean }) => {
      const { id, ...body } = input
      return notificationsApi.save(id, body)
    },
    onSuccess: (id, { input, send }) => {
      void refresh()
      toast.success(t('saved'))
      setDraft(null)
      if (send) setAsking({ action: 'send', item: { id, title: input.title[locale], sent: false } })
    },
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
  })
  const act = useMutation({
    mutationFn: ({ action, item }: NonNullable<typeof asking>) => action === 'send' ? notificationsApi.send(item.id) : notificationsApi.remove(item.id),
    onSuccess: (_data, { action }) => toast.success(action === 'send' ? c('sent') : t('deleted')),
    onError: (error, { action }) => toast.error(action === 'send' ? c('sendFailed') : t('failed'), { description: getApiErrorDetail(error) }),
    onSettled: () => { setAsking(null); return refresh() },
  })
  const missing = (value: ContentLanguage) => !draft?.title[value].trim() || !draft.body[value].trim()
  const open = (item?: AppNotification) => {
    setChecked(false)
    setLanguage(locale)
    setDraft(item ? { id: item.id, title: item.title, body: item.body, category: item.category } : { id: '', ...empty })
  }
  const submit = (send: boolean) => {
    if (!draft) return
    setChecked(true)
    const first = contentLanguages.find(missing)
    if (!first) return save.mutate({ input: draft, send })
    setLanguage(first)
    toast.error(c('required'))
  }
  const text = (field: 'title' | 'body') => (event: { target: { value: string } }) =>
    setDraft((current) => current && { ...current, [field]: { ...current[field], [language]: event.target.value } })
  const invalid = (field: 'title' | 'body') => checked && !draft?.[field][language].trim()

  return <div className="page-stack">
    <div className="course-section-head"><p className="field-hint">{c('hint')}</p>{!draft && <Button type="button" onClick={() => open()}><Plus aria-hidden="true" size={16} />{c('create')}</Button>}</div>
    {draft && <Card><form className="page-stack" noValidate onSubmit={(event) => { event.preventDefault(); submit(false) }}>
      <h3 className="card-title">{c(draft.id ? 'edit' : 'create')}</h3>
      <p className="field-hint">{c('required')}</p>
      <LanguageTabs value={language} onChange={setLanguage} missing={missing} />
      <label className="form-field"><span>{t('title')} · {t(language)} *</span><input dir="auto" maxLength={120} aria-invalid={invalid('title')} value={draft.title[language]} onChange={text('title')} />{invalid('title') && <small className="field-error">{t('requiredField')}</small>}</label>
      <label className="form-field"><span>{c('body')} · {t(language)} *</span><textarea dir="auto" rows={4} maxLength={1000} aria-invalid={invalid('body')} value={draft.body[language]} onChange={text('body')} />{invalid('body') && <small className="field-error">{t('requiredField')}</small>}</label>
      <label className="form-field"><span>{c('category')}</span><select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as NotificationInput['category'] })}>{(['general', 'academy', 'events'] as const).map((value) => <option key={value} value={value}>{c(value)}</option>)}</select></label>
      <div className="filter-bar"><Button type="button" disabled={save.isPending} onClick={() => submit(true)}><Send aria-hidden="true" size={16} />{c('saveSend')}</Button><Button type="submit" variant="secondary" disabled={save.isPending}>{t('saveDraft')}</Button><Button type="button" variant="secondary" onClick={() => setDraft(null)}>{t('cancel')}</Button></div>
    </form></Card>}
    <Card>
      {list.isLoading ? <LoadingState label={messages.loading} /> : list.isError ? <ErrorState messages={messages} error={list.error} onRetry={() => void list.refetch()} /> : !list.data?.length ? <EmptyState title={c('empty')} />
        : <div className="data-table-wrap"><table className="data-table course-table">
          <thead><tr><th>{t('title')}</th><th>{c('category')}</th><th>{messages.status}</th><th>{c('date')}</th><th>{c('readBy')}</th><th>{messages.actions}</th></tr></thead>
          <tbody>{list.data.map((item) => {
            const title = item.title[locale] || item.title.en
            return <tr key={item.id}>
              <td><strong dir="auto">{title}</strong><small className="course-sub" dir="auto">{item.body[locale] || item.body.en}</small></td>
              <td>{c(item.category)}</td>
              <td><span className={`status-badge status-badge--${item.sentAt ? 'published' : 'draft'}`}>{item.sentAt ? c('sent') : t('draft')}</span></td>
              <td>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.sentAt ?? item.createdAt))}</td>
              <td>{item.sentAt ? item.readCount : '—'}</td>
              <td><div className="events-row-actions">
                {!item.sentAt && <><button type="button" className="icon-button" title={c('send')} aria-label={`${c('send')}: ${title}`} onClick={() => setAsking({ action: 'send', item: { id: item.id, title, sent: false } })}><Send aria-hidden="true" size={15} /></button>
                  <button type="button" className="icon-button" title={t('edit')} aria-label={`${t('edit')}: ${title}`} onClick={() => open(item)}><Pencil aria-hidden="true" size={15} /></button></>}
                <button type="button" className="icon-button events-delete-button" title={t('delete')} aria-label={`${t('delete')}: ${title}`} onClick={() => setAsking({ action: 'delete', item: { id: item.id, title, sent: Boolean(item.sentAt) } })}><Trash2 aria-hidden="true" size={15} /></button>
              </div></td>
            </tr>
          })}</tbody>
        </table></div>}
    </Card>
    {asking && <ConfirmDialog title={asking.item.title} message={c(asking.action === 'send' ? 'sendConfirm' : asking.item.sent ? 'deleteSent' : 'deleteDraft')} confirmLabel={asking.action === 'send' ? c('send') : t('delete')} cancelLabel={t('cancel')} danger={asking.action === 'delete'} busy={act.isPending} onConfirm={() => act.mutate(asking)} onCancel={() => setAsking(null)} />}
  </div>
}
