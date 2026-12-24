import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import {
  homePromoApi,
  type HomePromoConfiguration,
} from '../api/home-promo.api'
import { HomePromoPage } from './home-promo-page'

vi.mock('../api/home-promo.api', () => ({
  homePromoApi: {
    get: vi.fn(),
    save: vi.fn(),
    uploadVideo: vi.fn(),
    uploadThumbnail: vi.fn(),
  },
}))

const config: HomePromoConfiguration = {
  id: 'academy-promo',
  title: { en: 'Discover the academy', ar: 'اكتشف الأكاديمية', de: 'Akademie' },
  subtitle: { en: 'From academy', ar: 'من الأكاديمية', de: 'Akademie' },
  sourceText: { en: 'Promo video', ar: 'فيديو تعريفي', de: 'Promo' },
  videoUrl: 'https://example.org/promo.mp4',
  thumbnailUrl: null,
  academyLinkUrl: null,
  isEnabled: true,
  updatedAt: '2026-01-01T00:00:00.000Z',
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <HomePromoPage />
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('HomePromoPage', () => {
  beforeEach(() => {
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    vi.mocked(homePromoApi.get).mockResolvedValue(config)
    vi.mocked(homePromoApi.save).mockResolvedValue(config)
  })

  afterEach(cleanup)

  it('saves the dashboard-managed academy link', async () => {
    const user = userEvent.setup()
    renderPage()

    const academyLink = await screen.findByLabelText(
      'Academy link (website or Facebook)',
    )
    await user.type(academyLink, 'https://facebook.com/timotheusacademy')
    await user.click(screen.getByRole('button', { name: 'Save promo settings' }))

    await waitFor(() => {
      expect(homePromoApi.save).toHaveBeenCalledWith({
        title: config.title,
        subtitle: config.subtitle,
        sourceText: config.sourceText,
        videoUrl: config.videoUrl,
        thumbnailUrl: config.thumbnailUrl,
        academyLinkUrl: 'https://facebook.com/timotheusacademy',
        isEnabled: config.isEnabled,
      })
    })
    expect(screen.getByText('Cover image')).toBeInTheDocument()
    expect(screen.getByText('Upload cover image')).toBeInTheDocument()
  })

  it('switches the card off', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(await screen.findByRole('checkbox'))
    expect(screen.getByRole('checkbox')).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save promo settings' }))

    await waitFor(() => expect(homePromoApi.save).toHaveBeenCalledWith(expect.objectContaining({ isEnabled: false })))
  })
})
