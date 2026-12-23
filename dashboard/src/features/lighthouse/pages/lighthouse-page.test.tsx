import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import type { LighthouseLink } from '../types'
import { LighthousePage } from './lighthouse-page'

const apiMocks = vi.hoisted(() => ({
  list: vi.fn(),
  uploadImage: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  publish: vi.fn(),
  unpublish: vi.fn(),
  remove: vi.fn(),
}))

vi.mock('../api/lighthouse.api', () => ({
  lighthouseApi: apiMocks,
}))

const link: LighthouseLink = {
  id: 'link-1',
  title: {
    en: 'Church information',
    ar: 'معلومات الكنيسة',
    de: 'Kircheninformationen',
  },
  description: null,
  icon: null,
  imageUrl: null,
  destinationUrl: 'https://example.org',
  sortOrder: 1,
  status: 'published',
  createdBy: 'admin-1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <LighthousePage />
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('LighthousePage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    apiMocks.list.mockResolvedValue({
      data: [link],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('lists links and creates drafts with entered link details', async () => {
    const user = userEvent.setup()
    apiMocks.create.mockResolvedValue({ ...link, id: 'link-2', status: 'draft' })
    renderPage()

    expect(await screen.findByText('Church information')).toBeInTheDocument()
    expect(screen.getByText('Published')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add link' }))
    const destinationInput = screen.getByLabelText('Destination URL')
    await user.click(destinationInput)
    await user.paste('https://new-example.org')
    await user.type(screen.getByLabelText('Image URL'), 'https://image.example.org/photo.png')
    await user.type(screen.getByLabelText('Icon name'), 'book')
    await user.clear(screen.getByLabelText('Display order'))
    await user.type(screen.getByLabelText('Display order'), '4')
    await user.click(screen.getByRole('button', { name: 'Save draft' }))

    await waitFor(() => {
      expect(apiMocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: { en: '', ar: '', de: '' },
          destinationUrl: 'https://new-example.org',
          imageUrl: 'https://image.example.org/photo.png',
          icon: 'book',
          sortOrder: 4,
        }),
      )
    })
  })

  it('uploads a local image and saves the returned image URL with the link', async () => {
    const user = userEvent.setup()
    apiMocks.uploadImage.mockResolvedValue({
      imageUrl: 'https://api.example.org/uploads/lighthouse/photo.png',
    })
    apiMocks.create.mockResolvedValue({ ...link, id: 'link-2', status: 'draft' })
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Add link' }))
    const imageFile = new File(['image'], 'photo.png', { type: 'image/png' })
    await user.upload(
      screen.getByLabelText('Upload image from device'),
      imageFile,
    )

    await waitFor(() => {
      expect(apiMocks.uploadImage).toHaveBeenCalledWith(
        imageFile,
        expect.anything(),
      )
      expect(screen.getByLabelText('Image URL')).toHaveValue(
        'https://api.example.org/uploads/lighthouse/photo.png',
      )
    })

    await user.click(screen.getByRole('button', { name: 'Save draft' }))
    await waitFor(() => {
      expect(apiMocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          imageUrl: 'https://api.example.org/uploads/lighthouse/photo.png',
        }),
      )
    })
  })
})
