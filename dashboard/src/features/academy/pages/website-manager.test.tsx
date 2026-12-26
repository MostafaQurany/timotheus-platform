import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { academyDefaultContent } from '../../../../../src/database/seeds/academy-default-content'
import { LocaleProvider } from '../../../i18n/locale-provider'
import { getIn, journeyStep, parts, pictures, setIn } from '../website-parts'
import { WebsiteManager } from './website-manager'

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() }))
vi.mock('../../../lib/axios', () => ({ apiClient: api }))

const seed = academyDefaultContent as unknown as Record<string, unknown>
function open(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return { client, ...render(<QueryClientProvider client={client}><LocaleProvider><MemoryRouter initialEntries={['/website']}><Routes><Route path="/website" element={<WebsiteManager view="content" />} /><Route path="/website/content/:partId" element={<WebsiteManager view="content" />} /></Routes></MemoryRouter></LocaleProvider></QueryClientProvider>) }
}

describe('website content paths', () => {
  it('every field exists in the content for every language', () => {
    for (const language of ['ar', 'en', 'de']) for (const part of parts) for (const field of part.fields) {
      if (field.path === 'journey') continue
      const path = field.path.replace('{lang}', language)
      expect(getIn(seed, path.split('.')), path).toBeDefined()
    }
  })

  it('edits the copy of a journey step that the website shows', () => {
    const content = { stepImages: ['/hidden.jpg', '/two.jpg'], programItems: [{ image: '/shown.jpg' }] }
    expect(journeyStep(content, 0, 'ar')[0].path).toEqual(['programItems', 0, 'image'])
    expect(journeyStep(content, 1, 'ar')[0].path).toEqual(['stepImages', 1])
  })

  it('keeps the untranslated text the app reads equal to the Arabic text only', () => {
    const content = { devotional: { title: 'قديم', translations: { ar: { title: 'قديم' }, en: { title: 'Old' } } } }
    const arabic = setIn(content, ['devotional', 'translations', 'ar', 'title'], 'جديد')
    expect(arabic.devotional).toEqual({ title: 'جديد', translations: { ar: { title: 'جديد' }, en: { title: 'Old' } } })
    expect(setIn(content, ['devotional', 'translations', 'en', 'title'], 'New').devotional.title).toBe('قديم')
    expect(content.devotional.title).toBe('قديم')
  })
})

describe('WebsiteManager', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.resetAllMocks()
    vi.stubGlobal('confirm', () => true)
    api.get.mockImplementation(async (url: string) => ({ data: { data: url.endsWith('/content') ? { draft: structuredClone(seed), published: structuredClone(seed), publishedAt: null } : [] } }))
    api.put.mockResolvedValue({ data: {} })
    api.post.mockImplementation(async (url: string) => ({ data: { data: url.endsWith('/media') ? { mediaUrl: 'https://example.org/new.jpg' } : {} } }))
  })
  afterEach(() => { cleanup(); vi.unstubAllGlobals() })

  it('replaces a picture without losing text typed during the upload, then publishes', async () => {
    let finish: (value: unknown) => void = () => undefined
    api.post.mockImplementation((url: string) => url.endsWith('/media') ? new Promise(resolve => { finish = resolve }) : Promise.resolve({ data: { data: {} } }))
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^فيديو وصورة أول الصفحة/ }))
    const publish = screen.getByRole('button', { name: 'نشر على الموقع' })
    await user.upload(screen.getByLabelText('تغيير الصورة: الصورة الرئيسية'), new File(['x'], 'a.jpg', { type: 'image/jpeg' }))
    await waitFor(() => expect(publish).toBeDisabled())
    const headline = screen.getByLabelText('عنوان الصفحة (لمحركات البحث بس)')
    await user.clear(headline)
    await user.type(headline, 'عنوان جديد')
    finish({ data: { data: { mediaUrl: 'https://example.org/new.jpg' } } })
    await waitFor(() => expect(publish).toBeEnabled())
    expect(screen.getByRole('img', { name: 'الصورة الرئيسية' })).toHaveAttribute('src', 'https://example.org/new.jpg')
    await user.click(publish)
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/admin/academy/website/content/publish'))
    const sent = api.put.mock.calls[0][1].content
    expect(sent.heroVideo.posterUrl).toBe('https://example.org/new.jpg')
    expect(sent.heroVideo.translations.ar.headline).toBe('عنوان جديد')
    expect(sent.heroVideo.translations.en).toEqual(academyDefaultContent.heroVideo.translations.en)
  })

  it('opens every part in every language and offers each site picture', async () => {
    const user = userEvent.setup()
    open()
    for (const part of parts.filter(item => !item.link)) {
      await user.click(await screen.findByRole('link', { name: new RegExp(`^${part.title[1]}`) }))
      for (const language of ['الإنجليزية', 'الألمانية', 'العربية']) await user.click(screen.getByRole('button', { name: language }))
      for (const field of part.fields.filter(item => item.path.startsWith('siteImages.'))) expect(screen.getAllByLabelText(/^تغيير الصورة/).length, field.path).toBeGreaterThan(0)
      await user.click(screen.getByRole('link', { name: 'كل أجزاء الموقع' }))
    }
    expect(api.put).not.toHaveBeenCalled()
  }, 30_000)

  it('offers a picture for each of the four journey steps', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^خطوات الرحلة/ }))
    expect(screen.getAllByLabelText('تغيير الصورة: الصورة')).toHaveLength(4)
  })

  it('adds an article inside a topic and keeps unsaved work after leaving the page', async () => {
    const user = userEvent.setup()
    const { client, unmount } = open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
    const before = academyDefaultContent.articleContent.ar.articles.length
    await user.click(screen.getByRole('button', { name: 'مقال جديد في من هو يسوع؟' }))
    unmount()
    open(client)
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: 'حفظ المسودة' }))
    await waitFor(() => expect(api.put).toHaveBeenCalled())
    const saved = api.put.mock.calls[0][1].content.articleContent.ar.articles
    expect(saved).toHaveLength(before + 1)
    expect(saved.at(-1)).toMatchObject({ topicId: 'who-is-jesus' })
    expect(Object.keys(saved.at(-1))).toEqual(expect.arrayContaining(['id', 'title', 'excerpt', 'content', 'image', 'topicId']))
    expect(api.post).not.toHaveBeenCalledWith('/admin/academy/website/content/publish')
  })

  it('shows only the articles of the opened topic, in the editing language', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
    expect(screen.getAllByText('ألوهية المسيح', { selector: 'summary span' })).toHaveLength(1)
    expect(screen.queryAllByText('الخادم الأمين في زمن متغير', { selector: 'summary span' })).toHaveLength(0)
    expect(screen.queryByLabelText('التصنيف')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'الإنجليزية' }))
    expect(screen.getByRole('heading', { name: 'Who Is Jesus?' })).toBeInTheDocument()
    expect(screen.queryAllByText('ألوهية المسيح', { selector: 'summary span' })).toHaveLength(0)
  })

  it('removing a topic keeps its articles under articles without a topic', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
    await user.click(screen.getByRole('button', { name: 'امسح الموضوع ده' }))
    await user.click(screen.getByRole('button', { name: /^مقالات من غير موضوع/ }))
    expect(screen.getAllByText('ألوهية المسيح', { selector: 'summary span' })).toHaveLength(1)
  })

  it('cannot remove a topic or an article while a picture is uploading', async () => {
    api.post.mockImplementation((url: string) => url.endsWith('/media') ? new Promise(() => undefined) : Promise.resolve({ data: { data: {} } }))
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
    await user.upload(screen.getAllByLabelText(/^تغيير الصورة/)[0], new File(['x'], 'a.png', { type: 'image/png' }))
    expect(screen.getByRole('button', { name: 'امسح الموضوع ده' })).toBeDisabled()
    for (const button of screen.getAllByRole('button', { name: /^حذف العنصر/, hidden: true })) expect(button).toBeDisabled()
  })

  it('says where a moved article went', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
    await user.selectOptions(screen.getAllByLabelText('الموضوع اللي المقال ده تحته', { selector: 'select' })[0], 'holy-spirit')
    expect(screen.getByText(/اتنقل المقال لموضوع: الروح القدس/)).toBeInTheDocument()
  })

  it('keeps the label of articles without a topic editable', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: 'الإنجليزية' }))
    await user.click(screen.getByRole('button', { name: /^مقالات من غير موضوع/ }))
    expect(screen.getAllByLabelText('التصنيف').length).toBeGreaterThan(0)
  })

  it('changes any picture from the page with all of them', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^كل صور الموقع/ }))
    const count = pictures(seed, 'ar', 'ar').reduce((total, group) => total + group.items.length, 0)
    expect(count).toBeGreaterThan(20)
    expect(screen.getAllByLabelText(/^تغيير الصورة/)).toHaveLength(count)
    api.post.mockResolvedValueOnce({ data: { data: { mediaUrl: 'https://example.org/logo.png' } } })
    await user.upload(screen.getByLabelText('تغيير الصورة: لوجو الأكاديمية'), new File(['x'], 'a.png', { type: 'image/png' }))
    await waitFor(() => expect(screen.getByRole('img', { name: 'لوجو الأكاديمية' })).toHaveAttribute('src', 'https://example.org/logo.png'))
  })

  it('keeps the cursor in place while typing in the middle of a text', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^من نحن/ }))
    const field = screen.getByLabelText<HTMLTextAreaElement>('عنوان من نحن')
    const before = field.value
    await user.type(field, 'أبج', { initialSelectionStart: 2, initialSelectionEnd: 2 })
    expect(field.value).toBe(`${before.slice(0, 2)}أبج${before.slice(2)}`)
    expect(field.selectionStart).toBe(5)
  })

  it('plans devotionals one day after the other', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('link', { name: /^التأمل اليومي/ }))
    const list = screen.getByRole('heading', { name: /^التأملات بالتاريخ/ }).closest('section')!
    const add = within(list).getByRole('button', { name: /إضافة عنصر/ })
    await user.click(add)
    await user.click(add)
    await user.click(screen.getByRole('button', { name: 'حفظ المسودة' }))
    await waitFor(() => expect(api.put).toHaveBeenCalled())
    const [first, second] = api.put.mock.calls[0][1].content.devotionals
    expect(Date.parse(second.day) - Date.parse(first.day)).toBe(86_400_000)
    expect(first.translations.ar).toEqual({ title: '', paragraphs: [], verse: '', reference: '' })
  })
})
