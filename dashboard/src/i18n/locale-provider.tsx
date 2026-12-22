import {
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'

import { messages, type Locale } from './messages'
import { LocaleContext } from './locale-context'

const localeStorageKey = 'friends-of-timothy-admin-locale'

function getInitialLocale(): Locale {
  const savedLocale = window.localStorage.getItem(localeStorageKey)
  if (savedLocale === 'ar' || savedLocale === 'de' || savedLocale === 'en') {
    return savedLocale
  }
  const browserLanguage = navigator.language.toLowerCase()
  if (browserLanguage.startsWith('ar')) return 'ar'
  return browserLanguage.startsWith('de') ? 'de' : 'en'
}

export function LocaleProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)
  const direction: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = direction
    window.localStorage.setItem(localeStorageKey, locale)
  }, [direction, locale])

  const value = useMemo(
    () => ({
      locale,
      direction,
      messages: messages[locale],
      setLocale: setLocaleState,
    }),
    [direction, locale],
  )

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  )
}
