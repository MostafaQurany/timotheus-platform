'use client'

import { useState } from 'react'
import { getArticleTopicCopy } from '@/types/cms'
import type { ArticleTopic, Language } from '@/types/cms'

export type ArticleSummary = {
  id?: string
  slug?: string
  category: string
  topicId?: string
  date: string
  title: string
  excerpt: string
  content?: string
  image: string
  videoUrl?: string
}

export default function TopicArticles({
  bannerImage,
  topics,
  articles,
  language,
  onOpenArticle,
  onShareArticle,
  onBackHome,
}: {
  bannerImage: string
  topics: readonly ArticleTopic[]
  articles: readonly ArticleSummary[]
  language: Language
  onOpenArticle: (index: number) => void
  onShareArticle: (index: number) => void
  onBackHome?: () => void
}) {
  const [openTopicId, setOpenTopicId] = useState<string>(topics[0]?.id ?? '')
  const [expandedAllTopicId, setExpandedAllTopicId] = useState<string | null>(null)
  const isAr = language === 'ar'

  return (
    <section id="articles" className="min-h-screen bg-white pb-16 pt-[64px] md:pt-[74px]">
      {/* Full-bleed Curved Hero Banner matching Reference Image 2 */}
      <div className="relative w-full overflow-hidden bg-[#08244b]">
        <div
          className={`relative grid min-h-[21rem] w-full grid-cols-1 md:min-h-[24rem] ${
            isAr ? 'md:grid-cols-[0.92fr_1.08fr]' : 'md:grid-cols-[1.08fr_0.92fr]'
          }`}
        >
          {/* Full-bleed Tomb & Crosses Photo on Left */}
          <div className={`relative min-h-[14rem] md:static ${isAr ? 'md:order-2' : 'md:order-1'}`}>
            <img
              src={bannerImage}
              alt={isAr ? 'المقالات' : 'Articles'}
              className="absolute bottom-0 left-0 top-0 h-full w-full object-cover object-[28%_center] md:w-[64%]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#08244b]/35 md:hidden" />
          </div>

          {/* Sweeping Curved Navy + Metallic Gold Arc Overlay (Desktop) */}
          <svg
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
          >
            <defs>
              <linearGradient id="articlesNavyPanel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0d3166" />
                <stop offset="60%" stopColor="#08244b" />
                <stop offset="100%" stopColor="#061938" />
              </linearGradient>
              <linearGradient id="articlesGoldArc" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8d55c" />
                <stop offset="50%" stopColor="#e8ae26" />
                <stop offset="100%" stopColor="#d79415" />
              </linearGradient>
            </defs>
            <path d="M845,0 Q700,195 735,420 L1440,420 L1440,0 Z" fill="url(#articlesNavyPanel)" />
            <path
              d="M845,-8 Q696,195 733,428"
              fill="none"
              stroke="url(#articlesGoldArc)"
              strokeWidth="15"
            />
          </svg>

          {/* Right Navy Panel Content */}
          <div
            className={`relative z-20 flex flex-col items-center justify-center bg-[#08244b] px-6 pb-14 pt-8 text-center text-white md:bg-transparent md:px-10 md:pb-16 md:pt-10 lg:px-14 ${
              isAr ? 'md:order-1' : 'md:order-2'
            }`}
          >
            {/* Breadcrumb */}
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white/85 sm:text-sm">
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f8d55c]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m3 10.5 9-7.5 9 7.5M5 9.5V20h5v-6h4v6h5V9.5" />
                </svg>
                <span>{isAr ? 'الرئيسية' : 'Home'}</span>
              </button>
              <span className="text-white/60">{isAr ? '‹' : '›'}</span>
              <span className="text-white">{isAr ? 'المقالات' : 'Articles'}</span>
            </div>

            {/* Huge Title */}
            <h1 className="font-display text-4xl font-black tracking-tight text-white drop-shadow sm:text-5xl lg:text-[3.5rem]">
              {isAr ? 'المقالات' : language === 'de' ? 'Artikel' : 'Articles'}
            </h1>

            {/* Curved Golden Brush-Stroke Underline */}
            <svg viewBox="0 0 240 20" aria-hidden="true" className="mt-1.5 h-3.5 w-44 sm:w-52">
              <defs>
                <linearGradient id="articlesTitleBrush" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f8d55c" stopOpacity="0.2" />
                  <stop offset="25%" stopColor="#f8d55c" />
                  <stop offset="65%" stopColor="#ebb325" />
                  <stop offset="100%" stopColor="#d99614" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              <path
                d="M12,15 Q120,2 228,13 Q120,9 12,15 Z"
                fill="url(#articlesTitleBrush)"
              />
            </svg>

            <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-white/90 sm:text-base">
              {isAr
                ? 'تصفح مجموعة من المقالات المرتبة حسب المواضيع الرئيسية، وانقر على أي موضوع لعرض المقالات المتعلقة به.'
                : 'Browse articles organized by main topics. Click any topic to view its related articles.'}
            </p>
          </div>
        </div>

        {/* Bottom Sweeping White Wave Edge */}
        <svg
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-30 h-9 w-full sm:h-12 md:h-14"
        >
          <path
            d="M0,26 C360,64 980,44 1440,6 L1440,64 L0,64 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Section Header: Gold Open-Book Icon + Lines */}
        <div className="mt-6 text-center sm:mt-8">
          <div className="mx-auto flex max-w-md items-center justify-center gap-4">
            <span className={`h-[1.5px] flex-1 from-[#e9b12a] to-transparent ${isAr ? 'bg-gradient-to-r' : 'bg-gradient-to-l'}`} />
            <span className="flex h-10 w-10 items-center justify-center text-[#dfa21d]">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.5c-2.2-1.4-5.4-1.6-8-.8v12.5c2.6-.8 5.8-.6 8 .8 2.2-1.4 5.4-1.6 8-.8V5.7c-2.6-.8-5.8-.6-8 .8Z" />
                <path strokeLinecap="round" d="M12 6.5v12.5" />
              </svg>
            </span>
            <span className={`h-[1.5px] flex-1 from-[#e9b12a] to-transparent ${isAr ? 'bg-gradient-to-l' : 'bg-gradient-to-r'}`} />
          </div>

          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-[2.3rem]">
            {isAr ? 'مواضيع المقالات' : language === 'de' ? 'Artikelthemen' : 'Article Topics'}
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm font-medium leading-relaxed text-[#2c3d55] sm:text-base">
            {isAr
              ? 'تغطي المقالات مجموعة من الموضوعات الأساسية في الإيمان المسيحي والكتاب المقدس، اختر أحد المواضيع أدناه لعرض المقالات المرتبطة به.'
              : 'Explore foundational Christian faith and Biblical topics. Select any topic below to view related articles.'}
          </p>
        </div>

        {/* Topic Accordion List */}
        <div className="mt-9 space-y-4">
          {topics.map((topic, topicIdx) => {
            const isOpen = openTopicId === topic.id
            const topicCopy = getArticleTopicCopy(topic, language)
            const topicArticles = articles
              .map((a, idx) => ({ ...a, originalIndex: idx }))
              .filter(
                (a) =>
                  a.topicId === topic.id ||
                  (!a.topicId && topicIdx === 0 && a.originalIndex < 4),
              )
            const showAll = expandedAllTopicId === topic.id
            const visibleArticles = showAll ? topicArticles : topicArticles.slice(0, 4)

            return (
              <div
                key={topic.id}
                className="overflow-hidden rounded-[1.5rem] border border-[#e3e7f0] bg-white shadow-[0_6px_24px_rgba(11,37,74,0.07)] transition-shadow hover:shadow-[0_10px_28px_rgba(11,37,74,0.1)]"
              >
                {/* Accordion Trigger Header Row */}
                <button
                  type="button"
                  onClick={() => setOpenTopicId(isOpen ? '' : topic.id)}
                  aria-expanded={isOpen}
                  className="flex w-full flex-col items-stretch justify-between gap-4 p-4 text-start sm:flex-row sm:items-center sm:gap-5 sm:p-5"
                >
                  {/* Thumbnail (Rightmost in RTL) */}
                  <div className="h-36 w-full shrink-0 overflow-hidden rounded-2xl shadow-sm sm:h-[6.4rem] sm:w-[13.5rem]">
                    <img
                      src={topic.image}
                      alt={topicCopy.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Vertical Gold Accent Bar */}
                  <span
                    aria-hidden="true"
                    className="hidden h-16 w-[2px] shrink-0 rounded-full bg-gradient-to-b from-[#f8d55c] via-[#e9b12a] to-[#d99714] sm:block"
                  />

                  <div className="flex flex-1 items-center justify-between gap-4">
                    {/* Title & Description */}
                    <div className="flex-1">
                      <h3 className="font-display text-2xl font-extrabold text-ink sm:text-[1.75rem]">
                        {topicCopy.title}
                      </h3>
                      <p className="mt-1 text-sm font-medium leading-relaxed text-[#2f4159] sm:text-[0.95rem]">
                        {topicCopy.description}
                      </p>
                    </div>

                    {/* Soft Rounded Chevron Button (Leftmost in RTL) */}
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isOpen
                          ? 'bg-[#eef2f8] text-ink'
                          : 'bg-[#f3f5f9] text-ink/75'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                      </svg>
                    </span>
                  </div>
                </button>

                {/* Expanded Sub-Articles Panel */}
                {isOpen && (
                  <div className="mx-3 mb-4 rounded-2xl border border-[#eaedf4] bg-[#f7f8fb] px-4 pb-6 pt-4 sm:mx-5 sm:mb-5 sm:px-5">
                    {/* Sub-header with Gold Book/Doc Icon */}
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex items-center gap-2 font-display text-base font-extrabold text-ink">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fdf3d2] text-[#d99614]">
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.1">
                            <rect x="4" y="4" width="16" height="16" rx="2" />
                            <path d="M8 9h8M8 13h8M8 17h5" />
                          </svg>
                        </span>
                        {isAr ? 'مقالات هذا الموضوع' : 'Articles in this topic'}
                      </span>
                      <span className="text-xs font-semibold text-ink/50">
                        {topicArticles.length} {isAr ? 'مقالات' : 'articles'}
                      </span>
                    </div>

                    {visibleArticles.length === 0 ? (
                      <p className="rounded-xl bg-white p-6 text-center text-sm font-medium text-ink/60">
                        {isAr ? 'سيتم إضافة مقالات في هذا الموضوع قريباً.' : 'Articles coming soon.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {visibleArticles.map((article) => (
                          <div
                            key={`${topic.id}-${article.originalIndex}`}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6eaf2] bg-white text-start shadow-[0_3px_12px_rgba(11,37,74,0.06)] transition-all hover:-translate-y-1 hover:border-[#e9b12a] hover:shadow-md"
                          >
                            <button
                              type="button"
                              onClick={() => onOpenArticle(article.originalIndex)}
                              className="relative h-28 w-full overflow-hidden text-start"
                            >
                              {article.videoUrl ? (
                                <video src={article.videoUrl} poster={article.image} controls className="h-full w-full object-cover" />
                              ) : (
                                <img
                                  src={article.image}
                                  alt={article.title}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              )}
                            </button>
                            <div className="flex flex-1 items-center justify-between gap-2 px-3 py-3">
                              <button
                                type="button"
                                onClick={() => onOpenArticle(article.originalIndex)}
                                className="line-clamp-2 flex-1 text-start font-display text-[0.92rem] font-extrabold text-ink"
                              >
                                {article.title}
                              </button>
                              <button
                                type="button"
                                onClick={() => onShareArticle(article.originalIndex)}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/50 text-ink transition-colors hover:bg-gold"
                                aria-label={isAr ? `مشاركة ${article.title}` : `Share ${article.title}`}
                                title={isAr ? 'مشاركة المقال' : 'Share article'}
                              >
                                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M18 8a3 3 0 1 0-2.83-4M6 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM8.59 13.51l6.83-3.02M8.59 16.49l6.83 3.02"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Centered Gold CTA Pill */}
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setExpandedAllTopicId(showAll ? null : topic.id)}
                        className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-2.5 text-sm font-extrabold transition-transform hover:scale-[1.03]"
                      >
                        <span>
                          {isAr
                            ? showAll
                              ? 'عرض أقل'
                              : 'عرض جميع المقالات في هذا الموضوع'
                            : showAll
                              ? 'Show less'
                              : 'Show all articles in this topic'}
                        </span>
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d={isAr ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
