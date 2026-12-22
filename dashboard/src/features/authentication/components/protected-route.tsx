import { Navigate, Outlet } from 'react-router-dom'

import { Button } from '../../../components/ui/button'
import { useLocale } from '../../../i18n/use-locale'
import { useAdminAuth } from '../use-admin-auth'

export function ProtectedRoute() {
  const { status, restoreSession } = useAdminAuth()
  const { direction, messages } = useLocale()

  if (status === 'checking') {
    return (
      <main className="auth-page" dir={direction}>
        <p role="status">{messages.sessionChecking}</p>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="auth-page" dir={direction}>
        <section className="auth-card">
          <p role="alert">{messages.sessionError}</p>
          <Button type="button" onClick={() => void restoreSession()}>
            {messages.retry}
          </Button>
        </section>
      </main>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
