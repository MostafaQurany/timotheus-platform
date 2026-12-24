import {
  Bell, Bot, CalendarDays, FileText, GraduationCap, HeartHandshake, Inbox, LayoutDashboard, Link2, UsersRound, Video,
} from 'lucide-react'
import { useLocation } from 'react-router-dom'

import { useLocale } from '../i18n/use-locale'

/** The two separate dashboards: the mobile app and the website. */
export type Area = 'app' | 'website'

const copy = {
  chooseTitle: ['Which dashboard do you want to open?', 'عايز تفتح أنهي داشبورد؟', 'Welches Dashboard möchten Sie öffnen?'],
  chooseHint: ['You can switch between them at any time from the side menu.', 'تقدر تبدّل بينهم في أي وقت من القائمة الجانبية.', 'Sie können jederzeit im Seitenmenü wechseln.'],
  switchLabel: ['Dashboard', 'الداشبورد', 'Dashboard'],
  app: ['Application', 'الأبليكيشن', 'App'],
  website: ['Website', 'الويب سايت', 'Website'],
  appTitle: ['Application dashboard', 'داشبورد الأبليكيشن', 'App-Dashboard'],
  websiteTitle: ['Website dashboard', 'داشبورد الويب سايت', 'Website-Dashboard'],
  appHint: ['Users, courses, app events and coverage, the home video, notifications, Open Heavens, LightHouse and the AI assistant', 'المستخدمين والدورات وأحداث التطبيق وتغطيتها وفيديو الرئيسية والإشعارات والسماوات المفتوحة وLightHouse والمساعد الذكي', 'Benutzer, Kurse, App-Veranstaltungen und Berichte, Startvideo, Benachrichtigungen, Offener Himmel, LightHouse und KI-Assistent'],
  websiteHint: ['Website pictures and texts, inbox, website events and Academy applications', 'صور ونصوص الموقع وصندوق الوارد وأحداث الموقع وطلبات الأكاديمية', 'Bilder und Texte der Website, Posteingang, Website-Veranstaltungen und Bewerbungen'],
  siteContent: ['Website content', 'محتوى الموقع', 'Website-Inhalte'],
  notifications: ['Notifications', 'الإشعارات', 'Benachrichtigungen'],
  inbox: ['Inbox', 'صندوق الوارد', 'Posteingang'],
} as const

export function useAreas() {
  const { locale, messages } = useLocale()
  const { pathname } = useLocation()
  const text = (key: keyof typeof copy) => copy[key][locale === 'ar' ? 1 : locale === 'de' ? 2 : 0]
  const area: Area = /^\/website(\/|$)/.test(pathname) ? 'website' : 'app'
  const pages = {
    app: [
      { to: '/app', label: messages.overview, icon: LayoutDashboard },
      { to: '/app/users', label: messages.users, icon: UsersRound },
      { to: '/app/academy', label: messages.academyManagement, icon: GraduationCap },
      { to: '/app/events', label: messages.events, icon: CalendarDays },
      { to: '/app/home-promo', label: messages.homePromoNav, icon: Video },
      { to: '/app/notifications', label: text('notifications'), icon: Bell },
      { to: '/app/open-heavens', label: messages.openHeavens, icon: HeartHandshake },
      { to: '/app/lighthouse', label: messages.lighthouse, icon: Link2 },
      { to: '/app/ai-assistant', label: messages.aiAssistant, icon: Bot },
    ],
    website: [
      { to: '/website', label: text('siteContent'), icon: FileText },
      { to: '/website/inbox', label: text('inbox'), icon: Inbox },
      { to: '/website/events', label: messages.events, icon: CalendarDays },
      { to: '/website/academy', label: messages.academyManagement, icon: GraduationCap },
      { to: '/website/users', label: messages.users, icon: UsersRound },
    ],
  }[area]
  return { area, pages, text }
}
