import { Globe, Smartphone } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { useAreas } from '../../../app/areas'
import { Button } from '../../../components/ui/button'
import { useLocale } from '../../../i18n/use-locale'
import { useAdminAuth } from '../../authentication/use-admin-auth'

export function ChooseAreaPage() {
  const { direction, messages } = useLocale()
  const { signOut } = useAdminAuth()
  const { text } = useAreas()
  const navigate = useNavigate()

  return (
    <main className="setup-page" dir={direction}>
      <section className="setup-card" aria-labelledby="choose-area-title">
        <p className="brand-name">{messages.brandName}</p>
        <h1 className="auth-title" id="choose-area-title">{text('chooseTitle')}</h1>
        <p className="auth-description">{text('chooseHint')}</p>
        <div className="area-choices">
          <Link className="area-choice" to="/app">
            <Smartphone aria-hidden="true" size={30} />
            <strong>{text('appTitle')}</strong>
            <span>{text('appHint')}</span>
          </Link>
          <Link className="area-choice" to="/website">
            <Globe aria-hidden="true" size={30} />
            <strong>{text('websiteTitle')}</strong>
            <span>{text('websiteHint')}</span>
          </Link>
        </div>
        <Button type="button" variant="secondary" onClick={() => void signOut().then(() => navigate('/login', { replace: true }))}>{messages.logout}</Button>
      </section>
    </main>
  )
}
