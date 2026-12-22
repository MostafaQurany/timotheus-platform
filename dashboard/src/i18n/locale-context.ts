import { createContext } from 'react'

import { messages, type Locale } from './messages'

export type LocaleContextValue = {
  locale: Locale
  direction: 'ltr' | 'rtl'
  messages: (typeof messages)[Locale]
  setLocale: (locale: Locale) => void
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)
