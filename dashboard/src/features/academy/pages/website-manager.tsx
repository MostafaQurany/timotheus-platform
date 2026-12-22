import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Card } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'
import { ErrorState, LoadingState, EmptyState } from '../../../components/feedback/query-states'
import { apiClient } from '../../../lib/axios'
import { useAcademyCopy } from '../academy-copy'

type Content = Record<string, unknown>
type Site = { draft: Content; published: Content | null; publishedAt: string | null }
type InboxItem = { id: string; type: string; payload: Record<string, unknown>; status: string; assignedTo: string | null; internalNotes: string; createdAt: string; hasDonationProof: boolean }
const base = '/admin/academy/website'
const languages = ['en', 'ar', 'de'] as const
const pageSize = 20

function blank(value: unknown): unknown {
  if (Array.isArray(value)) return []
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, key === 'id' ? globalThis.crypto.randomUUID() : blank(entry)]))
  if (typeof value === 'number') return 0
  if (typeof value === 'boolean') return false
  return ''
}

function EditableValue({ name, value, onChange, language }: { name: string; value: unknown; onChange: (value: unknown) => void; language: string }) {
  const { label, t } = useAcademyCopy()
  if (Array.isArray(value)) {
    return <details className="academy-edit-group" open><summary>{label(name)} ({value.length})</summary>
      <div className="academy-edit-list">{value.map((entry, index) => <div key={index} className="academy-edit-row"><EditableValue name={`${name} ${index + 1}`} value={entry} language={language} onChange={item => onChange(value.map((previous, position) => position === index ? item : previous))} /><Button variant="secondary" onClick={() => { if (window.confirm(t('removeConfirm'))) onChange(value.filter((_, position) => position !== index)) }}>{t('remove')}</Button></div>)}</div>
      <Button variant="secondary" onClick={() => onChange([...value, value.length ? blank(value[0]) : ''])}>{t('add')}</Button>
    </details>
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value)
    const localized = entries.some(([key]) => languages.includes(key as typeof languages[number]))
    const visible = localized ? entries.filter(([key]) => !languages.includes(key as typeof languages[number]) || key === language) : entries
    return <details className="academy-edit-group" open><summary>{label(name)}</summary>{visible.map(([key, entry]) => <EditableValue key={key} name={key} value={entry} language={language} onChange={item => onChange({ ...value, [key]: item })} />)}</details>
  }
  if (typeof value === 'boolean') return <label className="academy-checkbox"><input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} /> {label(name)}</label>
  if (typeof value === 'number') return <label className="form-field">{label(name)}<input type="number" value={value} onChange={event => onChange(Number(event.target.value))} /></label>
  return <label className="form-field">{label(name)}<textarea dir="auto" rows={typeof value === 'string' && value.length > 100 ? 4 : 2} value={typeof value === 'string' ? value : ''} onChange={event => onChange(event.target.value)} /></label>
}

function MessageReview({ item }: { item: InboxItem }) {
  const { t, label, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [status, setStatus] = useState(item.status)
  const [internalNotes, setNotes] = useState(item.internalNotes || '')
  const [assignedTo, setAssignedTo] = useState(item.assignedTo ?? '')
  const [showProof, setShowProof] = useState(false)
  const assignees = useQuery({ queryKey: ['academy', 'inbox', 'assignees'], queryFn: async () => (await apiClient.get<{ data: { id: string; fullName: string }[] }>(`${base}/inbox/assignees`)).data.data })
  const proofQuery = useQuery({ queryKey: ['academy', 'inbox', item.id, 'proof'], queryFn: async () => (await apiClient.get<{ data: string | null }>(`${base}/inbox/${item.id}/proof`)).data.data, enabled: showProof && item.hasDonationProof })
  const save = useMutation({ mutationFn: () => apiClient.patch(`${base}/inbox/${item.id}`, { status, internalNotes, assignedTo: assignedTo || null }), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'inbox'] }) }, onError: () => toast.error(t('failed')) })
  const proof = typeof proofQuery.data === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(proofQuery.data) ? proofQuery.data : null
  return <Card><div className="page-stack">
    <div className="filter-bar"><strong>{String(item.payload.name ?? '—')} · {label(item.type)}</strong><span className="academy-status">{label(item.status)}</span><small>{new Date(item.createdAt).toLocaleString(locale)}</small></div>
    <dl className="academy-details">{Object.entries(item.payload).filter(([key]) => !['name', 'id', 'createdAt', 'type', 'donationProof'].includes(key)).map(([key, value]) => <div key={key}><dt>{label(key)}</dt><dd dir="auto">{String(value ?? '')}</dd></div>)}</dl>
    {item.hasDonationProof && <Button variant="secondary" onClick={() => setShowProof(value => !value)}>{t(showProof ? 'hideProof' : 'viewProof')}</Button>}
    {showProof && proofQuery.isLoading && <LoadingState label={messages.loading} />}
    {showProof && !proofQuery.isLoading && !proof && <p role="alert">{t('noProof')}</p>}
    {showProof && proof && <img src={proof} alt={t('donation')} className="academy-proof" />}
    <div className="academy-review-fields">
      <label className="form-field">{messages.status}<select value={status} onChange={event => setStatus(event.target.value)}>{(['new', 'in_progress', 'resolved'] as const).map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label>
      <label className="form-field">{t('assignedTo')}<select value={assignedTo} disabled={assignees.isLoading || assignees.isError} onChange={event => setAssignedTo(event.target.value)}><option value="">{t('unassigned')}</option>{assignees.data?.map(admin => <option key={admin.id} value={admin.id}>{admin.fullName}</option>)}</select></label>
    </div>
    {assignees.isError && <ErrorState messages={messages} onRetry={() => void assignees.refetch()} />}
    <label className="form-field">{t('internalNotes')}<textarea rows={3} maxLength={4000} value={internalNotes} onChange={event => setNotes(event.target.value)} /></label>
    <Button disabled={save.isPending || assignees.isError} onClick={() => save.mutate()}>{t('saveReview')}</Button>
  </div></Card>
}

export function WebsiteManager() {
  const { t, label, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [view, setView] = useState<'content' | 'inbox'>('content')
  const [localDraft, setLocalDraft] = useState<Content | null>(null)
  const [selectedSection, setSection] = useState('')
  const [language, setLanguage] = useState(locale)
  const [type, setType] = useState('')
  const [reviewStatus, setReviewStatus] = useState('')
  const [page, setPage] = useState(1)
  const [mediaUrl, setMediaUrl] = useState('')
  const [preview, setPreview] = useState(false)
  const [previewUrl,setPreviewUrl]=useState('')
  const channels=locale==='ar'?{website:'الموقع',mobile:'تطبيق الجوال',visibility:'ظهور المحتوى',migration:'مراجعة الحسابات المستوردة'}:locale==='de'?{website:'Website',mobile:'App',visibility:'Sichtbarkeit',migration:'Importierte Konten prüfen'}:{website:'Website',mobile:'Mobile app',visibility:'Content visibility',migration:'Review imported accounts'}
  const legacy = useQuery({queryKey:['academy','website','legacy-accounts'],queryFn:async()=>(await apiClient.get<{data:{legacyId:string;email:string;status:string;matchingUserId:string|null;verifiedAt:string|null}[]}>(`${base}/legacy-accounts`)).data.data})
  const linkAccount=useMutation({mutationFn:(id:string)=>apiClient.post(`${base}/legacy-accounts/${encodeURIComponent(id)}/link`),onSuccess:()=>void client.invalidateQueries({queryKey:['academy','website','legacy-accounts']}),onError:()=>toast.error(t('failed'))})
  const upload = useMutation({ mutationFn: async (file:File)=>{const form=new FormData();form.set('file',file);return (await apiClient.post<{data:{mediaUrl:string}}>(`${base}/media`,form,{timeout:120000})).data.data}, onSuccess: result => { setMediaUrl(result.mediaUrl); toast.success(t('saved')) }, onError: () => toast.error(t('failed')) })
  const site = useQuery({ queryKey: ['academy', 'website'], queryFn: async () => (await apiClient.get<{ data: Site | null }>(`${base}/content`)).data.data })
  const draft = localDraft ?? site.data?.draft ?? null
  const section = draft && Object.hasOwn(draft, selectedSection) ? selectedSection : Object.keys(draft ?? {})[0] ?? ''
  const inbox = useQuery({ queryKey: ['academy', 'inbox', type, reviewStatus, page], queryFn: async () => (await apiClient.get<{ data: InboxItem[]; pagination?: { total: number; totalPages: number } }>(`${base}/inbox`, { params: { type: type || undefined, status: reviewStatus || undefined, page, limit: pageSize } })).data, enabled: view === 'inbox' })
  const createPreview=useMutation({mutationFn:async()=>{const {data}=await apiClient.post<{data:{url:string}}>(`${base}/content/preview`,{content:draft});return data.data.url},onSuccess:url=>{setPreviewUrl(url);setPreview(true)},onError:()=>toast.error(t('failed'))})
  const save = useMutation({ mutationFn: async (publish: boolean) => { if (!draft) return; await apiClient.put(`${base}/content`, { content: draft }); if (publish) await apiClient.post(`${base}/content/publish`); }, onSuccess: async () => { await client.invalidateQueries({ queryKey: ['academy', 'website'] }); setLocalDraft(null); toast.success(t('saved')) }, onError: () => toast.error(t('failed')) })
  const unpublish = useMutation({ mutationFn: () => apiClient.post(`${base}/content/unpublish`), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'website'] }) }, onError: () => toast.error(t('failed')) })
  return <div className="page-stack">
    <div className="filter-bar"><Button variant={view === 'content' ? 'primary' : 'secondary'} onClick={() => setView('content')}>{t('content')}</Button><Button variant={view === 'inbox' ? 'primary' : 'secondary'} onClick={() => setView('inbox')}>{t('inbox')}</Button></div>
    {view === 'content' ? <Card><div className="page-stack">
      <div className="filter-bar"><h3>{t('content')}</h3><span className="academy-status">{site.data?.publishedAt ? `${t('published')} · ${new Date(site.data.publishedAt).toLocaleString(locale)}` : t('unpublished')}</span>{localDraft && <span role="status">{t('unsaved')}</span>}</div>
      <div className="academy-review-fields"><label className="form-field">{t('uploadMedia')}<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" disabled={upload.isPending} onChange={event => { const file = event.target.files?.[0]; if (file) upload.mutate(file) }} /></label>
      <label className="form-field">{t('importContent')}<input type="file" accept="application/json,.json" disabled={save.isPending} onChange={async event => { const file = event.target.files?.[0]; if (!file) return; try { const value = JSON.parse(await file.text()); if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(); setLocalDraft(value); setSection(Object.keys(value)[0] ?? ''); } catch { toast.error(t('invalidJson')) } }} /></label></div>
      {mediaUrl && <div className="filter-bar"><label className="form-field">{t('mediaUrl')}<input dir="ltr" readOnly value={mediaUrl} onFocus={event => event.target.select()} /></label><Button variant="secondary" onClick={async () => { try { await navigator.clipboard.writeText(mediaUrl); toast.success(t('copied')) } catch { toast.error(t('failed')) } }}>{t('copy')}</Button></div>}
      {site.isLoading && <LoadingState label={messages.loading} />}
      {site.isError && <ErrorState messages={messages} onRetry={() => void site.refetch()} />}
      {!site.isLoading && !draft && <EmptyState title={t('noContent')} description="" />}
      {draft && <><div className="academy-review-fields"><label className="form-field">{t('section')}<select value={section} onChange={event => { setSection(event.target.value); setPreview(false) }}>{Object.keys(draft).filter(key=>!['visibility','sharedPrograms','events'].includes(key)).map(key => <option key={key} value={key}>{label(key)}</option>)}</select></label><label className="form-field">{t('language')}<select value={language} onChange={event => setLanguage(event.target.value as typeof locale)}>{languages.map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label></div>
      {['articleContent','articleTopics','dailyDevotional','openHeavens'].includes(section)&&<div className="filter-bar"><strong>{channels.visibility}</strong>{(['website','mobile'] as const).map(channel=>{const visibility=(draft.visibility??{}) as Record<string,Record<string,boolean>>;return <label className="academy-checkbox" key={channel}><input type="checkbox" checked={visibility[section]?.[channel]!==false} onChange={event=>setLocalDraft({...draft,visibility:{...visibility,[section]:{...visibility[section],[channel]:event.target.checked}}})}/>{channels[channel]}</label>})}</div>}
      {section && <EditableValue key={`${section}-${language}`} name={section} value={draft[section]} language={language} onChange={value => setLocalDraft({ ...draft, [section]: value })} />}
      <div className="filter-bar"><Button onClick={() => save.mutate(false)} disabled={save.isPending || !localDraft}>{t('saveDraft')}</Button><Button onClick={() => save.mutate(true)} disabled={save.isPending}>{t('publish')}</Button><Button variant="secondary" disabled={createPreview.isPending} onClick={() => createPreview.mutate()}>{t('preview')}</Button><Button variant="secondary" onClick={() => unpublish.mutate()} disabled={unpublish.isPending || !site.data?.published}>{t('unpublish')}</Button>{localDraft && <Button variant="secondary" onClick={() => { setLocalDraft(null); setPreview(false) }}>{t('discard')}</Button>}</div>
      {preview && <section className="academy-edit-group"><h4>{t('preview')}</h4><p>{t('previewNote')}</p><a className="academy-text-button" href={previewUrl} target="_blank" rel="noreferrer">{t('preview')} ↗</a></section>}</>}
      {Boolean(legacy.data?.length)&&<section className="academy-edit-group"><h4>{channels.migration}</h4>{legacy.data?.map(account=><div className="filter-bar" key={account.legacyId}><span>{account.email} · {label(account.status)}</span>{account.verifiedAt&&account.matchingUserId&&<Button variant="secondary" disabled={linkAccount.isPending} onClick={()=>linkAccount.mutate(account.legacyId)}>{t('saveReview')}</Button>}</div>)}</section>}
    </div></Card> : <><div className="filter-bar"><label className="form-field">{t('allSubmissions')}<select value={type} onChange={event => { setType(event.target.value); setPage(1) }}><option value="">{t('allSubmissions')}</option>{(['contact', 'prayer', 'donation'] as const).map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label><label className="form-field">{messages.status}<select value={reviewStatus} onChange={event => { setReviewStatus(event.target.value); setPage(1) }}><option value="">{t('allStatuses')}</option>{(['new','in_progress','resolved'] as const).map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label></div>
      {inbox.isLoading && <LoadingState label={messages.loading} />}{inbox.isError && <ErrorState messages={messages} onRetry={() => void inbox.refetch()} />}{inbox.data?.data.length === 0 && <EmptyState title={t('noSubmissions')} description="" />}{inbox.data?.data.map(item => <MessageReview key={`${item.id}-${item.status}-${item.assignedTo}-${item.internalNotes}`} item={item} />)}
      {inbox.data?.pagination && <div className="filter-bar"><Button variant="secondary" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>{t('previous')}</Button><span>{t('page')} {page} / {Math.max(1, inbox.data.pagination.totalPages)}</span><Button variant="secondary" disabled={page >= inbox.data.pagination.totalPages} onClick={() => setPage(value => value + 1)}>{t('next')}</Button></div>}</>}
  </div>
}
