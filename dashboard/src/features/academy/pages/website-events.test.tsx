import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { WebsiteEventsPage } from './website-events'

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }))
vi.mock('../../../lib/axios', () => ({ apiClient: api }))
const base = '/admin/academy/website/events'
const words = (en: string) => ({ en, ar: en, de: en })
const event = { id: 'e1', status: 'published', title: words('Retreat'), description: words(''), location: words('Haiger'), dateText: words('Spring'), startAt: null, endAt: null, image: null, videoUrl: null, link: null }

describe('WebsiteEventsPage', () => {
  beforeEach(() => {
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    api.get.mockResolvedValue({ data: { data: [event] } })
    api.post.mockResolvedValue({ data: { data: { ...event, id: 'e2', status: 'draft' } } })
    api.put.mockResolvedValue({ data: { data: event } })
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><LocaleProvider><MemoryRouter><WebsiteEventsPage /></MemoryRouter></LocaleProvider></QueryClientProvider>)
  })
  afterEach(cleanup)

  it('adds and publishes an event through the API of the website', async () => {
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Add event' }))
    await user.type(within(screen.getByRole('dialog')).getAllByLabelText('English')[0], 'New day')
    await user.click(screen.getByRole('button', { name: 'Save and publish' }))
    await waitFor(() => expect(api.post).toHaveBeenCalledWith(`${base}/e2/publish`))
    expect(api.post).toHaveBeenCalledWith(base, expect.objectContaining({ title: { en: 'New day', ar: '', de: '' }, startAt: null, image: null }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('does not add the event twice when only publishing is refused', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { data: { ...event, id: 'e2', status: 'draft' } } }).mockRejectedValueOnce(new Error('refused'))
    await user.click(await screen.findByRole('button', { name: 'Add event' }))
    await user.click(screen.getByRole('button', { name: 'Save and publish' }))
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(2))
    await user.click(screen.getByRole('button', { name: 'Save and publish' }))
    await waitFor(() => expect(api.put).toHaveBeenCalledWith(`${base}/e2`, expect.anything()))
    expect(api.post.mock.calls.filter(([url]) => url === base)).toHaveLength(1)
  })
})
