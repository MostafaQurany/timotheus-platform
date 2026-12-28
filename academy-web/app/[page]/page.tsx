import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { legalPages, legalTexts, legalUpdated, type LegalPage } from '../../src/legal-texts'
import type { Language } from '../../src/types/cms'
import { timotheus } from '../api/_shared/timotheus'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ page: string }>; searchParams: Promise<{ lang?: string }> }

const languages: Record<Language, string> = { ar: 'العربية', en: 'English', de: 'Deutsch' }
const updatedLabel: Record<Language, string> = { ar: 'آخر تحديث', en: 'Last updated', de: 'Stand' }
const homeLabel: Record<Language, string> = { ar: 'الصفحة الرئيسية', en: 'Home', de: 'Startseite' }

async function read({ params, searchParams }: PageProps) {
  const { page } = await params
  if (!(legalPages as readonly string[]).includes(page)) notFound()
  const { lang } = await searchParams
  const language: Language = lang === 'ar' || lang === 'de' ? lang : 'en'
  return { page: page as LegalPage, language, text: legalTexts[page as LegalPage][language] }
}

/** The contact details of the website dashboard, or the ones known at release time while the API is unavailable. */
async function contact() {
  const known = { email: 'tmaacademy787@gmail.com', whatsapp: '+49 176 45343254' }
  try {
    const response = await timotheus('academy/website/content')
    const info = response.ok ? (await response.json()).data?.contactInfo : null
    return { email: info?.emailAddress || known.email, whatsapp: info?.whatsappNumber || known.whatsapp }
  } catch {
    return known
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { page, text } = await read(props)
  return { title: text.title, description: text.intro, alternates: { canonical: `https://tma-academy.eu/${page}` } }
}

export default async function Page(props: PageProps) {
  const { page, language, text } = await read(props)
  const { email, whatsapp } = await contact()
  const links: Record<string, { href: string; label: string }> = {
    '{email}': { href: `mailto:${email}`, label: email },
    '{whatsapp}': { href: `https://wa.me/${whatsapp.replace(/\D/g, '')}`, label: whatsapp },
  }
  const withLinks = (value: string) =>
    value.split(/(\{email\}|\{whatsapp\})/).map((part, index) =>
      links[part] ? <a key={index} href={links[part].href} dir="ltr">{links[part].label}</a> : part)

  return (
    <main lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'} className="academy-catalog academy-legal">
      <div className="academy-container">
        <nav>
          <a href={`/?lang=${language}`}>{homeLabel[language]}</a>
          {legalPages.filter((other) => other !== page).map((other) => (
            <a key={other} href={`/${other}?lang=${language}`}>{legalTexts[other][language].title}</a>
          ))}
          <span>
            {(Object.keys(languages) as Language[]).filter((other) => other !== language).map((other) => (
              <a key={other} href={`/${page}?lang=${other}`} lang={other}>{languages[other]}</a>
            ))}
          </span>
        </nav>
        <h1>{text.title}</h1>
        <p><small>{updatedLabel[language]}: <time dateTime={legalUpdated} dir="ltr">{legalUpdated}</time></small></p>
        <p>{text.intro}</p>
        {text.sections.map((section) => (
          <section key={section.heading} id={section.id}>
            <h2>{section.heading}</h2>
            {section.body.map((block, index) => typeof block === 'string'
              ? <p key={index}>{withLinks(block)}</p>
              : <ul key={index}>{block.map((item) => <li key={item}>{withLinks(item)}</li>)}</ul>)}
          </section>
        ))}
      </div>
    </main>
  )
}
