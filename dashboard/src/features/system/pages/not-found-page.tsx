import { Link } from 'react-router-dom'

import { useLocale } from '../../../i18n/use-locale'

export function NotFoundPage() {
  const { direction, messages } = useLocale()

  return (
    <main className="setup-page" dir={direction}>
      <section className="setup-card" aria-labelledby="not-found-title">
        <p className="brand-name">{messages.brandName}</p>
        <h1 className="setup-title" id="not-found-title">
          {messages.notFoundTitle}
        </h1>
        <p className="setup-description">{messages.notFoundDescription}</p>
        <Link className="text-link" to="/">
          {messages.backToStart}
        </Link>
      </section>
    </main>
  )
}
