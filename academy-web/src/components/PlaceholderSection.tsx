'use client'

import type { Language } from '@/types/cms'

export default function PlaceholderSection({
  title,
  subtitle,
  description,
  image,
  language,
  onBackHome,
}: {
  title: string
  subtitle: string
  description: string
  image: string
  language: Language
  onBackHome?: () => void
}) {
  const isAr = language === 'ar'

  return (
    <section className="bg-soft-paper min-h-screen pb-20 pt-[88px] md:pt-[104px]">
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-gold hover:bg-gold-100/50"
          >
            {isAr ? '→ العودة للرئيسية' : '← Back to Home'}
          </button>
        )}

        <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-xl">
          <div className="relative h-64 w-full md:h-80">
            <img src={image} alt={title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
              <span className="inline-block rounded-full bg-gold px-4 py-1 text-xs font-bold text-ink">
                {isAr ? 'قريباً' : 'Coming Soon'}
              </span>
              <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">{title}</h1>
              <p className="mt-2 text-gold-300">{subtitle}</p>
            </div>
          </div>

          <div className="p-8 text-center md:p-12">
            <p className="mx-auto max-w-2xl text-lg leading-loose text-ink/80">{description}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
