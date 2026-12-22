import { Languages } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { env } from '../../../config/env'
import { useLocale } from '../../../i18n/use-locale'

export function SetupPage() {
  const { direction, locale, messages, setLocale } = useLocale()

  return (
    <main className="setup-page" dir={direction}>
      <Card className="setup-card" aria-labelledby="setup-title">
        <header className="setup-header">
          <p className="brand-name">{messages.brandName}</p>
          <Button
            type="button"
            variant="secondary"
            className="language-toggle"
            aria-label={
              locale === 'en' ? 'Switch language to Arabic' : 'Switch language to English'
            }
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
          >
            <Languages aria-hidden="true" size={16} />
            <span>{messages.languageButton}</span>
          </Button>
        </header>

        <p className="setup-eyebrow">
          <span className="status-dot" aria-hidden="true" />
          {messages.foundationLabel}
        </p>
        <h1 className="setup-title" id="setup-title">
          {messages.heading}
        </h1>
        <p className="setup-description">{messages.description}</p>

        <aside className="integration-notice" aria-labelledby="integration-title">
          <h2 id="integration-title">{messages.integrationTitle}</h2>
          <p>{messages.integrationDescription}</p>
          <p>{messages.integrationReminder}</p>
        </aside>

        <footer className="setup-footer">
          {messages.apiBaseLabel}: <code>{env.apiBaseUrl}</code>
        </footer>
        <Link className="button button--primary setup-login-link" to="/login">
          {messages.loginAction}
        </Link>
      </Card>
    </main>
  )
}
