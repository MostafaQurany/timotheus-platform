import { useState } from 'react'
import { ChevronDown, Globe, Languages, LogOut, Menu, Smartphone, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useAreas } from '../../app/areas'
import { useLocale } from '../../i18n/use-locale'
import { useAdminAuth } from '../../features/authentication/use-admin-auth'
import { Button } from '../ui/button'

export function AdminLayout() {
  const { admin, signOut } = useAdminAuth()
  const { direction, locale, messages, setLocale } = useLocale()
  const { area, pages, text } = useAreas()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const page = [...pages].reverse().find(({ to }) => location.pathname === to || location.pathname.startsWith(`${to}/`))
  const pageTitle = /\/users\/./.test(location.pathname) ? messages.userDetails : page?.label

  const handleLogout = async () => {
    const remoteLogoutSucceeded = await signOut()
    navigate('/login', { replace: true })
    if (!remoteLogoutSucceeded) {
      toast.warning(messages.logoutWarning)
    }
  }

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="admin-shell" dir={direction}>
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label={messages.closeNavigation}
          onClick={closeSidebar}
        />
      )}

      <aside className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="sidebar-brand">
          <span>{messages.brandName}</span>
          <button
            className="icon-button sidebar-close"
            type="button"
            aria-label={messages.closeNavigation}
            onClick={closeSidebar}
          >
            <X size={19} />
          </button>
        </div>

        <nav className="area-switch" aria-label={text('switchLabel')}>
          <Link to="/app" aria-current={area === 'app' ? 'true' : undefined} onClick={closeSidebar}>
            <Smartphone aria-hidden="true" size={16} />
            {text('app')}
          </Link>
          <Link to="/website" aria-current={area === 'website' ? 'true' : undefined} onClick={closeSidebar}>
            <Globe aria-hidden="true" size={16} />
            {text('website')}
          </Link>
        </nav>

        <nav
          className="sidebar-navigation"
          aria-label={messages.mainNavigation}
        >
          {pages.map(({ to, label, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' is-active' : ''}`
              }
              end={to === `/${area}`}
              key={to}
              onClick={closeSidebar}
              to={to}
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-privacy-note">{messages.integrationReminder}</p>
          <Button
            className="sidebar-logout"
            variant="secondary"
            type="button"
            onClick={() => void handleLogout()}
          >
            <LogOut aria-hidden="true" size={17} />
            <span>{messages.logout}</span>
          </Button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="topbar">
          <div className="topbar-title-group">
            <button
              className="icon-button mobile-menu"
              type="button"
              aria-label={messages.openNavigation}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="topbar-eyebrow">{text(area === 'app' ? 'appTitle' : 'websiteTitle')}</p>
              <h1 className="topbar-title">{pageTitle}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <Button
              className="topbar-language"
              variant="secondary"
              type="button"
              onClick={() =>
                setLocale(
                  locale === 'en' ? 'ar' : locale === 'ar' ? 'de' : 'en',
                )
              }
              aria-label={
                locale === 'en'
                  ? messages.switchToArabic
                  : locale === 'ar'
                    ? messages.switchToGerman
                    : messages.switchToEnglish
              }
            >
              <Languages aria-hidden="true" size={17} />
              <span>
                {locale === 'en'
                  ? 'العربية'
                  : locale === 'ar'
                    ? 'Deutsch'
                    : 'English'}
              </span>
            </Button>

            <div className="profile-menu">
              <button
                className="profile-trigger"
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <span className="profile-avatar" aria-hidden="true">
                  {admin?.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="profile-copy">
                  <strong>{admin?.fullName}</strong>
                  <small>{messages.profile}</small>
                </span>
                <ChevronDown aria-hidden="true" size={16} />
              </button>
              {profileOpen && (
                <div className="profile-popover" role="menu">
                  <p>{admin?.email}</p>
                  <Button
                    className="popover-logout"
                    variant="secondary"
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut aria-hidden="true" size={16} />
                    {messages.logout}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="admin-content">
          {/* Both dashboards reuse some pages: the key starts them fresh after a switch. */}
          <Outlet key={area} />
        </main>
      </div>
    </div>
  )
}
