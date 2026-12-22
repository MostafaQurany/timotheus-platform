'use client'

import { useEffect,useRef,useMemo,useState } from 'react'
import { getArticleTopicCopy } from '@/types/cms'
import type { ArticleTopic, DailyDevotional, Language } from '@/types/cms'

export type SearchResultItem = {
  id: string
  category: string
  title: string
  snippet: string
  action: () => void
}

export default function SearchModal({
  open,
  onClose,
  language,
  articles,
  topics,
  devotional,
  hiddenPages=[],
  onNavigate,
  onOpenArticle,
}: {
  open: boolean
  onClose: () => void
  language: Language
  articles: readonly { title: string; excerpt: string; category: string }[]
  topics: readonly ArticleTopic[]
  devotional: DailyDevotional | null
  hiddenPages?:string[]
  onNavigate: (hash: string) => void
  onOpenArticle: (index: number) => void
}) {
  const [query, setQuery] = useState('')
  const isAr = language === 'ar'
  const isDe = language === 'de'
  const dialog=useRef<HTMLDivElement>(null), close=useRef(onClose); close.current=onClose
  useEffect(()=>{if(!open)return;const previous=document.activeElement as HTMLElement|null;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current?.querySelector('input')?.focus();function key(e:KeyboardEvent){if(e.key==='Escape'){e.preventDefault();close.current()}if(e.key==='Tab'){const items=Array.from(dialog.current?.querySelectorAll<HTMLElement>('input,button:not([disabled]),a[href]')??[]);const first=items[0],last=items[items.length-1];if(first&&last){if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}}document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=old;previous?.focus()}},[open])

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const list: SearchResultItem[] = []

    topics.forEach((t) => {
      const topicCopy = getArticleTopicCopy(t, language)
      if (topicCopy.title.toLowerCase().includes(q) || topicCopy.description.toLowerCase().includes(q)) {
        list.push({
          id: `topic-${t.id}`,
          category: isAr ? 'موضوع مقالات' : 'Topic',
          title: topicCopy.title,
          snippet: topicCopy.description,
          action: () => {
            onNavigate('#articles')
            onClose()
          },
        })
      }
    })

    articles.forEach((a, idx) => {
      if (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      ) {
        list.push({
          id: `article-${idx}`,
          category: isAr ? `مقال · ${a.category}` : `Article · ${a.category}`,
          title: a.title,
          snippet: a.excerpt,
          action: () => {
            onOpenArticle(idx)
            onClose()
          },
        })
      }
    })

    if (devotional && (devotional.title.toLowerCase().includes(q) || devotional.verse.toLowerCase().includes(q) || devotional.paragraphs.some((p) => p.toLowerCase().includes(q)))) {
      list.push({
        id: 'devotional',
        category: isAr ? 'تأمل يومي' : 'Daily Devotional',
        title: devotional.title,
        snippet: devotional.verse,
        action: () => {
          onNavigate('#daily-devotional')
          onClose()
        },
      })
    }

    const staticPages = [
      { hash: '#about', title: isAr ? 'من نحن - عن أكاديمية تيموثاوس' : 'About TMA', snippet: isAr ? 'التعليم والتدريب والتأهيل الكتابي' : 'Biblical education and leadership training' },
      { hash: '#program', title: isAr ? 'البرنامج الدراسي' : 'Study Program', snippet: isAr ? 'الدراسات الكتابية، التدريب القيادي، الإرسالية، النمو الروحي' : 'Biblical studies, leadership, mission, spiritual growth' },
      { hash: '#new-heavens', title: isAr ? 'سماوات مفتوحة' : 'Open Heavens', snippet: isAr ? 'محتوى وتأملات إرسالية' : 'Missionary reflections and content' },
      { hash: '#events', title: isAr ? 'الأحداث والفعاليات' : 'Events', snippet: isAr ? 'مؤتمرات، دورات، رحلات إرسالية' : 'Conferences, courses, mission trips' },
      { hash: '#donations', title: isAr ? 'للتبرع ودعم الرسالة' : 'Donations', snippet: isAr ? 'طرق الدعم والتبرع للأكاديمية' : 'Support the academy mission' },
      { hash: '#contact', title: isAr ? 'راسلنا' : 'Contact Us', snippet: isAr ? 'الواتساب والبريد الإلكتروني ومنصات التواصل' : 'WhatsApp, email, and social media' },
    ]

    staticPages.filter(p=>!hiddenPages.includes(p.hash)).forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.snippet.toLowerCase().includes(q)) {
        list.push({
          id: `page-${p.hash}`,
          category: isAr ? 'صفحة' : 'Page',
          title: p.title,
          snippet: p.snippet,
          action: () => {
            onNavigate(p.hash)
            onClose()
          },
        })
      }
    })

    return list
  }, [query, topics, articles, devotional, isAr, language, onNavigate, onOpenArticle, onClose, hiddenPages])

  if (!open) return null

  return (
    <div
      className="academy-modal-overlay"
      onClick={onClose}
    >
      <div
        className="academy-modal" role="dialog" aria-modal="true" aria-label={isAr?'بحث':isDe?'Suche':'Search'} ref={dialog}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-ink/50" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            aria-label={isAr?'بحث':isDe?'Suche':'Search'}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث في المقالات، المواضيع، التأمل اليومي، والبرنامج الدراسي...'
                : isDe ? 'Artikel, Themen, Andachten und Seiten suchen…' : 'Search articles, topics, devotionals, and pages...' 
            }
            className="w-full bg-transparent text-base text-ink placeholder:text-ink/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr?'إغلاق':isDe?'Schließen':'Close'}
            className="rounded-lg px-2.5 py-1 text-sm font-medium text-ink/60 hover:bg-ink/5 hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {!query.trim() ? (
            <p className="py-8 text-center text-sm text-ink/50">
              {isAr ? 'اكتب كلمة للبحث في جميع أقسام الموقع' : isDe?'Gib einen Suchbegriff ein':'Type a keyword to search across the site'}
            </p>
          ) : results.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink/50">
              {isAr ? 'لا توجد نتائج مطابقة لبحثك' : isDe?'Keine passenden Ergebnisse gefunden':'No matching results found'}
            </p>
          ) : (
            <div className="space-y-2">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="w-full rounded-xl border border-ink/10 bg-parchment/50 p-4 text-start transition-colors hover:border-gold hover:bg-gold-100/40"
                >
                  <span className="inline-block rounded-full bg-ink px-2.5 py-0.5 text-[0.7rem] font-medium text-gold-300">
                    {item.category}
                  </span>
                  <h4 className="mt-1.5 font-display text-lg font-semibold text-ink">{item.title}</h4>
                  <p className="mt-0.5 line-clamp-2 text-sm text-ink/65">{item.snippet}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
