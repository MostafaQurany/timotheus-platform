import type { ReactNode } from 'react'
import { X } from 'lucide-react'

import { eventMessages } from '../../../i18n/messages'
import { useLocale } from '../../../i18n/use-locale'
import type { EventLanguage, EventLocalizedContent } from '../types'

const languageCodes: EventLanguage[] = ['en', 'ar', 'de']

export function FormModal({
  title,
  onClose,
  closeDisabled = false,
  children,
}: {
  title: string
  onClose: () => void
  closeDisabled?: boolean
  children: ReactNode
}) {
  const { locale } = useLocale()
  const labels = eventMessages[locale]
  return (
    <div className="events-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (!closeDisabled && event.target === event.currentTarget) onClose()
    }}>
      <section
        aria-labelledby="events-editor-title"
        aria-modal="true"
        className="events-editor"
        role="dialog"
      >
        <header className="events-editor-header">
          <h2 id="events-editor-title">{title}</h2>
          <button
            aria-label={labels.close}
            className="icon-button"
            disabled={closeDisabled}
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}

export function LocalizedFields({
  label,
  value,
  onChange,
  readOnly = false,
  required = false,
  multiline = false,
}: {
  label: string
  value: EventLocalizedContent
  onChange: (language: EventLanguage, text: string) => void
  readOnly?: boolean
  required?: boolean
  multiline?: boolean
}) {
  const { locale } = useLocale()
  const labels = eventMessages[locale]
  const languageLabel = (language: EventLanguage) =>
    labels[
      language === 'en'
        ? 'languageEn'
        : language === 'ar'
          ? 'languageAr'
          : 'languageDe'
    ]

  return (
    <fieldset className="events-localized-fields">
      <legend>{label}</legend>
      {languageCodes.map((language) => (
        <label className="events-field" key={language}>
          <span>{languageLabel(language)}</span>
          {multiline ? (
            <textarea
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              readOnly={readOnly}
              required={required}
              rows={3}
              value={value[language]}
              onChange={(event) => onChange(language, event.currentTarget.value)}
            />
          ) : (
            <input
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              readOnly={readOnly}
              required={required}
              value={value[language]}
              onChange={(event) => onChange(language, event.currentTarget.value)}
            />
          )}
        </label>
      ))}
    </fieldset>
  )
}
