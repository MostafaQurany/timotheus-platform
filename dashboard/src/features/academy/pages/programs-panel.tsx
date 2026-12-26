import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ImageOff, Pencil, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'

import type { Area } from '../../../app/areas'
import { ErrorState, LoadingState } from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useAcademyCopy } from '../academy-copy'
import { academyApi, type AcademyProgram } from '../api/academy.api'
import { contentLanguages, LanguageTabs, type ContentLanguage } from './language-tabs'

function ProgramForm({ program, onClose }: { program: AcademyProgram; onClose: () => void }) {
  const { t, locale } = useAcademyCopy()
  const client = useQueryClient()
  const all = (value: Record<string, string>) => Object.fromEntries(contentLanguages.map((language) => [language, value?.[language] ?? '']))
  const [draft, setDraft] = useState({ title: all(program.title), description: all(program.description), coverImageUrl: program.coverImageUrl ?? null })
  const fileInput = useRef<HTMLInputElement>(null)
  const upload = useMutation({
    mutationFn: academyApi.uploadCover,
    onSuccess: (coverImageUrl) => setDraft((current) => ({ ...current, coverImageUrl })),
    onError: (error) => toast.error(t('imageFailed'), { description: getApiErrorDetail(error) }),
  })
  const [language, setLanguage] = useState<ContentLanguage>(locale)
  const [checked, setChecked] = useState(false)
  const missing = (value: ContentLanguage) => !draft.title[value].trim()
  const save = useMutation({
    mutationFn: () => academyApi.updateProgram(program.id, draft),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ['academy', 'programs'] }); toast.success(t('saved')); onClose() },
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
  })
  return <form className="page-stack" noValidate onSubmit={(event) => {
    event.preventDefault()
    setChecked(true)
    const first = contentLanguages.find(missing)
    if (first) { setLanguage(first); toast.error(t('checkFields')) } else save.mutate()
  }}>
    <LanguageTabs value={language} onChange={setLanguage} missing={missing} />
    <label className="form-field"><span>{t('title')} *</span><input dir="auto" maxLength={200} value={draft.title[language]} aria-invalid={checked && missing(language)} onChange={(event) => setDraft({ ...draft, title: { ...draft.title, [language]: event.target.value } })} />{checked && missing(language) && <small className="field-error">{t('requiredField')}</small>}</label>
    <label className="form-field"><span>{t('description')}</span><textarea dir="auto" rows={4} maxLength={4000} value={draft.description[language]} onChange={(event) => setDraft({ ...draft, description: { ...draft.description, [language]: event.target.value } })} /></label>
    <div className="site-media">
      <div className="site-media-frame">{draft.coverImageUrl ? <img src={draft.coverImageUrl} alt={t('programBackground')} /> : <ImageOff aria-hidden="true" size={26} />}</div>
      <div className="site-media-side"><strong>{t('programBackground')}</strong><small className="field-hint">{t('programBackgroundHint')}</small>
        <div className="filter-bar">
          <Button type="button" variant="secondary" disabled={upload.isPending} onClick={() => fileInput.current?.click()}><Upload aria-hidden="true" size={16} />{t(upload.isPending ? 'uploading' : 'changeImage')}</Button>
          <input ref={fileInput} hidden type="file" aria-label={t('programBackground')} accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) upload.mutate(file) }} />
          {draft.coverImageUrl && <Button type="button" variant="secondary" onClick={() => setDraft({ ...draft, coverImageUrl: null })}>{t('removeCover')}</Button>}
        </div></div>
    </div>
    <p className="field-hint">{t('sharedProgram')}</p>
    <div className="filter-bar"><Button type="submit" disabled={save.isPending || upload.isPending}>{t('save')}</Button><Button type="button" variant="secondary" onClick={onClose}>{t('cancel')}</Button></div>
  </form>
}

export function ProgramsPanel({ area }: { area: Area }) {
  const { t, messages, locale } = useAcademyCopy()
  const client = useQueryClient()
  const [editing, setEditing] = useState<string | null>(null)
  const programs = useQuery({ queryKey: ['academy', 'programs'], queryFn: academyApi.listPrograms })
  const courses = useQuery({ queryKey: ['academy', 'courses'], queryFn: academyApi.listCourses })
  const visibility = useMutation({
    mutationFn: ({ id, ...input }: { id: string; visibleOnWebsite: boolean; visibleOnMobile: boolean }) => academyApi.updateProgramVisibility(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['academy', 'programs'] }),
    onError: (error) => toast.error(t('failed'), { description: getApiErrorDetail(error) }),
  })
  const key = area === 'website' ? 'visibleOnWebsite' : 'visibleOnMobile'
  if (programs.isLoading) return <Card><LoadingState label={messages.loading} /></Card>
  if (programs.isError || !programs.data) return <Card><ErrorState messages={messages} error={programs.error} onRetry={() => void programs.refetch()} /></Card>
  return <div className="page-stack">
    <p className="field-hint">{t('programsHint')}</p>
    {programs.data.map((program) => <Card key={program.id} className="program-card">
      {editing === program.id ? <ProgramForm program={program} onClose={() => setEditing(null)} /> : <>
        <div>
          <h3 dir="auto">{program.title[locale] || program.title.en}</h3>
          <p dir="auto">{program.description[locale] || program.description.en}</p>
          {courses.data && <small>{t('courses')}: {courses.data.filter((course) => course.programId === program.id).length}</small>}
        </div>
        <div className="program-actions">
          <label className="academy-checkbox"><input type="checkbox" checked={program[key]} disabled={visibility.isPending} onChange={(event) => visibility.mutate({ id: program.id, visibleOnWebsite: program.visibleOnWebsite, visibleOnMobile: program.visibleOnMobile, [key]: event.target.checked })} />{t(area === 'website' ? 'showOnWebsite' : 'showInApp')}</label>
          <Button type="button" variant="secondary" aria-label={`${t('edit')}: ${program.title[locale] || program.title.en}`} onClick={() => setEditing(program.id)}><Pencil aria-hidden="true" size={15} />{t('edit')}</Button>
        </div>
      </>}
    </Card>)}
  </div>
}
