import type { Metadata, Viewport } from 'next'
import '../src/index.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.tma-academy.eu'),
  title: {
    default: 'أكاديمية تيموثاوس | Timotheus Mission Academy',
    template: '%s | أكاديمية تيموثاوس',
  },
  description:
    'أكاديمية تيموثاوس: تعليم كتابي، تدريب عملي، وتشكيل قادة وخدام أمناء لخدمة الكنائس العربية في أوروبا.',
  applicationName: 'أكاديمية تيموثاوس',
  keywords: ['أكاديمية تيموثاوس', 'TMA Academy', 'تدريب الخدام', 'تلمذة', 'قيادة مسيحية'],
  alternates: {
    canonical: 'https://www.tma-academy.eu',
  },
  icons: {
    icon: [{ url: '/logo.png', type: 'image/png' }],
    shortcut: ['/logo.png'],
    apple: [{ url: '/logo.png', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'أكاديمية تيموثاوس | Timotheus Mission Academy',
    description:
      'تعليم كتابي وتدريب عملي وتشكيل قادة وخدام أمناء لخدمة الكنائس العربية في أوروبا.',
    type: 'website',
    url: 'https://www.tma-academy.eu',
    siteName: 'أكاديمية تيموثاوس',
    locale: 'ar_EG',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: 'شعار أكاديمية تيموثاوس' }],
  },
  twitter: {
    card: 'summary',
    title: 'أكاديمية تيموثاوس',
    description: 'تعليم كتابي وتدريب عملي وتشكيل قادة وخدام أمناء.',
    images: ['/logo.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#062547',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  )
}
