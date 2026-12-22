import { LoadingState } from './query-states'
import { useLocale } from '../../i18n/use-locale'

export function RouteHydrateFallback() {
  const { direction, messages } = useLocale()

  return (
    <main className="auth-page" dir={direction}>
      <LoadingState label={messages.loading} />
    </main>
  )
}
