import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { academyDefaultContent } from '../../../../../src/database/seeds/academy-default-content'
import { LocaleProvider } from '../../../i18n/locale-provider'
import { getIn, journeyStep, parts, setIn } from '../website-parts'
import { WebsiteManager } from './website-manager'

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() }))
vi.mock('../../../lib/axios', () => ({ apiClient: api }))

const seed = academyDefaultContent as unknown as Record<string, unknown>
function open(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return { client, ...render(<QueryClientProvider client={client}><LocaleProvider><MemoryRouter><WebsiteManager view="content" /></MemoryRouter></LocaleProvider></QueryClientProvider>) }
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
    await user.click(await screen.findByRole('button', { name: /أول الصفحة الرئيسية/ }))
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
      await user.click(await screen.findByRole('button', { name: new RegExp(`^${part.title[1]}`) }))
      for (const language of ['الإنجليزية', 'الألمانية', 'العربية']) await user.click(screen.getByRole('button', { name: language }))
      for (const field of part.fields.filter(item => item.path.startsWith('siteImages.'))) expect(screen.getAllByLabelText(/^تغيير الصورة/).length, field.path).toBeGreaterThan(0)
      await user.click(screen.getByRole('button', { name: 'كل أجزاء الموقع' }))
    }
    expect(api.put).not.toHaveBeenCalled()
  }, 30_000)

  it('offers a picture for each of the four journey steps', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: /^خطوات الرحلة/ }))
    expect(screen.getAllByLabelText('تغيير الصورة: الصورة')).toHaveLength(4)
  })

  it('adds an article with every field and keeps unsaved work after leaving the page', async () => {
    const user = userEvent.setup()
    const { client, unmount } = open()
    await user.click(await screen.findByRole('button', { name: /^المقالات/ }))
    const count = academyDefaultContent.articleContent.ar.articles.length
    const list = screen.getByRole('heading', { name: new RegExp(`^المقالات \\(${count}\\)`) }).closest('section')!
    await user.click(within(list).getByRole('button', { name: /إضافة عنصر/ }))
    unmount()
    open(client)
    await user.click(await screen.findByRole('button', { name: /^المقالات/ }))
    await user.click(screen.getByRole('button', { name: 'حفظ المسودة' }))
    await waitFor(() => expect(api.put).toHaveBeenCalled())
    const added = api.put.mock.calls[0][1].content.articleContent.ar.articles
    expect(added).toHaveLength(count + 1)
    expect(Object.keys(added.at(-1))).toEqual(expect.arrayContaining(['id', 'title', 'excerpt', 'content', 'image', 'topicId']))
    expect(api.post).not.toHaveBeenCalledWith('/admin/academy/website/content/publish')
  })
})
