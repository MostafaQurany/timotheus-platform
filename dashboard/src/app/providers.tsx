import type { PropsWithChildren } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

import { queryClient } from './query-client'
import { AdminAuthProvider } from '../features/authentication/auth-provider'
import { LocaleProvider } from '../i18n/locale-provider'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <AdminAuthProvider>
          {children}
          <Toaster position="top-center" richColors />
        </AdminAuthProvider>
      </LocaleProvider>
    </QueryClientProvider>
  )
}
