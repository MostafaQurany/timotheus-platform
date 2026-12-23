import { render, screen } from '@testing-library/react'
import { cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { LocaleProvider } from '../../../i18n/locale-provider'
import { SetupPage } from './setup-page'

describe('SetupPage', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem('friends-of-timothy-admin-language', 'en')
  })

  it('explains that admin access is provisioned by a backend administrator', () => {
    render(
      <MemoryRouter>
        <LocaleProvider>
          <SetupPage />
        </LocaleProvider>
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'A clear view of the work ahead.',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Admin accounts are not created by this frontend',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Sign in' }),
    ).toBeInTheDocument()
  })

  it('switches to Arabic, applies RTL, and persists the selection', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <LocaleProvider>
          <SetupPage />
        </LocaleProvider>
      </MemoryRouter>,
    )

    await user.click(
      screen.getByRole('button', { name: 'Switch language to Arabic' }),
    )

    expect(
      screen.getByRole('heading', { name: 'رؤية واضحة لما سنبنيه.' }),
    ).toBeInTheDocument()
    expect(document.documentElement.dir).toBe('rtl')
    expect(
      window.localStorage.getItem('friends-of-timothy-admin-language'),
    ).toBe('ar')
  })
})
