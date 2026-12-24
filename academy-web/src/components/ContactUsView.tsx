'use client'

import type { ContactInfo, Language } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'
import type { SiteText } from '@/site-defaults'

export default function ContactUsView({
  bannerImage,
  contact,
  text,
  language,
}: {
  text: SiteText
  bannerImage: string
  contact: ContactInfo
  language: Language
  onBackHome?: () => void
}) {
  const isAr = language === 'ar'
  const copy = getLocalizedCopy(contact, contact.translations, language)
  const whatsappClean = contact.whatsappNumber.replace(/[^0-9]/g, '')

  return (
    <section id="contact" className="min-h-screen bg-soft-paper pb-16 pt-[64px] md:pt-[74px]">
      {/* Full-bleed Split Curved Hero Banner matching Reference Image 4 */}
      <div className="relative w-full overflow-hidden bg-[#08244b]">
        <div
          className={`relative grid min-h-[17rem] w-full grid-cols-1 md:min-h-[21rem] ${
            isAr ? 'md:grid-cols-[0.95fr_1.05fr]' : 'md:grid-cols-[1.05fr_0.95fr]'
          }`}
        >
          {/* Left Photo: Desk with Bible, Mug, Laptop */}
          <div className={`relative min-h-[13rem] md:static ${isAr ? 'md:order-2' : 'md:order-1'}`}>
            <img
              src={bannerImage}
              alt={text.contactTitle}
              className="absolute bottom-0 left-0 top-0 h-full w-full object-cover object-left md:w-[62%]"
            />
          </div>

          {/* Sweeping Curved Navy + Metallic Gold Arc Overlay (Desktop) */}
          <svg
            viewBox="0 0 1440 380"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
          >
            <defs>
              <linearGradient id="contactNavyPanel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0d3166" />
                <stop offset="60%" stopColor="#08244b" />
                <stop offset="100%" stopColor="#061938" />
              </linearGradient>
              <linearGradient id="contactGoldArc" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8d55c" />
                <stop offset="50%" stopColor="#e8ae26" />
                <stop offset="100%" stopColor="#d79415" />
              </linearGradient>
            </defs>
            <path d="M825,0 Q665,180 695,380 L1440,380 L1440,0 Z" fill="url(#contactNavyPanel)" />
            <path
              d="M825,-8 Q661,180 693,388"
              fill="none"
              stroke="url(#contactGoldArc)"
              strokeWidth="15"
            />
          </svg>

          {/* Right Navy Panel Content: Flying Envelope + Title + Gold Brush Swoosh */}
          <div
            className={`relative z-20 flex flex-col items-center justify-center bg-[#08244b] px-6 pb-14 pt-8 text-center text-white md:bg-transparent md:pb-16 ${
              isAr ? 'md:order-1' : 'md:order-2'
            }`}
          >
            <div className="relative inline-flex flex-col items-center">
              {/* Flying Envelope Icon with Motion Lines */}
              <div className="mb-1 flex items-center gap-1.5 self-end pe-1">
                <svg viewBox="0 0 72 44" aria-hidden="true" className="h-10 w-16 sm:h-11 sm:w-[4.5rem]">
                  <defs>
                    <linearGradient id="envGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="65%" stopColor="#f8d55c" />
                      <stop offset="100%" stopColor="#e8ae26" />
                    </linearGradient>
                  </defs>
                  {/* Speed lines */}
                  <path d="M4,15 H18 M9,23 H20 M2,31 H15" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
                  {/* Envelope */}
                  <g transform="skewX(-8) translate(25, 4)">
                    <rect x="0" y="2" width="42" height="30" rx="4" fill="none" stroke="url(#envGoldStroke)" strokeWidth="2.8" />
                    <path d="M2,5 L21,20 L40,5" fill="none" stroke="url(#envGoldStroke)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </svg>
              </div>

              <h1 className="font-display text-5xl font-black tracking-tight text-white drop-shadow sm:text-6xl">
                {text.contactTitle}
              </h1>

              {/* Tapered Golden Brush-Stroke Swoosh */}
              <svg viewBox="0 0 220 22" aria-hidden="true" className="mt-2 h-4 w-44 sm:w-52">
                <defs>
                  <linearGradient id="contactTitleBrush" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#e8ae26" stopOpacity="0.15" />
                    <stop offset="30%" stopColor="#f8d55c" />
                    <stop offset="70%" stopColor="#e9b12a" />
                    <stop offset="100%" stopColor="#d99614" stopOpacity="0.15" />
                  </linearGradient>
                </defs>
                <path d="M10,16 Q110,1 210,15 Q110,9 10,16 Z" fill="url(#contactTitleBrush)" />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Sweeping White/Paper Wave Edge */}
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-30 h-8 w-full sm:h-11 md:h-14"
        >
          <path
            d="M0,44 C380,20 1020,34 1440,4 L1440,60 L0,60 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      {/* Contact Info Pills & Social Media Section */}
      <div className="mx-auto max-w-2xl px-5 pt-8 sm:px-6 sm:pt-10">
        {/* Heading flanked by gold lines */}
        <div className="flex items-center justify-center gap-4">
          <span className={`h-[1.5px] flex-1 from-[#d9a429] to-transparent ${isAr ? 'bg-gradient-to-r' : 'bg-gradient-to-l'}`} />
          <h2 className="shrink-0 font-display text-xl font-extrabold text-ink sm:text-2xl md:text-[1.7rem]">
            {copy.heading}
          </h2>
          <span className={`h-[1.5px] flex-1 from-[#d9a429] to-transparent ${isAr ? 'bg-gradient-to-l' : 'bg-gradient-to-r'}`} />
        </div>

        {/* Rounded White Contact Pills */}
        <div className="mt-8 space-y-5">
          {/* WhatsApp Pill */}
          {whatsappClean && (
          <a
            href={`https://wa.me/${whatsappClean}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-full border border-[#e3ddd1] bg-gradient-to-b from-white to-[#f8f5ef] px-5 py-4 shadow-[0_8px_26px_rgba(11,37,74,0.08)] transition-all hover:-translate-y-0.5 hover:border-[#e9b12a] hover:shadow-[0_12px_30px_rgba(11,37,74,0.12)] sm:gap-6 sm:px-8 sm:py-5"
          >
            {/* Green WhatsApp Rounded Square Icon */}
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#3ae075] to-[#1aa84c] text-white shadow-md transition-transform group-hover:scale-105 sm:h-16 sm:w-16">
              <svg viewBox="0 0 24 24" className="h-9 w-9 fill-current">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.01c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.34-5.14-4.54-.15-.2-1.23-1.64-1.23-3.12 0-1.48.78-2.21 1.06-2.51.28-.3.61-.38.81-.38.2 0 .41 0 .58.01.19.01.44-.07.69.53.26.62.88 2.15.96 2.31.08.16.13.34.03.55-.1.2-.15.34-.3.52-.15.18-.32.4-.45.54-.15.15-.31.31-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.46 1.52.31.15.49.13.67-.08.18-.2.77-.9.97-1.21.2-.3.41-.25.68-.15.28.1 1.77.83 2.07.98.31.15.51.23.58.36.08.13.08.76-.16 1.44z" />
              </svg>
            </div>

            {/* Vertical Thin Gold Divider */}
            <span aria-hidden="true" className="h-12 w-[1.5px] shrink-0 rounded-full bg-[#e2b441]/80" />

            {/* Contact Text */}
            <div className="flex-1 text-start">
              <p className="text-sm font-bold text-[#1e3250] sm:text-base">
                {copy.whatsappLabel}
              </p>
              <p
                dir="ltr"
                className={`mt-0.5 font-display text-xl font-black tracking-wide text-ink sm:text-[1.85rem] ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              >
                {contact.whatsappNumber}
              </p>
            </div>
          </a>
          )}

          {/* Email Pill */}
          {contact.emailAddress && (
          <a
            href={`mailto:${contact.emailAddress}`}
            className="group flex items-center gap-4 rounded-full border border-[#e3ddd1] bg-gradient-to-b from-white to-[#f8f5ef] px-5 py-4 shadow-[0_8px_26px_rgba(11,37,74,0.08)] transition-all hover:-translate-y-0.5 hover:border-[#e9b12a] hover:shadow-[0_12px_30px_rgba(11,37,74,0.12)] sm:gap-6 sm:px-8 sm:py-5"
          >
            {/* Deep Navy Envelope Rounded Square Icon */}
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#17427d] to-[#082044] text-white shadow-md transition-transform group-hover:scale-105 sm:h-16 sm:w-16">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
              </svg>
            </div>

            {/* Vertical Thin Gold Divider */}
            <span aria-hidden="true" className="h-12 w-[1.5px] shrink-0 rounded-full bg-[#e2b441]/80" />

            {/* Contact Text */}
            <div className="flex-1 text-start">
              <p className="text-sm font-bold text-[#1e3250] sm:text-base">
                {copy.emailLabel}
              </p>
              <p
                dir="ltr"
                className={`mt-0.5 break-all font-display text-lg font-black text-ink sm:text-[1.75rem] ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              >
                {contact.emailAddress}
              </p>
            </div>
          </a>
          )}
        </div>

        {/* Social Media Section */}
        {(contact.facebookUrl || contact.instagramUrl || contact.tiktokUrl || contact.youtubeUrl) && (
        <div className="mt-12 text-center">
          {/* Golden Brush-Stroke Heading Flanked by Gold Lines */}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <span className={`h-[1.5px] flex-1 from-[#d9a429] to-transparent ${isAr ? 'bg-gradient-to-r' : 'bg-gradient-to-l'}`} />
            <div className="relative inline-flex items-center justify-center px-7 py-2.5 sm:px-10">
              <svg
                viewBox="0 0 420 72"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="socialBrushGold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f7d574" stopOpacity="0.82" />
                    <stop offset="50%" stopColor="#f4cb58" />
                    <stop offset="100%" stopColor="#f7d574" stopOpacity="0.82" />
                  </linearGradient>
                </defs>
                <path
                  d="M22,12 C110,3 310,3 398,12 L416,22 L404,35 L418,48 L400,60 C310,69 110,69 20,60 L4,48 L16,35 L2,22 Z"
                  fill="url(#socialBrushGold)"
                />
              </svg>
              <span className="relative z-10 font-display text-base font-extrabold text-ink sm:text-lg">
                {copy.socialHeading}
              </span>
            </div>
            <span className={`h-[1.5px] flex-1 from-[#d9a429] to-transparent ${isAr ? 'bg-gradient-to-l' : 'bg-gradient-to-r'}`} />
          </div>

          {/* Gold-Bordered Social Icons Row */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 sm:gap-9">
            {contact.facebookUrl && (
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2.5"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e5b334] bg-white p-1.5 shadow-[0_6px_18px_rgba(11,37,74,0.1)] transition-transform group-hover:scale-110">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-[#2b8cff] to-[#1366d6] text-white">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                  </svg>
                </span>
              </span>
              <span className="font-display text-base font-extrabold text-ink">Facebook</span>
            </a>
            )}

            {contact.instagramUrl && (
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2.5"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e5b334] bg-white p-1.5 shadow-[0_6px_18px_rgba(11,37,74,0.1)] transition-transform group-hover:scale-110">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.1">
                    <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </span>
              </span>
              <span className="font-display text-base font-extrabold text-ink">Instagram</span>
            </a>
            )}

            {contact.tiktokUrl && (
            <a
              href={contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2.5"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e5b334] bg-white p-1.5 shadow-[0_6px_18px_rgba(11,37,74,0.1)] transition-transform group-hover:scale-110">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#09090b] text-white">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z" />
                  </svg>
                </span>
              </span>
              <span className="font-display text-base font-extrabold text-ink">TikTok</span>
            </a>
            )}

            {contact.youtubeUrl && (
            <a
              href={contact.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2.5"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e5b334] bg-white p-1.5 shadow-[0_6px_18px_rgba(11,37,74,0.1)] transition-transform group-hover:scale-110">
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#ff0000] text-white">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-current">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                </span>
              </span>
              <span className="font-display text-base font-extrabold text-ink">YouTube</span>
            </a>
            )}
          </div>
        </div>
        )}
      </div>
    </section>
  )
}
