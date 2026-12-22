'use client'

import type { DailyDevotional, Language } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'

export default function DailyDevotionalView({
  devotional,
  language,
}: {
  devotional: DailyDevotional
  language: Language
  onBackHome?: () => void
}) {
  const isAr = language === 'ar'
  const copy = getLocalizedCopy(devotional, devotional.translations, language)

  return (
    <section id="daily-devotional" className="min-h-screen bg-soft-paper pb-16 pt-[64px] md:pt-[74px]">
      <article className="w-full">
        {/* Full-Bleed Atmospheric Sunrise & Prayer Hero Blending Seamlessly into White */}
        <div className="relative min-h-[21rem] w-full overflow-hidden sm:min-h-[25rem] md:min-h-[29rem]">
          <img
            src={devotional.image}
            alt={copy.title}
            className="absolute inset-0 h-full w-full object-cover object-[22%_32%]"
          />

          {/* Seamless soft white mist fading bottom & right sky into white */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.12) 42%, rgba(255,255,255,0.72) 76%, #ffffff 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 56% 70% at 76% 64%, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.48) 46%, rgba(255,255,255,0) 78%)',
            }}
          />

          {/* Overlaid Right-Side Navy Brush Badge + Main Title */}
          <div
            className={`relative z-10 mx-auto grid min-h-[21rem] max-w-5xl grid-cols-1 items-end px-6 pb-8 pt-10 sm:min-h-[25rem] md:min-h-[29rem] md:items-center md:pb-6 ${
              isAr ? 'md:grid-cols-[1.05fr_0.95fr]' : 'md:grid-cols-[0.95fr_1.05fr]'
            }`}
          >
            <div className={`hidden md:block ${isAr ? 'md:order-2' : 'md:order-1'}`} />

            <div className={`flex flex-col items-center text-center md:pt-6 ${isAr ? 'md:order-1' : 'md:order-2'}`}>
              {/* Artistic Dark-Navy Brush-Stroke Badge with Gold Book Icon */}
              <div className="relative inline-flex items-center justify-center px-9 py-3.5 sm:px-11 sm:py-4">
                <svg
                  viewBox="0 0 360 92"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_6px_16px_rgba(8,32,68,0.28)]"
                >
                  <defs>
                    <linearGradient id="devotionalBrushNavy" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#143a70" />
                      <stop offset="50%" stopColor="#0b264e" />
                      <stop offset="100%" stopColor="#123668" />
                    </linearGradient>
                    <linearGradient id="devotionalBrushGold" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f8d55c" stopOpacity="0.2" />
                      <stop offset="35%" stopColor="#f8d55c" />
                      <stop offset="75%" stopColor="#e8ae26" />
                      <stop offset="100%" stopColor="#d99614" stopOpacity="0.15" />
                    </linearGradient>
                  </defs>
                  {/* Textured brush-stroke navy ribbon */}
                  <path
                    d="M22,16 C85,6 250,4 334,13 L350,20 L338,27 L354,36 L340,46 L352,58 L336,68 L345,74 C258,82 95,84 18,75 L6,66 L18,57 L4,45 L19,35 L8,24 Z"
                    fill="url(#devotionalBrushNavy)"
                  />
                  {/* Gold accent brush stroke underneath */}
                  <path
                    d="M42,76 Q180,68 320,76 Q180,82 42,76 Z"
                    fill="url(#devotionalBrushGold)"
                  />
                </svg>

                <span className="relative z-10 flex items-center gap-3">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 shrink-0 text-[#f8d55c] sm:h-8 sm:w-8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6.5c-2.2-1.4-5.4-1.6-8-.8v12.5c2.6-.8 5.8-.6 8 .8 2.2-1.4 5.4-1.6 8-.8V5.7c-2.6-.8-5.8-.6-8 .8Z"
                    />
                    <path strokeLinecap="round" d="M12 6.5v12.5" />
                  </svg>
                  <span className="font-display text-xl font-extrabold text-white sm:text-2xl">
                    {copy.badge}
                  </span>
                </span>
              </div>

              {/* Bold Navy Devotional Title */}
              <h1 className="mt-5 font-display text-4xl font-black tracking-tight text-ink sm:text-5xl md:text-[3.65rem]">
                {copy.title}
              </h1>

              {/* Double Tapered Golden Brush-Stroke Underline */}
              <svg viewBox="0 0 280 28" aria-hidden="true" className="mt-2 h-6 w-56 sm:w-68">
                <defs>
                  <linearGradient id="devotionalTitleGold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#e8ae26" stopOpacity="0.15" />
                    <stop offset="30%" stopColor="#f5c63d" />
                    <stop offset="68%" stopColor="#e5a61c" />
                    <stop offset="100%" stopColor="#d79415" stopOpacity="0.15" />
                  </linearGradient>
                </defs>
                <path d="M12,18 Q140,2 268,16 Q140,12 12,18 Z" fill="url(#devotionalTitleGold)" />
                <path d="M44,24 Q140,12 238,21 Q140,19 44,24 Z" fill="#e9b12a" opacity="0.72" />
              </svg>
            </div>
          </div>
        </div>

        {/* Devotional Body Copy + Highlighted Scripture Verse */}
        <div className="relative z-20 mx-auto max-w-3xl px-5 pt-2 text-center sm:px-8">
          <div className="space-y-5 text-lg font-bold leading-[2] text-[#17283f] sm:text-xl md:text-[1.35rem]">
            {copy.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Highlighted Bible Verse in Warm Golden Brush-Stroke Box */}
          <div className="relative mx-auto mt-10 max-w-3xl px-6 py-6 sm:mt-12 sm:px-10 sm:py-7">
            <svg
              viewBox="0 0 760 110"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="verseBrushFill" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fce49c" stopOpacity="0.82" />
                  <stop offset="25%" stopColor="#fae08c" />
                  <stop offset="75%" stopColor="#f8d876" />
                  <stop offset="100%" stopColor="#fce49c" stopOpacity="0.82" />
                </linearGradient>
              </defs>
              <path
                d="M28,16 C180,4 580,4 732,16 L752,25 L736,36 L756,50 L738,65 L750,80 L728,94 C575,104 185,104 30,94 L10,82 L24,68 L4,52 L22,38 L10,25 Z"
                fill="url(#verseBrushFill)"
              />
            </svg>
            <p className="relative z-10 font-display text-2xl font-black leading-relaxed text-ink sm:text-3xl md:text-[2.1rem]">
              {copy.verse}
            </p>
          </div>

          {/* Bible Reference Pill */}
          <div className="mt-5 inline-flex items-center justify-center rounded-full border-[1.5px] border-[#c89a32] bg-[#fdfaf2] px-10 py-1.5 text-lg font-extrabold text-ink shadow-xs">
            {copy.reference}
          </div>
        </div>
      </article>
    </section>
  )
}
