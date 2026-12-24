import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { eventCoveragesApi, eventMediaApi, eventsApi } from '../api/events.api'
import type {
  Event,
  EventCoverage,
  EventsPage,
  EventCoveragesPage,
} from '../types'
import { EventsPage as EventsPageComponent } from './events-page'

vi.mock('../api/events.api', () => ({
  eventsApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
  },
  eventCoveragesApi: {
    list: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    addMedia: vi.fn(),
    updateMedia: vi.fn(),
    removeMedia: vi.fn(),
    publish: vi.fn(),
    unpublish: vi.fn(),
  },
  eventMediaApi: { upload: vi.fn() },
}))

const event: Event = {
  id: 'event-1',
  title: { en: 'Spring retreat', ar: 'خلوة الربيع', de: 'Frühjahrsfreizeit' },
  description: { en: 'Details', ar: 'تفاصيل', de: 'Einzelheiten' },
  shortDescription: { en: 'Retreat', ar: 'خلوة', de: 'Freizeit' },
  coverImage: 'https://example.org/cover.jpg',
  category: 'Retreat',
  startAt: '2026-04-10T09:00:00.000Z',
  endAt: '2026-04-11T15:00:00.000Z',
  location: null,
  registrationUrl: null,
  additionalInfo: null,
  status: 'published',
  createdBy: 'admin-1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const coverage: EventCoverage = {
  id: 'coverage-1',
  eventId: event.id,
  event: { id: event.id, title: event.title },
  title: { en: 'Retreat coverage', ar: 'تغطية الخلوة', de: 'Freizeitbericht' },
  description: { en: 'Photos', ar: 'صور', de: 'Fotos' },
  status: 'draft',
  mediaCount: 1,
  createdBy: 'admin-1',
  createdAt: '2026-01-02T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
}

function renderPage(area: 'app' | 'website' = 'app') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <EventsPageComponent area={area} />
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('EventsPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    vi.mocked(eventsApi.list).mockImplementation(async (query) => {
      const total = query.status === 'draft' ? 2 : query.type === 'upcoming' ? 3 : 1
      return {
        data: [event],
        meta: { page: 1, limit: query.limit, total, totalPages: 1 },
      } satisfies EventsPage
    })
    vi.mocked(eventCoveragesApi.list).mockResolvedValue({
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
    } satisfies EventCoveragesPage)
  })

  afterEach(cleanup)

  it('shows event overview metrics and opens the localized event details', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(await screen.findByText('Spring retreat')).toBeInTheDocument()
    expect(screen.getByText('Total events')).toBeInTheDocument()
    expect(screen.getByText('Upcoming events')).toBeInTheDocument()
    expect(screen.getByText('3', { selector: 'strong' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'View: Spring retreat' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Event details')
    expect(screen.getByDisplayValue('Details')).toBeInTheDocument()
  })

  it('updates scalar event fields without retaining a cleared event target', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Add event' }))

    const categoryInput = screen.getByLabelText('Category')
    await user.type(categoryInput, 'Retreat')
    expect(categoryInput).toHaveValue('Retreat')

    const registrationInput = screen.getByLabelText('External registration URL')
    await user.type(registrationInput, 'https://example.org/register')
    expect(registrationInput).toHaveValue('https://example.org/register')

    const coverInput = screen.getByLabelText('Cover image')
    await user.type(coverInput, 'https://example.org/cover.jpg')
    expect(coverInput).toHaveValue('https://example.org/cover.jpg')
  })

  it('keeps the website events separate and warns before removing a shared one', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderPage('website')

    expect(await screen.findByText('Also shown on the app')).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Coverage' })).not.toBeInTheDocument()
    expect(eventsApi.list).toHaveBeenCalledWith(expect.objectContaining({ page: 1, limit: 20, channel: 'website' }))
    await user.click(screen.getByRole('button', { name: 'Delete: Spring retreat' }))
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('disappear from both'))
    expect(eventsApi.remove).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Add event' }))
    expect(screen.getByRole('checkbox', { name: 'Website' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Mobile app' })).not.toBeChecked()
    confirm.mockRestore()
  })

  it('loads coverage management when its tab is selected', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(await screen.findByRole('tab', { name: 'Coverage' }))
    expect(await screen.findByText('No coverage found')).toBeInTheDocument()
    await waitFor(() => {
      expect(eventCoveragesApi.list).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, limit: 20 }),
      )
    })
  })

  it('loads coverage media before showing its details', async () => {
    const user = userEvent.setup()
    vi.mocked(eventCoveragesApi.list).mockResolvedValue({
      data: [coverage],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    })
    vi.mocked(eventCoveragesApi.getById).mockResolvedValue({
      ...coverage,
      media: [{
        id: 'media-1',
        mediaType: 'image',
        mediaUrl: 'https://example.org/photo.jpg',
        thumbnailUrl: null,
        sortOrder: 0,
        createdAt: '2026-01-02T00:00:00.000Z',
      }],
    })
    renderPage()

    await user.click(await screen.findByRole('tab', { name: 'Coverage' }))
    await user.click(
      await screen.findByRole('button', { name: 'View: Retreat coverage' }),
    )

    expect(await screen.findByRole('link', { name: 'Image' })).toHaveAttribute(
      'href',
      'https://example.org/photo.jpg',
    )
    expect(eventCoveragesApi.getById).toHaveBeenCalledWith('coverage-1')
  })

  it('uses German labels and localized event content when German is selected', async () => {
    window.localStorage.setItem('friends-of-timothy-admin-language', 'de')
    renderPage()

    expect(await screen.findByText('Frühjahrsfreizeit')).toBeInTheDocument()
    expect(screen.getAllByText('Veranstaltungen').length).toBeGreaterThan(0)
    expect(document.documentElement.lang).toBe('de')
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('uploads a cover image from the device and saves the returned URL', async () => {
    const user = userEvent.setup()
    vi.mocked(eventMediaApi.upload).mockResolvedValue({
      mediaUrl: 'https://api.example.org/uploads/events/cover.png',
      thumbnailUrl: null,
    })
    vi.mocked(eventsApi.create).mockResolvedValue(event)
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Add event' }))
    const coverFile = new File(['image'], 'cover.png', { type: 'image/png' })
    await user.upload(screen.getByLabelText('Upload cover image'), coverFile)

    await waitFor(() => {
      expect(eventMediaApi.upload).toHaveBeenCalledWith(
        coverFile,
        expect.anything(),
      )
      expect(screen.getByRole('img', { name: 'Cover image' })).toHaveAttribute(
        'src',
        'https://api.example.org/uploads/events/cover.png',
      )
    })

    await user.click(screen.getByRole('button', { name: 'Save as draft' }))
    await waitFor(() => {
      expect(eventsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          coverImage: 'https://api.example.org/uploads/events/cover.png',
        }),
      )
    })
  })

  it('saves an event draft that has no dates or cover yet', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsApi.create).mockResolvedValue(event)
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Add event' }))
    await user.click(screen.getByRole('button', { name: 'Save as draft' }))

    await waitFor(() => expect(eventsApi.create).toHaveBeenCalledWith(
      expect.objectContaining({ startAt: null, endAt: null, coverImage: null }),
    ))
  })
})
