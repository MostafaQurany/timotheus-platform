import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { academyApi, type AcademyCourseRow } from '../api/academy.api'
import { CoursesPanel } from './courses-panel'

vi.mock('../api/academy.api', () => ({
  academyApi: {
    listCourses: vi.fn(), listPrograms: vi.fn(), listTracks: vi.fn(), listLessons: vi.fn(), createCourse: vi.fn(),
    updateCourse: vi.fn(), setCourseStatus: vi.fn(), deleteCourse: vi.fn(), reorderLessons: vi.fn(),
  },
}))

const course = (id: string, title: string, status: AcademyCourseRow['status']): AcademyCourseRow => ({
  id, programId: 'p1', slug: id, displayOrder: 0, status, lessonCount: 2, publishedLessonCount: 1, createdAt: null, updatedAt: null,
  translations: [{ locale: 'en', title }, { locale: 'ar', title: `ع ${title}` }, { locale: 'de', title }],
})

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><LocaleProvider><CoursesPanel /></LocaleProvider></QueryClientProvider>)
}

describe('CoursesPanel', () => {
  beforeEach(() => {
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    vi.mocked(academyApi.listCourses).mockResolvedValue([course('greek', 'Greek', 'published'), course('hebrew', 'Hebrew', 'draft')])
    vi.mocked(academyApi.listPrograms).mockResolvedValue([{ id: 'p1', type: 'language_school', title: { en: 'Languages' }, description: {}, visibleOnWebsite: true, visibleOnMobile: true }])
    vi.mocked(academyApi.listTracks).mockResolvedValue([])
    vi.mocked(academyApi.listLessons).mockResolvedValue([])
  })
  afterEach(cleanup)

  it('finds courses in any language and by status', async () => {
    const user = userEvent.setup()
    renderPanel()
    await user.type(await screen.findByRole('searchbox'), 'ع gre')
    expect(screen.getByRole('button', { name: 'Greek' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hebrew' })).toBeNull()
    await user.click(screen.getByRole('button', { name: /^1Draft/ }))
    expect(screen.getByText('No course matches your search.')).toBeInTheDocument()
  })

  it('asks before publishing, and does not delete a published course', async () => {
    const user = userEvent.setup()
    renderPanel()
    expect(await screen.findByRole('button', { name: 'Delete: Greek' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Publish: Hebrew' }))
    expect(academyApi.setCourseStatus).not.toHaveBeenCalled()
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Publish' }))
    await waitFor(() => expect(academyApi.setCourseStatus).toHaveBeenCalledWith('hebrew', 'published'))
  })

  it('shows what is missing, then creates the course with an address from its English title', async () => {
    const user = userEvent.setup()
    vi.mocked(academyApi.createCourse).mockResolvedValue('greek')
    renderPanel()
    await user.click(await screen.findByRole('button', { name: 'New course' }))
    await user.type(screen.getByLabelText(/^Title/), 'New Testament: Part 1!')
    await user.click(screen.getByRole('button', { name: 'Create course' }))
    expect(academyApi.createCourse).not.toHaveBeenCalled()
    expect(screen.getByText('This field is required.')).toBeInTheDocument()
    await user.type(screen.getByLabelText(/^Title · Arabic/), 'العهد الجديد')
    await user.click(screen.getByRole('button', { name: /^German/ }))
    await user.type(screen.getByLabelText(/^Title · German/), 'Neues Testament')
    await user.click(screen.getByRole('button', { name: 'Create course' }))
    await waitFor(() => expect(academyApi.createCourse).toHaveBeenCalledWith(expect.objectContaining({ programId: 'p1', slug: 'new-testament-part-1', status: 'draft' })))
    expect(await screen.findByText('No lessons yet')).toBeInTheDocument()
  })

  it('saves the course promo, details and registration link', async () => {
    const user = userEvent.setup()
    vi.mocked(academyApi.updateCourse).mockResolvedValue(undefined)
    renderPanel()
    await user.click(await screen.findByRole('button', { name: 'Greek' }))
    await user.type(screen.getByLabelText(/^Duration/), '8 weeks')
    await user.type(screen.getByLabelText(/^What students will learn/), 'Read the alphabet{Enter}{Enter}Translate short verses')
    await user.type(screen.getByLabelText(/^Registration link/), 'https://forms.example.org/greek')
    await user.click(screen.getByRole('button', { name: 'Save course' }))
    await waitFor(() => expect(academyApi.updateCourse).toHaveBeenCalled())
    const saved = vi.mocked(academyApi.updateCourse).mock.calls[0][0]
    expect(saved.registrationUrl).toBe('https://forms.example.org/greek')
    const english = saved.translations.find((item) => item.locale === 'en')!
    expect(english.duration).toBe('8 weeks')
    expect(english.outcomes).toEqual(['Read the alphabet', 'Translate short verses'])
  })

  it('opens a course saved before the marketing fields existed', async () => {
    const user = userEvent.setup()
    renderPanel()
    await user.click(await screen.findByRole('button', { name: 'Greek' }))
    expect(screen.getByLabelText(/^Duration/)).toHaveValue('')
    expect(screen.getByLabelText(/^Registration link/)).toHaveValue('')
  })
})
