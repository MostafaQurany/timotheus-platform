import { useEffect, useState } from 'react'
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { Card } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'
import { ErrorState, LoadingState, EmptyState } from '../../../components/feedback/query-states'
import { apiClient } from '../../../lib/axios'
import { useAcademyCopy } from '../academy-copy'
import { partPath, parts, setIn, textIn, visibilityKeys, type Path } from '../website-parts'
import { PartEditor, PicturesEditor, uploadKey } from './website-fields'

type Content = Record<string, unknown>
type Site = { draft: Content; published: Content | null; publishedAt: string | null }
type InboxItem = { id: string; type: string; payload: Record<string, unknown>; status: string; assignedTo: string | null; internalNotes: string; createdAt: string; hasDonationProof: boolean }
const base = '/admin/academy/website'
const languages = ['ar', 'en', 'de'] as const
const siteKey = ['academy', 'website']
const draftKey = ['academy', 'website-unsaved-draft']
const pageSize = 20

function MessageReview({ item }: { item: InboxItem }) {
  const { t, label, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [status, setStatus] = useState(item.status)
  const [internalNotes, setNotes] = useState(item.internalNotes || '')
  const [assignedTo, setAssignedTo] = useState(item.assignedTo ?? '')
  const [showProof, setShowProof] = useState(false)
  const assignees = useQuery({ queryKey: ['academy', 'inbox', 'assignees'], queryFn: async () => (await apiClient.get<{ data: { id: string; fullName: string }[] }>(`${base}/inbox/assignees`)).data.data })
  const proofQuery = useQuery({ queryKey: ['academy', 'inbox', item.id, 'proof'], queryFn: async () => (await apiClient.get<{ data: string | null }>(`${base}/inbox/${item.id}/proof`)).data.data, enabled: showProof && item.hasDonationProof })
  const save = useMutation({ mutationFn: () => apiClient.patch(`${base}/inbox/${item.id}`, { status, internalNotes, assignedTo: assignedTo || null }), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'inbox'] }) }, onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }) })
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
    {assignees.isError && <ErrorState messages={messages} error={assignees.error} onRetry={() => void assignees.refetch()} />}
    <label className="form-field">{t('internalNotes')}<textarea rows={3} maxLength={4000} value={internalNotes} onChange={event => setNotes(event.target.value)} /></label>
    <Button disabled={save.isPending || assignees.isError} onClick={() => save.mutate()}>{t('saveReview')}</Button>
  </div></Card>
}

/** `content` edits the website, `app` only the shared texts that the app reads, `inbox` reviews messages. */
export function WebsiteManager({ view }: { view: 'content' | 'inbox' }) {
  const { t, label, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  // Unsaved edits outlive a visit to another dashboard page.
  // Set directly, because a text field loses the cursor when its value arrives a moment later.
  const [localDraft, setDraftState] = useState<Content | null>(() => client.getQueryData<Content>(draftKey) ?? null)
  const setLocalDraft = (next: Content | null) => {
    setDraftState(next)
    client.setQueryDefaults(draftKey, { gcTime: Infinity })
    client.setQueryData(draftKey, next)
  }
  // An upload can finish after its page was left and opened again.
  useEffect(() => client.getQueryCache().subscribe(({ query }) => {
    if (query.queryKey[1] === draftKey[1]) setDraftState((query.state.data as Content | null | undefined) ?? null)
  }), [client])
  const { partId = '' } = useParams()
  const [language, setLanguage] = useState(locale)
  const [type, setType] = useState('')
  const [reviewStatus, setReviewStatus] = useState('')
  const [page, setPage] = useState(1)
  const [previewUrl,setPreviewUrl]=useState('')
  const channels=locale==='ar'?{website:'الموقع',mobile:'تطبيق الجوال',visibility:'ظهور المحتوى',migration:'مراجعة الحسابات المستوردة'}:locale==='de'?{website:'Website',mobile:'App',visibility:'Sichtbarkeit',migration:'Importierte Konten prüfen'}:{website:'Website',mobile:'Mobile app',visibility:'Content visibility',migration:'Review imported accounts'}
  const legacy = useQuery({queryKey:['academy','website','legacy-accounts'],queryFn:async()=>(await apiClient.get<{data:{legacyId:string;email:string;status:string;matchingUserId:string|null;verifiedAt:string|null}[]}>(`${base}/legacy-accounts`)).data.data})
  const linkAccount=useMutation({mutationFn:(id:string)=>apiClient.post(`${base}/legacy-accounts/${encodeURIComponent(id)}/link`),onSuccess:()=>void client.invalidateQueries({queryKey:['academy','website','legacy-accounts']}),onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) })})
  const site = useQuery({ queryKey: siteKey, queryFn: async () => (await apiClient.get<{ data: Site | null }>(`${base}/content`)).data.data })
  const draft = localDraft ?? site.data?.draft ?? null
  const uploading = useIsMutating({ mutationKey: uploadKey }) > 0
  // Reads the newest draft, because an upload can finish after other fields were edited.
  const set = (path: Path, value: unknown) => {
    const current = client.getQueryData<Content>(draftKey) ?? client.getQueryData<Site | null>(siteKey)?.draft
    if (current) setLocalDraft(setIn(current, path, value))
  }
  const part = parts.find(item => item.id === partId)
  const editing = Boolean(part) || partId === 'images'
  useEffect(() => {
    if (!localDraft) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [localDraft])
  const inbox = useQuery({ queryKey: ['academy', 'inbox', type, reviewStatus, page], queryFn: async () => (await apiClient.get<{ data: InboxItem[]; pagination?: { total: number; totalPages: number } }>(`${base}/inbox`, { params: { type: type || undefined, status: reviewStatus || undefined, page, limit: pageSize } })).data, enabled: view === 'inbox' })
  const createPreview=useMutation({mutationFn:async()=>{const {data}=await apiClient.post<{data:{url:string}}>(`${base}/content/preview`,{content:draft});return data.data.url},onSuccess:url=>{setPreviewUrl(url)},onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) })})
  const save = useMutation({ mutationFn: async (publish: boolean) => { if (!draft) return; await apiClient.put(`${base}/content`, { content: draft }); if (publish) await apiClient.post(`${base}/content/publish`); }, onSuccess: async (_, publish) => { if (client.getQueryData(draftKey) === localDraft) setLocalDraft(null); await client.invalidateQueries({ queryKey: ['academy', 'website'] }); toast.success(t(publish ? 'publishedNow' : 'saved')) }, onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }) })
  const unpublish = useMutation({ mutationFn: () => apiClient.post(`${base}/content/unpublish`), onSuccess: () => { toast.success(t('saved')); void client.invalidateQueries({ queryKey: ['academy', 'website'] }) }, onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }) })
  return <div className="page-stack">
    {view !== 'inbox' ? <div className="page-stack">
      {site.isLoading && <LoadingState label={messages.loading} />}
      {site.isError && <ErrorState messages={messages} error={site.error} onRetry={() => void site.refetch()} />}
      {!site.isLoading && !site.isError && !draft && <EmptyState title={t('noContent')} description="" />}
      {draft && !editing && <><p className="page-intro">{t('chooseArea')}</p><div className="site-parts">
        <Link className="site-part" to={partPath('images')}><strong>{t('allPictures')}</strong><span>{t('allPicturesHint')}</span></Link>
        {parts.map(item => <Link className="site-part" key={item.id} to={item.link?.to ?? partPath(item.id)}><strong>{textIn(item.title, locale)}</strong><span>{textIn(item.hint, locale)}</span></Link>)}
      </div></>}
      {draft && editing && <Card><div className="page-stack">
        <div className="site-part-head"><Link className="button button--secondary" to="/website">{t('backAreas')}</Link><h3>{part ? textIn(part.title, locale) : t('allPictures')}</h3>{part?.link && <Link className="button button--primary" to={part.link.to}>{textIn(part.link.label, locale)}</Link>}</div>
        <div className="filter-bar" role="group" aria-label={t('editingLanguage')}><span>{t('editingLanguage')}</span>{languages.map(value => <Button type="button" key={value} variant={value === language ? 'primary' : 'secondary'} aria-pressed={value === language} disabled={uploading} onClick={() => setLanguage(value)}>{t(value)}</Button>)}<small>{t('sharedPictures')}</small></div>
        {part && visibilityKeys[part.id] && <div className="filter-bar"><strong>{channels.visibility}</strong>{(['website'] as const).map(channel => <label className="academy-checkbox" key={channel}><input type="checkbox" checked={visibilityKeys[part.id].every(key => (draft.visibility as Record<string, Record<string, boolean>> | undefined)?.[key]?.[channel] !== false)} onChange={event => visibilityKeys[part.id].forEach(key => set(['visibility', key, channel], event.target.checked))} />{channels[channel]}</label>)}</div>}
        {part ? <PartEditor key={`${part.id}-${language}`} fields={part.fields} draft={draft} language={language} set={set} /> : <PicturesEditor draft={draft} language={language} set={set} />}
      </div></Card>}
      {draft && <div className="site-publish"><span role="status" className="academy-status">{localDraft ? t('unsaved') : !site.data?.published ? t('unpublished') : JSON.stringify(site.data.draft) === JSON.stringify(site.data.published) ? t('allPublished') : t('draftWaiting')}</span>
        {localDraft && <Button type="button" variant="secondary" disabled={save.isPending || uploading} onClick={() => { if (window.confirm(t('discardConfirm'))) setLocalDraft(null) }}>{t('discard')}</Button>}
        <Button type="button" variant="secondary" disabled={createPreview.isPending || uploading} onClick={() => createPreview.mutate()}>{t('preview')}</Button>
        <Button type="button" variant="secondary" disabled={save.isPending || uploading || !localDraft} onClick={() => save.mutate(false)}>{t('saveDraft')}</Button>
        <Button type="button" disabled={save.isPending || uploading} onClick={() => save.mutate(true)}>{t('publishSite')}</Button>
        {previewUrl && <p><a className="academy-text-button" href={previewUrl} target="_blank" rel="noreferrer">{t('preview')} ↗</a> {t('previewNote')}</p>}
      </div>}
      {!editing && <details className="academy-edit-group"><summary>{t('advanced')}</summary>
        <label className="form-field">{t('importContent')}<input type="file" accept="application/json,.json" disabled={save.isPending} onChange={async event => { const file = event.target.files?.[0]; if (!file) return; try { const value = JSON.parse(await file.text()); if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(); setLocalDraft(value) } catch { toast.error(t('invalidJson')) } }} /></label>
        <div><Button type="button" variant="secondary" onClick={() => { if (window.confirm(t('unpublishConfirm'))) unpublish.mutate() }} disabled={unpublish.isPending || !site.data?.published}>{t('unpublish')}</Button></div>
      {Boolean(legacy.data?.length)&&<section className="academy-edit-group"><h4>{channels.migration}</h4>{legacy.data?.map(account=><div className="filter-bar" key={account.legacyId}><span>{account.email} · {label(account.status)}</span>{account.verifiedAt&&account.matchingUserId&&<Button variant="secondary" disabled={linkAccount.isPending} onClick={()=>linkAccount.mutate(account.legacyId)}>{t('saveReview')}</Button>}</div>)}</section>}
      </details>}
    </div> : <><div className="filter-bar"><label className="form-field">{t('allSubmissions')}<select value={type} onChange={event => { setType(event.target.value); setPage(1) }}><option value="">{t('allSubmissions')}</option>{(['contact', 'prayer', 'donation'] as const).map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label><label className="form-field">{messages.status}<select value={reviewStatus} onChange={event => { setReviewStatus(event.target.value); setPage(1) }}><option value="">{t('allStatuses')}</option>{(['new','in_progress','resolved'] as const).map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label></div>
      {inbox.isLoading && <LoadingState label={messages.loading} />}{inbox.isError && <ErrorState messages={messages} error={inbox.error} onRetry={() => void inbox.refetch()} />}{inbox.data?.data.length === 0 && <EmptyState title={t('noSubmissions')} description="" />}{inbox.data?.data.map(item => <MessageReview key={`${item.id}-${item.status}-${item.assignedTo}-${item.internalNotes}`} item={item} />)}
      {inbox.data?.pagination && <div className="filter-bar"><Button variant="secondary" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>{t('previous')}</Button><span>{t('page')} {page} / {Math.max(1, inbox.data.pagination.totalPages)}</span><Button variant="secondary" disabled={page >= inbox.data.pagination.totalPages} onClick={() => setPage(value => value + 1)}>{t('next')}</Button></div>}</>}
  </div>
}
