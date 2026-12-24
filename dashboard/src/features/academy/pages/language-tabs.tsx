import { useAcademyCopy } from '../academy-copy'

export const contentLanguages = ['ar', 'en', 'de'] as const
export type ContentLanguage = (typeof contentLanguages)[number]

/** One language at a time; a mark shows the languages that still miss required text. */
export function LanguageTabs({ value, onChange, missing }: { value: ContentLanguage; onChange: (value: ContentLanguage) => void; missing: (language: ContentLanguage) => boolean }) {
  const { t } = useAcademyCopy()
  return (
    <div className="language-tabs" role="group" aria-label={t('editingLanguage')}>
      {contentLanguages.map((language) => (
        <button key={language} type="button" aria-pressed={value === language} onClick={() => onChange(language)}>
          {t(language)}
          {missing(language) && <span className="language-missing" title={t('requiredField')}>*</span>}
        </button>
      ))}
    </div>
  )
}
