'use client'

import ArrowIcon from '@/components/ArrowIcon'

import { useState } from 'react'
import type { HeroVideoConfig, Language } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'

function youtubeId(value: string) {
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    let id = ''
    if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = url.searchParams.get('v') ?? url.pathname.split('/')[2] ?? ''
    return /^[\w-]{11}$/.test(id) && id !== 'dQw4w9WgXcQ' ? id : ''
  } catch { return '' }
}

const phrases = {
  en: { intro: 'Biblical education and formation for those called to serve the Church and its mission.', apply: 'Apply to the Academy', explore: 'Explore courses', watch: 'Watch introduction', close: 'Close video' },
  ar: { intro: 'تعليم وتكوين كتابي لإعداد من دُعوا لخدمة الكنيسة ورسالتها.', apply: 'قدّم طلب الالتحاق', explore: 'استكشف الدورات', watch: 'شاهد المقدمة', close: 'إغلاق الفيديو' },
  de: { intro: 'Biblische Bildung und Ausbildung für Menschen, die zum Dienst in Gemeinde und Mission berufen sind.', apply: 'Jetzt bewerben', explore: 'Kurse entdecken', watch: 'Einführung ansehen', close: 'Video schließen' },
}

export default function VideoHero({ config, language, onApply }: { config: HeroVideoConfig; language: Language; onApply: () => void }) {
  const copy = getLocalizedCopy(config, config.translations, language)
  const text = phrases[language]
  const [playing, setPlaying] = useState(false)
  const id = youtubeId(config.youtubeUrl)
  const hasVideo = config.mode === 'mp4' ? Boolean(config.mp4Url) : Boolean(id)
  const headline = copy.headline.replace(/\.{3}/g, '…')
  return (
    <section id="top" className="academy-hero">
      <div className="academy-hero-inner">
        <div className="academy-hero-copy">
          <h1>{headline}</h1>
          <p className="academy-hero-subtitle">{copy.subtitle}</p>
          <p className="academy-hero-description">{text.intro}</p>
          <div className="academy-hero-actions">
            <button type="button" className="academy-button academy-button-primary" onClick={onApply}>{text.apply}<ArrowIcon /></button>
            <a className="academy-button academy-button-outline" href="#courses">{text.explore}</a>
          </div>
        </div>
        <div className="academy-hero-media">
          {playing && hasVideo ? <>
            {config.mode === 'mp4' ? <video src={config.mp4Url} poster={config.posterUrl} autoPlay controls playsInline className="academy-hero-video"/> : <iframe title={text.watch} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="academy-hero-video" referrerPolicy="strict-origin-when-cross-origin"/>}
            <button className="academy-media-control" type="button" onClick={() => setPlaying(false)}>{text.close}</button>
          </> : <>
            <img src={config.posterUrl || '/images/hero-journey.jpg'} alt="" className="academy-hero-image" fetchPriority="high" onError={event => { if (!event.currentTarget.src.endsWith('/images/hero-journey.jpg')) event.currentTarget.src='/images/hero-journey.jpg' }}/>
            {hasVideo && <button className="academy-media-control" type="button" onClick={() => setPlaying(true)}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m8 5 12 7-12 7z"/></svg>{text.watch}</button>}
          </>}
        </div>
      </div>
    </section>
  )
}
