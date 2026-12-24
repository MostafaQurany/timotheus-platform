import type { PropsWithChildren } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

import { queryClient } from './query-client'
import { AdminAuthProvider } from '../features/authentication/auth-provider'
import { LocaleProvider } from '../i18n/locale-provider'
import { useLocale } from '../i18n/use-locale'

function AppToaster() {
  const { direction } = useLocale()
  return <Toaster position="top-center" richColors closeButton dir={direction} toastOptions={{ duration: 7000 }} />
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <AdminAuthProvider>
          {children}
          <AppToaster />
        </AdminAuthProvider>
      </LocaleProvider>
    </QueryClientProvider>
  )
}
