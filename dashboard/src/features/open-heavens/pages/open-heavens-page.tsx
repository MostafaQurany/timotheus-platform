import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { openHeavensApi } from '../api/open-heavens.api'
import type {
  LocalizedText,
  PrayerGroup,
  PrayerMeeting,
  PrayerSchedule,
} from '../types'
import './open-heavens.css'

type Tab = 'overview' | 'schedules' | 'groups' | 'meetings'
type Editor =
  | { kind: 'schedule'; item: PrayerSchedule | null }
  | { kind: 'group'; item: PrayerGroup | null }
  | { kind: 'meeting'; item: PrayerMeeting | null }
  | null

const copy = {
  en: {
    title: 'Open Heavens', subtitle: 'Manage prayer schedules, groups, and meetings.',
    overview: 'Overview', schedules: 'Prayer Schedules', groups: 'Prayer Groups', meetings: 'Prayer Meetings',
    create: 'Create', edit: 'Edit', delete: 'Delete', publish: 'Publish', hide: 'Hide',
    cancel: 'Cancel', complete: 'Complete', close: 'Close', save: 'Save',
    totalSchedules: 'Total schedules', publishedSchedules: 'Published schedules', hiddenSchedules: 'Hidden schedules',
    totalGroups: 'Total groups', publishedGroups: 'Published groups', totalMeetings: 'Total meetings', upcomingMeetings: 'Upcoming meetings',
    titleLabel: 'Title', name: 'Name', description: 'Description', prayerDay: 'Prayer day', prayerTime: 'Prayer time',
    timezone: 'Timezone', location: 'Location', meetingLink: 'Zoom / registration link', meetingLinkHelp: 'Optional. Add a Zoom, meeting, or registration URL for attendees.', meetingLinkPlaceholder: 'https://zoom.us/... or https://example.org/register', joiningLink: 'Joining link',
    joiningInstructions: 'Joining instructions', additional: 'Additional information', instructions: 'Additional instructions',
    date: 'Meeting date', startTime: 'Start time', endTime: 'End time', order: 'Display order',
    imageUrl: 'Group image URL', status: 'Status', noRecords: 'No records have been created.', saved: 'Saved', saveFailed: 'Not saved', actionFailed: 'The action failed',
  },
  ar: {
    title: 'السماوات المفتوحة', subtitle: 'إدارة جداول الصلاة ومجموعات الصلاة واللقاءات.',
    overview: 'نظرة عامة', schedules: 'جداول الصلاة', groups: 'مجموعات الصلاة', meetings: 'لقاءات الصلاة',
    create: 'إنشاء', edit: 'تعديل', delete: 'حذف', publish: 'نشر', hide: 'إخفاء',
    cancel: 'إلغاء', complete: 'إكمال', close: 'إغلاق', save: 'حفظ',
    totalSchedules: 'إجمالي الجداول', publishedSchedules: 'الجداول المنشورة', hiddenSchedules: 'الجداول المخفية',
    totalGroups: 'إجمالي المجموعات', publishedGroups: 'المجموعات المنشورة', totalMeetings: 'إجمالي اللقاءات', upcomingMeetings: 'اللقاءات القادمة',
    titleLabel: 'العنوان', name: 'الاسم', description: 'الوصف', prayerDay: 'يوم الصلاة', prayerTime: 'وقت الصلاة',
    timezone: 'المنطقة الزمنية', location: 'الموقع', meetingLink: 'رابط Zoom أو التسجيل', meetingLinkHelp: 'اختياري. أضف رابط Zoom أو الاجتماع أو التسجيل ليتمكن الحضور من الانضمام.', meetingLinkPlaceholder: 'https://zoom.us/... أو https://example.org/register', joiningLink: 'رابط الانضمام',
    joiningInstructions: 'تعليمات الانضمام', additional: 'معلومات إضافية', instructions: 'تعليمات إضافية',
    date: 'تاريخ اللقاء', startTime: 'وقت البدء', endTime: 'وقت الانتهاء', order: 'ترتيب العرض',
    imageUrl: 'رابط صورة المجموعة', status: 'الحالة', noRecords: 'لا توجد سجلات.', saved: 'تم الحفظ', saveFailed: 'ماتحفظش', actionFailed: 'الإجراء ماتنفّذش',
  },
  de: {
    title: 'Offener Himmel', subtitle: 'Gebetspläne, Gebetsgruppen und Gebetsversammlungen verwalten.',
    overview: 'Übersicht', schedules: 'Gebetspläne', groups: 'Gebetsgruppen', meetings: 'Gebetsversammlungen',
    create: 'Erstellen', edit: 'Bearbeiten', delete: 'Löschen', publish: 'Veröffentlichen', hide: 'Ausblenden',
    cancel: 'Absagen', complete: 'Abschließen', close: 'Schließen', save: 'Speichern',
    totalSchedules: 'Gesamtpläne', publishedSchedules: 'Veröffentlichte Pläne', hiddenSchedules: 'Ausgeblendete Pläne',
    totalGroups: 'Gesamtgruppen', publishedGroups: 'Veröffentlichte Gruppen', totalMeetings: 'Gesamtversammlungen', upcomingMeetings: 'Anstehende Versammlungen',
    titleLabel: 'Titel', name: 'Name', description: 'Beschreibung', prayerDay: 'Gebetstag', prayerTime: 'Gebetszeit',
    timezone: 'Zeitzone', location: 'Ort', meetingLink: 'Zoom- oder Anmeldelink', meetingLinkHelp: 'Optional. Füge einen Zoom-, Meeting- oder Anmeldelink für Teilnehmende hinzu.', meetingLinkPlaceholder: 'https://zoom.us/... oder https://example.org/register', joiningLink: 'Beitrittslink',
    joiningInstructions: 'Beitrittsanleitung', additional: 'Zusatzinformationen', instructions: 'Zusätzliche Hinweise',
    date: 'Versammlungsdatum', startTime: 'Startzeit', endTime: 'Endzeit', order: 'Anzeigereihenfolge',
    imageUrl: 'Gruppenbild-URL', status: 'Status', noRecords: 'Keine Einträge vorhanden.', saved: 'Gespeichert', saveFailed: 'Nicht gespeichert', actionFailed: 'Aktion fehlgeschlagen',
  },
}

const defaultTimezone = 'Africa/Cairo'
const editableFields = {
  schedule: ['prayerDay', 'prayerTime', 'timezone', 'location', 'meetingLink', 'instructions', 'displayOrder'],
  group: ['imageUrl', 'joiningLink', 'joiningInstructions', 'additionalInformation', 'displayOrder'],
  meeting: ['meetingDate', 'startTime', 'endTime', 'timezone', 'location', 'meetingLink', 'instructions', 'displayOrder'],
} as const

function emptyLocalized(): LocalizedText { return { en: '', ar: '', de: '' } }
function localized(value: LocalizedText | null | undefined, locale: 'en' | 'ar' | 'de') {
  return value?.[locale]?.trim() || value?.en?.trim() || '—'
}

export function OpenHeavensPage() {
  const { locale, direction, messages } = useLocale()
  const t = copy[locale]
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<Tab>('overview')
  const [editor, setEditor] = useState<Editor>(null)
  const overview = useQuery({ queryKey: ['open-heavens', 'overview'], queryFn: openHeavensApi.overview })
  const schedules = useQuery({ queryKey: ['open-heavens', 'schedules'], queryFn: openHeavensApi.schedules })
  const groups = useQuery({ queryKey: ['open-heavens', 'groups'], queryFn: openHeavensApi.groups })
  const meetings = useQuery({ queryKey: ['open-heavens', 'meetings'], queryFn: openHeavensApi.meetings })
  const current = { overview, schedules, groups, meetings }[tab]
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['open-heavens'] })

  const onSaved = () => { toast.success(t.saved); setEditor(null); void refresh() }
  const onSaveFailed = (error: unknown) => toast.error(t.saveFailed, { description: getApiErrorDetail(error) })
  const attempt = async (action: () => Promise<unknown>) => {
    try { await action() } catch (error) { toast.error(t.actionFailed, { description: getApiErrorDetail(error) }) }
    await refresh()
  }

  const scheduleMutation = useMutation({ mutationFn: (input: { id?: string; data: Partial<PrayerSchedule> }) =>
    input.id ? openHeavensApi.updateSchedule(input.id, input.data) : openHeavensApi.createSchedule(input.data),
    onSuccess: onSaved, onError: onSaveFailed })
  const groupMutation = useMutation({ mutationFn: (input: { id?: string; data: Partial<PrayerGroup> }) =>
    input.id ? openHeavensApi.updateGroup(input.id, input.data) : openHeavensApi.createGroup(input.data),
    onSuccess: onSaved, onError: onSaveFailed })
  const meetingMutation = useMutation({ mutationFn: (input: { id?: string; data: Partial<PrayerMeeting> }) =>
    input.id ? openHeavensApi.updateMeeting(input.id, input.data) : openHeavensApi.createMeeting(input.data),
    onSuccess: onSaved, onError: onSaveFailed })

  const remove = async (kind: 'schedule' | 'group' | 'meeting', id: string) => {
    if (!window.confirm(t.delete)) return
    await attempt(() => kind === 'schedule' ? openHeavensApi.deleteSchedule(id) : kind === 'group' ? openHeavensApi.deleteGroup(id) : openHeavensApi.deleteMeeting(id))
  }
  const setStatus = (kind: 'schedule' | 'group' | 'meeting', id: string, status: string) =>
    attempt(() => kind === 'schedule' ? openHeavensApi.scheduleStatus(id, status) : kind === 'group' ? openHeavensApi.groupStatus(id, status) : openHeavensApi.meetingStatus(id, status))

  return (
    <div className="open-heavens-page" dir={direction}>
      <nav className="oh-tabs">
        {(['overview', 'schedules', 'groups', 'meetings'] as const).map((value) => (
          <button className={tab === value ? 'is-selected' : ''} key={value} onClick={() => setTab(value)} type="button">
            {value === 'overview' ? t.overview : value === 'schedules' ? t.schedules : value === 'groups' ? t.groups : t.meetings}
          </button>
        ))}
      </nav>

      {current.isLoading && <LoadingState label={messages.loading} />}
      {current.isError && <Card><ErrorState messages={messages} error={current.error} onRetry={() => void current.refetch()} /></Card>}

      {tab === 'overview' && overview.data && (
        <div className="oh-metrics">
          {[
            [t.totalSchedules, overview.data.totalPrayerSchedules],
            [t.publishedSchedules, overview.data.publishedSchedules],
            [t.hiddenSchedules, overview.data.hiddenSchedules],
            [t.totalGroups, overview.data.totalPrayerGroups],
            [t.publishedGroups, overview.data.publishedGroups],
            [t.totalMeetings, overview.data.totalPrayerMeetings],
            [t.upcomingMeetings, overview.data.upcomingMeetings],
          ].map(([label, value]) => <Card className="oh-metric" key={String(label)}><span>{label}</span><strong>{value}</strong></Card>)}
        </div>
      )}

      {tab === 'schedules' && !schedules.isError && (
        <Card className="oh-panel">
          <div className="oh-panel-header"><h2>{t.schedules}</h2><Button onClick={() => setEditor({ kind: 'schedule', item: null })}><Plus size={16}/>{t.create}</Button></div>
          <div className="oh-table-wrap"><table className="oh-table"><thead><tr><th>{t.titleLabel}</th><th>{t.prayerDay}</th><th>{t.prayerTime}</th><th>{t.location}</th><th>{t.status}</th><th></th></tr></thead>
            <tbody>{(schedules.data ?? []).map((item) => <tr key={item.id}><td>{localized(item.title, locale)}</td><td>{item.prayerDay}</td><td>{item.prayerTime}</td><td>{localized(item.location, locale)}</td><td><Status status={item.status}/></td><td><div className="oh-actions"><Button variant="secondary" onClick={() => setEditor({ kind:'schedule', item })}><Pencil size={14}/>{t.edit}</Button><Button variant="secondary" onClick={() => setStatus('schedule', item.id, item.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED')}>{item.status === 'PUBLISHED' ? t.hide : t.publish}</Button>            <Button variant="secondary" aria-label={t.delete} title={t.delete} onClick={() => void remove('schedule', item.id)}><Trash2 size={14}/></Button></div></td></tr>)}</tbody>
          </table>{schedules.data?.length === 0 && <p>{t.noRecords}</p>}</div>
        </Card>
      )}

      {tab === 'groups' && !groups.isError && (
        <Card className="oh-panel">
          <div className="oh-panel-header"><h2>{t.groups}</h2><Button onClick={() => setEditor({ kind: 'group', item: null })}><Plus size={16}/>{t.create}</Button></div>
          <div className="oh-table-wrap"><table className="oh-table"><thead><tr><th>{t.name}</th><th>{t.joiningLink}</th><th>{t.status}</th><th></th></tr></thead>
            <tbody>{(groups.data ?? []).map((item) => <tr key={item.id}><td>{localized(item.name, locale)}</td><td>{item.joiningLink ? '✓' : '—'}</td><td><Status status={item.status}/></td><td><div className="oh-actions"><Button variant="secondary" onClick={() => setEditor({ kind:'group', item })}><Pencil size={14}/>{t.edit}</Button><Button variant="secondary" onClick={() => setStatus('group', item.id, item.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED')}>{item.status === 'PUBLISHED' ? t.hide : t.publish}</Button>            <Button variant="secondary" aria-label={t.delete} title={t.delete} onClick={() => void remove('group', item.id)}><Trash2 size={14}/></Button></div></td></tr>)}</tbody>
          </table>{groups.data?.length === 0 && <p>{t.noRecords}</p>}</div>
        </Card>
      )}

      {tab === 'meetings' && !meetings.isError && (
        <Card className="oh-panel">
          <div className="oh-panel-header"><h2>{t.meetings}</h2><Button onClick={() => setEditor({ kind: 'meeting', item: null })}><Plus size={16}/>{t.create}</Button></div>
          <div className="oh-table-wrap"><table className="oh-table"><thead><tr><th>{t.titleLabel}</th><th>{t.date}</th><th>{t.startTime}</th><th>{t.location}</th><th>{t.status}</th><th></th></tr></thead>
            <tbody>{(meetings.data ?? []).map((item) => <tr key={item.id}><td>{localized(item.title, locale)}</td><td>{item.meetingDate}</td><td>{item.startTime}</td><td>{localized(item.location, locale)}</td><td><Status status={item.status}/></td><td><div className="oh-actions"><Button variant="secondary" onClick={() => setEditor({ kind:'meeting', item })}><Pencil size={14}/>{t.edit}</Button>{['DRAFT', 'HIDDEN', 'PUBLISHED'].includes(item.status) && <Button variant="secondary" onClick={() => setStatus('meeting', item.id, item.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED')}>{item.status === 'PUBLISHED' ? t.hide : t.publish}</Button>}{item.status !== 'CANCELLED' && <Button variant="secondary" onClick={() => setStatus('meeting', item.id, 'CANCELLED')}>{t.cancel}</Button>}            <Button variant="secondary" aria-label={t.delete} title={t.delete} onClick={() => void remove('meeting', item.id)}><Trash2 size={14}/></Button></div></td></tr>)}</tbody>
          </table>{meetings.data?.length === 0 && <p>{t.noRecords}</p>}</div>
        </Card>
      )}

      {editor && <EditorModal editor={editor} t={t} saving={scheduleMutation.isPending || groupMutation.isPending || meetingMutation.isPending} onClose={() => setEditor(null)} onSchedule={(id, data) => scheduleMutation.mutate({ id, data })} onGroup={(id, data) => groupMutation.mutate({ id, data })} onMeeting={(id, data) => meetingMutation.mutate({ id, data })}/>}
    </div>
  )
}

function Status({ status }: { status: string }) { return <span className={`oh-status oh-status--${status}`}>{status}</span> }

function EditorModal({
  editor,
  t,
  saving,
  onClose,
  onSchedule,
  onGroup,
  onMeeting,
}: {
  editor: Exclude<Editor, null>
  t: (typeof copy)['en']
  saving: boolean
  onClose: () => void
  onSchedule: (id: string | undefined, data: Partial<PrayerSchedule>) => void
  onGroup: (id: string | undefined, data: Partial<PrayerGroup>) => void
  onMeeting: (id: string | undefined, data: Partial<PrayerMeeting>) => void
}) {
  const [status, setStatus] = useState<string>(
    editor.item?.status ?? (editor.kind === 'meeting' ? 'DRAFT' : 'DRAFT'),
  )
  const [common, setCommon] = useState<Record<string, unknown>>(() => {
    const item = editor.item as Record<string, unknown> | null
    // Only the fields this form edits: the API refuses ids, dates and authors.
    if (item) return Object.fromEntries(editableFields[editor.kind].map((key) => [key, item[key]]))
    return editor.kind === 'group' ? {} : { timezone: defaultTimezone }
  })
  const [localized, setLocalized] = useState<LocalizedText>(() => {
    if (editor.kind === 'schedule') return { ...emptyLocalized(), ...editor.item?.title }
    if (editor.kind === 'group') return { ...emptyLocalized(), ...editor.item?.name }
    return { ...emptyLocalized(), ...editor.item?.title }
  })
  const [description, setDescription] = useState<LocalizedText>(() =>
    editor.kind === 'schedule'
      ? { ...emptyLocalized(), ...editor.item && 'description' in editor.item ? editor.item.description : undefined }
      : editor.kind === 'group'
        ? { ...emptyLocalized(), ...editor.item?.description }
        : { ...emptyLocalized(), ...editor.item?.description },
  )

  const setField = (key: string, value: unknown) =>
    setCommon((current) => ({ ...current, [key]: value }))
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (editor.kind === 'schedule') {
      onSchedule(editor.item?.id, {
        ...common,
        title: localized,
        description,
        status: status as PrayerSchedule['status'],
      })
    } else if (editor.kind === 'group') {
      onGroup(editor.item?.id, {
        ...common,
        name: localized,
        description,
        status: status as PrayerGroup['status'],
      })
    } else {
      onMeeting(editor.item?.id, {
        ...common,
        title: localized,
        description,
        status: status as PrayerMeeting['status'],
      })
    }
  }

  return (
    <div className="oh-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="oh-modal" role="dialog" aria-modal="true">
        <header><h2>{editor.item ? t.edit : t.create}</h2><Button variant="secondary" onClick={onClose}><X size={16}/>{t.close}</Button></header>
        <form className="oh-form" onSubmit={(event) => { event.preventDefault(); submit(event) }}>
          {editor.kind === 'schedule' && (
            <>
              <LocalizedFields title={t.titleLabel} value={localized} onChange={(next) => setLocalized(next)} t={t}/>
              <LocalizedFields title={t.description} value={description} onChange={setDescription} t={t}/>
              <label>{t.prayerDay}<input value={String(common.prayerDay ?? '')} onChange={(e) => setField('prayerDay', e.target.value)} required/></label>
              <label>{t.prayerTime}<input type="time" value={String(common.prayerTime ?? '')} onChange={(e) => setField('prayerTime', e.target.value)} required/></label>
              <label>{t.timezone}<input value={String(common.timezone ?? '')} onChange={(e) => setField('timezone', e.target.value)} required/></label>
              <label>{t.meetingLink}<input type="url" value={String(common.meetingLink ?? '')} onChange={(e) => setField('meetingLink', e.target.value || null)}/></label>
              <label>{t.order}<input type="number" min="0" value={String(common.displayOrder ?? 0)} onChange={(e) => setField('displayOrder', Number(e.target.value))}/></label>
              <label>{t.status}<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="HIDDEN">HIDDEN</option></select></label>
              <LocalizedFields title={t.location} value={(common.location as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('location', next)} t={t}/>
              <LocalizedFields title={t.instructions} value={(common.instructions as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('instructions', next)} t={t}/>
              <div className="oh-form-actions"><Button type="submit" disabled={saving}>{t.save}</Button></div>
            </>
          )}
          {editor.kind === 'group' && (
            <>
              <LocalizedFields title={t.name} value={localized} onChange={setLocalized} t={t}/>
              <LocalizedFields title={t.description} value={description} onChange={setDescription} t={t}/>
              <label>{t.joiningLink}<input type="url" value={String(common.joiningLink ?? '')} onChange={(e) => setField('joiningLink', e.target.value || null)}/></label>
              <label>{t.imageUrl}<input type="url" value={String(common.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value || null)}/></label>
              <label>{t.order}<input type="number" min="0" value={String(common.displayOrder ?? 0)} onChange={(e) => setField('displayOrder', Number(e.target.value))}/></label>
              <label>{t.status}<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="HIDDEN">HIDDEN</option></select></label>
              <LocalizedFields title={t.joiningInstructions} value={(common.joiningInstructions as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('joiningInstructions', next)} t={t}/>
              <LocalizedFields title={t.additional} value={(common.additionalInformation as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('additionalInformation', next)} t={t}/>
              <div className="oh-form-actions"><Button type="submit" disabled={saving}>{t.save}</Button></div>
            </>
          )}
          {editor.kind === 'meeting' && (
            <>
              <LocalizedFields title={t.titleLabel} value={localized} onChange={setLocalized} t={t}/>
              <LocalizedFields title={t.description} value={description} onChange={setDescription} t={t}/>
              <label>{t.date}<input type="date" value={String(common.meetingDate ?? '')} onChange={(e) => setField('meetingDate', e.target.value)} required/></label>
              <label>{t.startTime}<input type="time" value={String(common.startTime ?? '')} onChange={(e) => setField('startTime', e.target.value)} required/></label>
              <label>{t.endTime}<input type="time" value={String(common.endTime ?? '')} onChange={(e) => setField('endTime', e.target.value || null)}/></label>
              <label>{t.timezone}<input value={String(common.timezone ?? '')} onChange={(e) => setField('timezone', e.target.value)} required/></label>
              <div className="oh-link-field">
                <label htmlFor="meeting-link">{t.meetingLink}</label>
                <input id="meeting-link" type="url" autoComplete="url" aria-describedby="meeting-link-help" placeholder={t.meetingLinkPlaceholder} value={String(common.meetingLink ?? '')} onChange={(e) => setField('meetingLink', e.target.value || null)}/>
                <span id="meeting-link-help" className="oh-field-help">{t.meetingLinkHelp}</span>
              </div>
              <label>{t.order}<input type="number" min="0" value={String(common.displayOrder ?? 0)} onChange={(e) => setField('displayOrder', Number(e.target.value))}/></label>
              <label>{t.status}<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="DRAFT">DRAFT</option><option value="PUBLISHED">PUBLISHED</option><option value="HIDDEN">HIDDEN</option><option value="COMPLETED">COMPLETED</option><option value="CANCELLED">CANCELLED</option></select></label>
              <LocalizedFields title={t.location} value={(common.location as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('location', next)} t={t}/>
              <LocalizedFields title={t.instructions} value={(common.instructions as LocalizedText) ?? emptyLocalized()} onChange={(next) => setField('instructions', next)} t={t}/>
              <div className="oh-form-actions"><Button type="submit" disabled={saving}>{t.save}</Button></div>
            </>
          )}
        </form>
      </section>
    </div>
  )
}

function LocalizedFields({ title, value, onChange }: {
  title: string
  value: LocalizedText
  onChange: (value: LocalizedText) => void
  t?: (typeof copy)['en']
}) {
  return (
    <div className="oh-lang-fields">
      {(['en','ar','de'] as const).map((language) => (
        <label key={language}>{title} ({language.toUpperCase()})<textarea value={value[language] ?? ''} onChange={(event) => onChange({ ...value, [language]: event.target.value })}/></label>
      ))}
    </div>
  )
}
