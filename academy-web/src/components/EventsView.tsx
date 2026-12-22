'use client'

import type { Language, TimotheusEvent } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'

export default function EventsView({
  events,
  language,
  onBackHome,
}: {
  events: TimotheusEvent[]
  language: Language
  onBackHome?: () => void
}) {
  const isAr = language === 'ar'
  const isDe = language === 'de'
  return (
    <section className="min-h-screen bg-soft-paper pb-20 pt-[88px] md:pt-[104px]">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        {onBackHome && (
          <button type="button" onClick={onBackHome} className="mb-5 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm text-ink">
            {isAr ? '← العودة للرئيسية' : isDe ? '← Zurück zur Startseite' : '← Back to Home'}
          </button>
        )}
        <div className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-gold">{isAr ? 'الأحداث والفعاليات' : isDe ? 'Veranstaltungen' : 'Events & Activities'}</p>
          <h1 className="mt-2 font-display text-4xl font-black text-ink">{isAr ? 'اللقاءات القادمة' : isDe ? 'Kommende Veranstaltungen' : 'Upcoming Events'}</h1>
        </div>

        {events.length === 0 ? (
          <p className="rounded-3xl border border-ink/10 bg-white p-10 text-center text-ink/60">
            {isAr ? 'سيتم نشر الأحداث الجديدة قريباً.' : isDe ? 'Neue Veranstaltungen werden bald veröffentlicht.' : 'New events will be published soon.'}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const copy = getLocalizedCopy(event, event.translations, language)
              return (
              <article key={event.id} className="overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white shadow-[0_12px_30px_rgba(11,37,74,.08)]">
                {event.videoUrl ? (
                  <video src={event.videoUrl} poster={event.image} controls className="h-52 w-full object-cover" />
                ) : (
                  <img src={event.image} alt={copy.title} className="h-52 w-full object-cover" />
                )}
                <div className="p-5">
                  <p className="text-sm font-bold text-gold">{copy.date}</p>
                  <h2 className="mt-2 font-display text-2xl font-black text-ink">{copy.title}</h2>
                  {copy.location && <p className="mt-2 text-sm text-ink/60">{copy.location}</p>}
                  <p className="mt-3 line-clamp-4 leading-relaxed text-ink/75">{copy.description}</p>
                  {event.link && (
                    <a href={event.link} target="_blank" rel="noreferrer" className="btn-gold mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-bold">
                      {isAr ? 'المزيد والتسجيل' : isDe ? 'Mehr erfahren & anmelden' : 'Learn more & register'}
                    </a>
                  )}
                </div>
              </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
