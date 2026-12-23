'use client'

import { useState, type FormEvent } from 'react'
import type { Language, OpenHeavensConfig } from '@/types/cms'
import { getLocalizedCopy } from '@/types/cms'

export default function OpenHeavensView({
  config,
  language,
  onBackHome,
}: {
  config: OpenHeavensConfig
  language: Language
  onBackHome?: () => void
}) {
  const isAr = language === 'ar'
  const isDe = language === 'de'
  const copy = getLocalizedCopy(config, config.translations, language)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')

  const submitPrayer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // React clears currentTarget once the handler waits, so keep the form itself.
    const element = event.currentTarget
    const form = new FormData(element)
    setSubmitting(true)
    setStatus('')

    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submitMessage',
          type: 'prayer',
          name: String(form.get('name') || ''),
          prayerRequest: String(form.get('prayerRequest') || ''),
          email: String(form.get('email') || ''),
          phone: String(form.get('phone') || ''),
          churchCity: '',
          language,
        }),
      })
      const data = await response.json()
      if (!response.ok || !data.ok) throw new Error(data.error || 'Prayer request could not be sent.')
      element.reset()
      setStatus(isAr ? 'تم إرسال طلب صلاتك، ونحن نصلي من أجلك.' : isDe ? 'Ihre Gebetsanliegen wurden gesendet. Wir beten für Sie.' : 'Your prayer request was sent. We will pray for you.')
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not send your request.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="min-h-screen bg-soft-paper pb-20 pt-[88px] md:pt-[104px]">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        {onBackHome && (
          <button type="button" onClick={onBackHome} className="mb-5 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm text-ink">
            {isAr ? '← العودة للرئيسية' : isDe ? '← Zurück zur Startseite' : '← Back to Home'}
          </button>
        )}

        <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-xl">
          {config.videoUrl ? (
            <video src={config.videoUrl} poster={config.image} controls className="h-64 w-full object-cover md:h-96" />
          ) : (
            <div className="relative h-64 md:h-96">
              <img src={config.image} alt={copy.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
            </div>
          )}
          <div className="grid gap-8 p-6 md:grid-cols-[1.15fr_0.85fr] md:p-10">
            <div>
              <p className="text-sm font-bold text-gold">{copy.subtitle}</p>
              <h1 className="mt-3 font-display text-4xl font-black text-ink">{copy.title}</h1>
              <p className="mt-5 whitespace-pre-line text-lg leading-loose text-ink/80">{copy.description}</p>
              <blockquote className="mt-6 border-s-4 border-gold ps-5 font-display text-xl font-bold text-ink">{copy.verse}</blockquote>
            </div>

            <form onSubmit={submitPrayer} className="rounded-3xl bg-ink p-6 text-white md:p-7">
              <h2 className="font-display text-2xl font-bold">{isAr ? 'أرسل طلب صلاتك' : isDe ? 'Senden Sie Ihr Gebetsanliegen' : 'Send your prayer request'}</h2>
              <div className="mt-5 space-y-4">
                <input name="name" required minLength={2} placeholder={isAr ? 'الاسم' : isDe ? 'Name' : 'Name'} className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none" />
                <textarea name="prayerRequest" required minLength={5} rows={5} placeholder={isAr ? 'طلب الصلاة' : isDe ? 'Gebetsanliegen' : 'Prayer request'} className="w-full resize-y rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none" />
                <input name="email" type="email" placeholder={isAr ? 'البريد الإلكتروني (اختياري)' : isDe ? 'E-Mail (optional)' : 'Email (optional)'} className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none" />
                <input name="phone" type="tel" dir="ltr" placeholder={isAr ? 'رقم واتساب (اختياري)' : isDe ? 'WhatsApp-Nummer (optional)' : 'WhatsApp number (optional)'} className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 outline-none" />
              </div>
              <button disabled={submitting} className="btn-gold mt-5 w-full rounded-xl px-5 py-3 font-bold disabled:opacity-60">
                {submitting ? (isAr ? 'جار الإرسال...' : isDe ? 'Wird gesendet...' : 'Sending...') : (isAr ? 'أرسل الطلب' : isDe ? 'Anliegen senden' : 'Send request')}
              </button>
              {status && <p role="status" className="mt-4 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm">{status}</p>}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
