import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { OpenHeavensPage } from './open-heavens-page'

const apiMocks = vi.hoisted(() => ({
  overview: vi.fn(),
  schedules: vi.fn(),
  groups: vi.fn(),
  meetings: vi.fn(),
  createMeeting: vi.fn(),
  createSchedule: vi.fn(),
  updateSchedule: vi.fn(),
}))

vi.mock('../api/open-heavens.api', () => ({
  openHeavensApi: apiMocks,
}))

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <OpenHeavensPage />
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('OpenHeavensPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    apiMocks.overview.mockResolvedValue({
      totalPrayerSchedules: 0,
      publishedSchedules: 0,
      hiddenSchedules: 0,
      totalPrayerGroups: 0,
      publishedGroups: 0,
      totalPrayerMeetings: 0,
      upcomingMeetings: 0,
    })
    apiMocks.schedules.mockResolvedValue([])
    apiMocks.groups.mockResolvedValue([])
    apiMocks.meetings.mockResolvedValue([])
    apiMocks.createMeeting.mockResolvedValue({})
  })

  afterEach(cleanup)

  it('saves a meeting registration or Zoom URL from the dashboard form', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Prayer Meetings' }))
    await user.click(screen.getByRole('button', { name: 'Create' }))

    await user.type(screen.getByLabelText(/Title \(EN/), 'Community prayer')
    await user.type(screen.getByLabelText('Meeting date'), '2026-12-10')
    await user.type(screen.getByLabelText('Start time'), '19:00')
    await user.type(
      screen.getByLabelText('Zoom / registration link'),
      'https://zoom.us/j/123456789',
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      expect(apiMocks.createMeeting).toHaveBeenCalledWith(
        expect.objectContaining({
          meetingDate: '2026-12-10',
          startTime: '19:00',
          meetingLink: 'https://zoom.us/j/123456789',
          title: expect.objectContaining({ en: 'Community prayer' }),
        }),
      )
    })
  })

  it('sends the time zone shown in the form when a prayer schedule is added', async () => {
    const user = userEvent.setup()
    apiMocks.createSchedule.mockResolvedValue({})
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Prayer Schedules' }))
    await user.click(screen.getByRole('button', { name: 'Create' }))
    await user.type(screen.getByLabelText(/Title \(EN/), 'Friday prayer')
    await user.type(screen.getByLabelText('Prayer day'), 'Friday')
    await user.type(screen.getByLabelText('Prayer time'), '19:00')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(apiMocks.createSchedule).toHaveBeenCalledWith(
      expect.objectContaining({ timezone: 'Africa/Cairo', prayerDay: 'Friday' }),
    ))
  })

  it('edits a schedule without sending the fields the API refuses', async () => {
    const user = userEvent.setup()
    apiMocks.updateSchedule.mockResolvedValue({})
    apiMocks.schedules.mockResolvedValue([{
      id: 'schedule-1', title: { en: 'Friday prayer' }, description: null, prayerDay: 'Friday', prayerTime: '19:00:00',
      timezone: 'Europe/Berlin', location: null, meetingLink: null, instructions: null, displayOrder: 1, status: 'DRAFT',
      createdBy: 'admin-1', updatedBy: 'admin-1', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    }])
    renderPage()

    await user.click(await screen.findByRole('button', { name: 'Prayer Schedules' }))
    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(apiMocks.updateSchedule).toHaveBeenCalled())
    expect(Object.keys(apiMocks.updateSchedule.mock.calls[0][1]).sort()).toEqual([
      'description', 'displayOrder', 'instructions', 'location', 'meetingLink', 'prayerDay', 'prayerTime', 'status', 'timezone', 'title',
    ])
    expect(apiMocks.updateSchedule.mock.calls[0][1].timezone).toBe('Europe/Berlin')
  })
})
