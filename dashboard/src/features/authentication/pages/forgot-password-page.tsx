import { Link } from 'react-router-dom'

import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'

export function ForgotPasswordPage() {
  const { direction, messages } = useLocale()

  return (
    <main className="auth-page" dir={direction}>
      <Card className="auth-card">
        <Link className="auth-brand" to="/">
          {messages.brandName}
        </Link>
        <h1 className="auth-title">{messages.forgotPassword}</h1>
        <p className="setup-description" role="status">
          {messages.recoveryUnavailable}
        </p>
        <Link className="text-link" to="/login">
          {messages.loginAction}
        </Link>
      </Card>
    </main>
  )
}
