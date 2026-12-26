import { useMutation } from '@tanstack/react-query'
import { ImageOff, Trash2, Upload } from 'lucide-react'
import { Fragment, useState } from 'react'
import { toast } from 'sonner'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { Button } from '../../../components/ui/button'
import { apiClient } from '../../../lib/axios'
import { useAcademyCopy } from '../academy-copy'
import { ArticlesByTopic } from './article-topics'
import { fieldLabel, getIn, isImageKey as isImage, journeyStep, pictures, textIn, type PartField, type Path } from '../website-parts'

export type EditorProps = { draft: Record<string, unknown>; language: string; set: (path: Path, value: unknown) => void }
export const uploadKey = ['academy', 'website', 'upload']

const languages = ['en', 'ar', 'de']
// Internal values the website relies on; changing them would break links or icons.
const hidden = new Set(['id', 'slug', 'href', 'n', 'key', 'link', 'appBadgeTitle', 'appBadgeSub'])
const isVideo = (key: string) => key === 'mp4Url' || key === 'videoUrl'
const isObject = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)

export function MediaField({ name, value, video, onChange, ready }: { name: string; value: string; video: boolean; onChange: (value: string) => void; ready?: string }) {
  const { t } = useAcademyCopy()
  const [broken, setBroken] = useState('')
  const upload = useMutation({
    mutationKey: uploadKey,
    mutationFn: async (file: File) => {
      const form = new FormData()
      form.set('file', file)
      return (await apiClient.post<{ data: { mediaUrl: string } }>('/admin/academy/website/media', form, { timeout: 600_000 })).data.data.mediaUrl
    },
    onSuccess: url => { onChange(url); toast.success(ready ?? t('mediaReady')) },
    onError: (error) => toast.error(t(video ? 'videoFailed' : 'imageFailed'), { description: getApiErrorDetail(error) }),
  })
  return <div className="site-media" role="group" aria-label={name}>
    <div className="site-media-frame">
      {!value || broken === value ? <ImageOff aria-hidden="true" size={26} /> : video ? <video src={value} controls preload="metadata" onError={() => setBroken(value)} /> : <img src={value} alt={name} loading="lazy" onError={() => setBroken(value)} />}
    </div>
    <div className="site-media-side">
      <strong>{name}</strong>
      <div className="filter-bar">
        <label className={`button button--secondary site-upload${upload.isPending ? ' is-busy' : ''}`}>
          <Upload aria-hidden="true" size={16} />{upload.isPending ? t('uploading') : t(video ? 'changeVideo' : 'changeImage')}
          <input type="file" aria-label={`${t(video ? 'changeVideo' : 'changeImage')}: ${name}`} accept={video ? 'video/mp4,video/quicktime,video/webm' : 'image/jpeg,image/png,image/webp'} disabled={upload.isPending} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) upload.mutate(file) }} />
        </label>
        {video && value && <Button type="button" variant="secondary" onClick={() => onChange('')}>{t('removeVideo')}</Button>}
      </div>
      <details><summary>{t('useLink')}</summary><input className="site-link" dir="ltr" aria-label={`${t('useLink')}: ${name}`} value={value} onChange={event => onChange(event.target.value)} /></details>
    </div>
  </div>
}

function TextField({ name, value, onChange }: { name: string; value: string; onChange: (value: string) => void }) {
  return <label className="form-field">{name}<textarea dir="auto" rows={Math.min(12, Math.max(1, Math.ceil(value.length / 90), value.split('\n').length))} value={value} onChange={event => onChange(event.target.value)} /></label>
}

function blank(value: unknown): unknown {
  if (Array.isArray(value)) return []
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, blank(entry)]))
  return ''
}

/** The first day after the ones already planned, so a series is added without choosing each date. */
function nextDay(items: unknown[]) {
  const days = items.map(item => isObject(item) ? String(item.day ?? '') : '').filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort()
  const now = new Date()
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
  const last = days.at(-1)
  if (!last || last < today) return today
  const next = new Date(`${last}T00:00:00Z`)
  next.setUTCDate(next.getUTCDate() + 1)
  return next.toISOString().slice(0, 10)
}

function ListField({ name, path, field, items, ...editor }: EditorProps & { name: string; path: Path; field?: PartField; items: unknown[] }) {
  const { t, locale } = useAcademyCopy()
  const { draft, language, set } = editor
  const caption = (item: unknown) => {
    if (!isObject(item)) return Array.isArray(item) ? item.join(' · ') : ''
    const translated = getIn(item, ['translations', language, 'title'])
    const title = translated || getIn(item, ['title', language]) || item.title || item.label || item.t
    return [item.day, title].filter(text => typeof text === 'string' && text).join(' · ')
  }
  const add = () => {
    const template = field?.template && structuredClone(field.template)
    if (template && 'day' in template) template.day = nextDay(items)
    set(path, [...items, template ? { id: globalThis.crypto.randomUUID(), ...template } : blank(items[0] ?? '')])
  }
  return <section className="site-list"><h4>{name} <small>({items.length})</small></h4>
    {items.map((item, index) => {
      const itemPath = [...path, index]
      const removeButton = !field?.fixed && <Button type="button" variant="secondary" aria-label={`${t('remove')}: ${name} ${index + 1}`} onClick={() => { if (window.confirm(t('removeConfirm'))) set(path, items.filter((_, position) => position !== index)) }}><Trash2 aria-hidden="true" size={15} />{t('remove')}</Button>
      if (typeof item === 'string') return <div className="site-list-text" key={index}><TextField name={`${name} ${index + 1}`} value={item} onChange={value => set(itemPath, value)} />{removeButton}</div>
      const picture = isObject(item) && typeof item.image === 'string' ? item.image : ''
      return <details className="site-item" key={index}><summary>{picture && <img src={picture} alt="" loading="lazy" />}<span dir="auto">{caption(item) || `${name} ${index + 1}`}</span></summary>
        <div className="site-fields">
          {Array.isArray(item) ? item.map((entry, position) => <TextField key={position} name={position ? fieldLabel('d', locale) : fieldLabel('t', locale)} value={String(entry ?? '')} onChange={value => set([...itemPath, position], value)} />)
            : <ObjectFields draft={draft} language={language} set={set} path={itemPath} value={{ ...(field?.template ?? {}), ...(item as Record<string, unknown>) }} />}
          {removeButton}
        </div>
      </details>
    })}
    {!field?.fixed && <Button type="button" variant="secondary" onClick={add}>+ {t('add')}</Button>}
  </section>
}

export function ObjectFields({ path, value, ...editor }: EditorProps & { path: Path; value: Record<string, unknown> }) {
  const translated = isObject(value.translations) ? { ...(getIn(value.translations, [editor.language]) as Record<string, unknown> | undefined) } : null
  if (translated) for (const key of Object.keys((getIn(value.translations, ['ar']) ?? {}) as object)) translated[key] ??= Array.isArray(value[key]) ? [] : ''
  const keys = Object.keys(value).filter(key => {
    if (key === 'translations' || hidden.has(key) || (translated && key in translated)) return false
    if (key === 'en' && 'title' in value) return false
    if (key === 'category' && value.topicId) return false
    if (key === 'mp4Url' && value.mode === 'youtube') return false
    return !(key === 'youtubeUrl' && value.mode === 'mp4')
  })
  const first = keys.filter(key => isImage(key) || key === 'posterFit')
  return <>
    {first.map(key => <Field key={key} {...editor} path={[...path, key]} value={value[key]} />)}
    {translated && Object.keys(translated).filter(key => !hidden.has(key) && !(key === 'subtitle' && path[0] === 'heroVideo')).map(key => <Field key={`t-${key}`} {...editor} path={[...path, 'translations', editor.language, key]} value={translated[key]} />)}
    {keys.filter(key => !first.includes(key)).map(key => <Field key={key} {...editor} path={[...path, key]} value={value[key]} />)}
  </>
}

function Field({ path, value, field, fieldKey, ...editor }: EditorProps & { path: Path; value: unknown; field?: PartField; fieldKey?: string }) {
  const { t, locale } = useAcademyCopy()
  const { draft, language, set } = editor
  const key = fieldKey ?? String(path.at(-1))
  const name = fieldLabel(key, locale)
  if (Array.isArray(value)) return <ListField {...editor} name={name} path={path} field={field} items={value} />
  if (isObject(value)) {
    if (languages.some(code => code in value)) {
      const localized = value[language]
      if (isObject(localized)) return <ObjectFields {...editor} path={[...path, language]} value={localized} />
      return <TextField name={name} value={String(localized ?? '')} onChange={next => set([...path, language], next)} />
    }
    return <ObjectFields {...editor} path={path} value={value} />
  }
  const text = typeof value === 'string' ? value : ''
  if (key === 'topicId') {
    const topics = (Array.isArray(draft.articleTopics) ? draft.articleTopics : []) as Record<string, unknown>[]
    return <label className="form-field">{name}<select value={text} onChange={event => set(path, event.target.value)}><option value="">{t('noTopic')}</option>{topics.map(topic => <option key={String(topic.id)} value={String(topic.id)}>{String(getIn(topic, ['translations', language, 'title']) || topic.title)}</option>)}</select></label>
  }
  if (key === 'day') return <label className="form-field">{name}<input type="date" value={text} onChange={event => set(path, event.target.value)} /></label>
  if (key === 'mode') return <label className="form-field">{name}<select value={text} onChange={event => set(path, event.target.value)}><option value="mp4">{t('uploadedVideo')}</option><option value="youtube">YouTube</option></select></label>
  if (key === 'posterFit') return <label className="form-field">{name}<select value={text} onChange={event => set(path, event.target.value)}><option value="cover">{t('fillFrame')}</option><option value="contain">{t('wholePicture')}</option></select></label>
  if (isImage(key) || isVideo(key)) return <MediaField name={name} video={isVideo(key)} value={text} onChange={next => set(path, next)} />
  return <TextField name={name} value={text} onChange={next => set(path, next)} />
}

function JourneyFields(editor: EditorProps) {
  const { t } = useAcademyCopy()
  return <section className="site-list"><h4>{t('steps')}</h4>{[0, 1, 2, 3].map(index => {
    const fields = journeyStep(editor.draft, index, editor.language).map(field => ({ ...field, value: getIn(editor.draft, field.path) }))
    const picture = String(fields[0].value ?? '')
    return <details className="site-item" key={index}><summary>{picture && <img src={picture} alt="" loading="lazy" />}<span dir="auto">{index + 1}. {String(fields[2].value ?? '')}</span></summary>
      <div className="site-fields">{fields.map(field => <Field key={field.key} {...editor} path={field.path} value={field.value} fieldKey={field.key} />)}</div></details>
  })}</section>
}

export function PartEditor({ fields, ...editor }: EditorProps & { fields: PartField[] }) {
  const { locale } = useAcademyCopy()
  return <div className="site-fields">{fields.map(field => {
    if (field.path === 'journey') return <JourneyFields key={field.path} {...editor} />
    // Articles are edited topic first, so the topics list is part of that screen.
    if (field.path === 'articleTopics') return null
    if (field.path === 'articleContent.{lang}.articles') return <ArticlesByTopic key={field.path} {...editor} articleTemplate={field.template ?? {}} topicTemplate={fields.find(item => item.path === 'articleTopics')?.template ?? {}} />
    const path = field.path.replace('{lang}', editor.language).split('.')
    const value = getIn(editor.draft, path)
    return <Fragment key={field.path}>
      {field.heading && <h4 className="site-heading">{textIn(field.heading, locale)}</h4>}
      {field.hint && <p className="site-hint">{textIn(field.hint, locale)}</p>}
      <Field {...editor} field={field} path={path} value={field.template && !Array.isArray(value) ? [] : value} />
    </Fragment>
  })}</div>
}

export function PicturesEditor(editor: EditorProps) {
  const { locale } = useAcademyCopy()
  return <div className="site-fields">{pictures(editor.draft, editor.language, locale).map(({ part, items }) => <section className="site-fields" key={part.id}>
    <h4 className="site-heading">{textIn(part.title, locale)} <small>({items.length})</small></h4>
    <div className="site-pictures">{items.map(({ path, name }) => <MediaField key={path.join('.')} name={name} video={false} value={String(getIn(editor.draft, path) ?? '')} onChange={next => editor.set(path, next)} />)}</div>
  </section>)}</div>
}
