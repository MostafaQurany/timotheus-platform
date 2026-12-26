import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { academyApi } from '../api/academy.api'
import { ProgramsPanel } from './programs-panel'

vi.mock('../api/academy.api', () => ({
  academyApi: { listPrograms: vi.fn(), listCourses: vi.fn(), updateProgram: vi.fn(), updateProgramVisibility: vi.fn(), uploadCover: vi.fn() },
}))

const program = {
  id: 'p1', type: 'language_school', title: { en: 'Languages', ar: 'اللغات', de: 'Sprachen' }, description: { en: 'Intro', ar: '', de: '' },
  coverImageUrl: null, visibleOnWebsite: true, visibleOnMobile: true,
}

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><LocaleProvider><ProgramsPanel area="app" /></LocaleProvider></QueryClientProvider>)
}

describe('ProgramsPanel', () => {
  beforeEach(() => {
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
    vi.resetAllMocks()
    vi.mocked(academyApi.listPrograms).mockResolvedValue([program])
    vi.mocked(academyApi.listCourses).mockResolvedValue([])
    vi.mocked(academyApi.uploadCover).mockResolvedValue('http://localhost:3000/api/v1/academy/website/files/bg.jpg')
  })
  afterEach(cleanup)

  it('uploads a background picture and saves it with the program', async () => {
    const user = userEvent.setup()
    renderPanel()
    await user.click(await screen.findByRole('button', { name: 'Edit: Languages' }))
    await user.upload(screen.getByLabelText('Background picture'), new File(['x'], 'bg.jpg', { type: 'image/jpeg' }))
    expect(await screen.findByRole('img', { name: 'Background picture' })).toHaveAttribute('src', 'http://localhost:3000/api/v1/academy/website/files/bg.jpg')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(academyApi.updateProgram).toHaveBeenCalledWith('p1', expect.objectContaining({
      coverImageUrl: 'http://localhost:3000/api/v1/academy/website/files/bg.jpg',
    })))
  })
})
