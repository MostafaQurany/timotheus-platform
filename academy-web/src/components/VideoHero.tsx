'use client'

import { useEffect, useRef, useState } from 'react'
import type { HeroVideoConfig, Language } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'

const youtubeOrigin = 'https://www.youtube-nocookie.com'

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

const soundLabels = {
  ar: { on: 'تشغيل الصوت', off: 'كتم الصوت' },
  en: { on: 'Turn sound on', off: 'Mute' },
  de: { on: 'Ton einschalten', off: 'Stumm' },
} as const

export default function VideoHero({ config, language }: { config: HeroVideoConfig; language: Language }) {
  const copy = getLocalizedCopy(config, config.translations, language)
  const id = youtubeId(config.youtubeUrl)
  const mp4 = config.mode === 'mp4' && Boolean(config.mp4Url)
  const youtube = config.mode !== 'mp4' && Boolean(id)
  const section = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [muted, setMuted] = useState(true)
  // The video runs only while the tab is open and the header is on screen, so it costs nothing otherwise.
  const [active, setActive] = useState(true)

  useEffect(() => {
    const element = section.current
    if (!element || (!mp4 && !youtube)) return
    let onScreen = true
    const update = () => setActive(onScreen && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update() }, { threshold: 0.25 })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    update()
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [mp4, youtube])

  useEffect(() => {
    if (mp4) {
      const element = video.current
      if (!element) return
      if (active) element.play().catch(() => undefined)
      else element.pause()
    } else if (youtube) {
      const command = (func: string) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), youtubeOrigin)
      command(active ? 'playVideo' : 'pauseVideo')
    }
  }, [active, mp4, youtube])

  const toggleSound = () => {
    const next = !muted
    setMuted(next)
    if (mp4 && video.current) video.current.muted = next
    else frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: next ? 'mute' : 'unMute', args: [] }), youtubeOrigin)
  }

  // The whole picture is shown over a blurred copy of itself, so no empty bars appear.
  const whole = config.posterFit === 'contain' && Boolean(config.posterUrl)
  const headline = copy.headline.replace(/\.{3}/g, '…')
  const labels = soundLabels[language] ?? soundLabels.en
  return (
    <section id="top" ref={section} className="academy-hero">
      {/* The page keeps its heading for search engines and screen readers; only the media is drawn. */}
      <h1 className="sr-only">{headline}</h1>
      <div className="academy-hero-media">
        {whole && <img src={config.posterUrl} alt="" aria-hidden="true" className="academy-hero-image academy-hero-backdrop"/>}
        <img src={config.posterUrl || '/images/hero-journey.jpg'} alt="" className={`academy-hero-image${whole ? ' academy-hero-image-whole' : ''}`} fetchPriority="high" onError={event => { if (!event.currentTarget.src.endsWith('/images/hero-journey.jpg')) event.currentTarget.src='/images/hero-journey.jpg' }}/>
        {mp4 && <video ref={video} src={config.mp4Url} poster={config.posterUrl || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={headline} className="academy-hero-video"/>}
        {youtube && <iframe ref={frame} title={headline} src={`${youtubeOrigin}/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&enablejsapi=1`} allow="autoplay; encrypted-media; picture-in-picture" className="academy-hero-video academy-hero-embed" referrerPolicy="strict-origin-when-cross-origin" tabIndex={-1}/>}
        {(mp4 || youtube) && <button className="academy-media-control" type="button" onClick={toggleSound} aria-pressed={!muted}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>{muted ? <path d="m17 9 5 6m0-6-5 6"/> : <path d="M17 8a5 5 0 0 1 0 8m2.5-10.5a8.5 8.5 0 0 1 0 13"/>}</svg>
          {muted ? labels.on : labels.off}
        </button>}
      </div>
    </section>
  )
}
