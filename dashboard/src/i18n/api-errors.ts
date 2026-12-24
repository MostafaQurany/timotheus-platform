import axios from 'axios'

import type { Locale } from './messages'

type Text = readonly [en: string, ar: string, de: string]
const pick = (text: Text, locale: Locale) => text[locale === 'ar' ? 1 : locale === 'de' ? 2 : 0]

const reasons = {
  offline: ['The server is not answering. Make sure the API is running, then try again.', 'السيرفر مش بيرد. اتأكد إن الـ API شغال وجرّب تاني.', 'Der Server antwortet nicht. Prüfen Sie, ob die API läuft, und versuchen Sie es erneut.'],
  database: ['The database needs an update. Stop the API, run "npm run migration:run", then start it again.', 'قاعدة البيانات محتاجة تحديث. وقّف الـ API وشغّل \u2066npm run migration:run\u2069 وبعدين شغّله تاني.', 'Die Datenbank muss aktualisiert werden. Stoppen Sie die API, führen Sie "npm run migration:run" aus und starten Sie sie neu.'],
  oldServer: ['The program answering on the API port is not this project\'s API, or it is an older version. Stop it, then run "npm run start:dev" from the project folder.', 'البرنامج اللي بيرد على بورت الـ API مش الـ API بتاع المشروع ده، أو نسخة قديمة منه. اقفله، وبعدين شغّل \u2066npm run start:dev\u2069 من فولدر المشروع.', 'Auf dem API-Port antwortet nicht die API dieses Projekts oder eine ältere Version. Beenden Sie das Programm und starten Sie "npm run start:dev" im Projektordner.'],
  session: ['Your session has ended. Sign in again.', 'انتهت جلستك. سجّل الدخول تاني.', 'Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an.'],
  permission: ['Your account is not allowed to do this.', 'حسابك مالوش صلاحية يعمل ده.', 'Ihr Konto darf dies nicht.'],
  missing: ['This item no longer exists. Refresh the page.', 'العنصر ده مش موجود دلوقتي. حدّث الصفحة.', 'Dieser Eintrag existiert nicht mehr. Aktualisieren Sie die Seite.'],
  tooLarge: ['The file is too large.', 'حجم الملف أكبر من المسموح.', 'Die Datei ist zu groß.'],
  tooMany: ['Too many attempts. Wait a minute and try again.', 'محاولات كتير ورا بعض. استنى دقيقة وجرّب تاني.', 'Zu viele Versuche. Warten Sie eine Minute.'],
  server: ['Something went wrong on the server. The details are in the API log.', 'حصل خطأ في السيرفر. التفاصيل في الـ log بتاع الـ API.', 'Auf dem Server ist ein Fehler aufgetreten. Einzelheiten stehen im API-Protokoll.'],
} satisfies Record<string, Text>

const fields: Record<string, Text> = {
  title: ['Title', 'العنوان', 'Titel'],
  name: ['Name', 'الاسم', 'Name'],
  body: ['Message', 'نص الرسالة', 'Nachricht'],
  description: ['Description', 'الوصف', 'Beschreibung'],
  shortDescription: ['Short description', 'الوصف المختصر', 'Kurzbeschreibung'],
  coverImage: ['Cover picture', 'صورة الغلاف', 'Titelbild'],
  imageUrl: ['Picture link', 'رابط الصورة', 'Bildlink'],
  thumbnailUrl: ['Cover picture', 'صورة الغلاف', 'Titelbild'],
  videoUrl: ['Video link', 'رابط الفيديو', 'Videolink'],
  mediaUrl: ['File link', 'رابط الملف', 'Dateilink'],
  destinationUrl: ['Destination link', 'رابط الوجهة', 'Ziellink'],
  image: ['Picture', 'الصورة', 'Bild'],
  link: ['Registration link', 'رابط التسجيل', 'Anmeldelink'],
  dateText: ['Date text', 'نص التاريخ', 'Datumstext'],
  location: ['Location', 'المكان', 'Ort'],
  registrationUrl: ['Registration link', 'رابط التسجيل', 'Anmeldelink'],
  meetingLink: ['Meeting link', 'رابط اللقاء', 'Meetinglink'],
  joiningLink: ['Joining link', 'رابط الانضمام', 'Beitrittslink'],
  academyLinkUrl: ['Academy link', 'رابط الأكاديمية', 'Akademielink'],
  attachments: ['Attachments', 'المرفقات', 'Anhänge'],
  startAt: ['Start date', 'تاريخ البدء', 'Startdatum'],
  endAt: ['End date', 'تاريخ الانتهاء', 'Enddatum'],
  meetingDate: ['Meeting date', 'تاريخ اللقاء', 'Versammlungsdatum'],
  startTime: ['Start time', 'وقت البدء', 'Startzeit'],
  endTime: ['End time', 'وقت الانتهاء', 'Endzeit'],
  prayerDay: ['Prayer day', 'يوم الصلاة', 'Gebetstag'],
  prayerTime: ['Prayer time', 'وقت الصلاة', 'Gebetszeit'],
  timezone: ['Time zone', 'المنطقة الزمنية', 'Zeitzone'],
  sortOrder: ['Display order', 'ترتيب العرض', 'Reihenfolge'],
  displayOrder: ['Display order', 'ترتيب العرض', 'Reihenfolge'],
  icon: ['Icon name', 'اسم الأيقونة', 'Symbolname'],
  category: ['Category', 'التصنيف', 'Kategorie'],
  slug: ['Short address', 'العنوان المختصر', 'Kurzadresse'],
  promptName: ['Prompt name', 'اسم التعليمات', 'Name der Anweisung'],
  content: ['Content', 'المحتوى', 'Inhalt'],
  language: ['Language', 'اللغة', 'Sprache'],
  status: ['Status', 'الحالة', 'Status'],
}
const languages: Record<string, Text> = {
  en: ['English', 'الإنجليزية', 'Englisch'],
  ar: ['Arabic', 'العربية', 'Arabisch'],
  de: ['German', 'الألمانية', 'Deutsch'],
}

const rules: [RegExp, Text][] = [
  [/should not exist/, ['is not accepted by the running API', 'مش مقبول في نسخة الـ API الشغالة', 'wird von der laufenden API nicht akzeptiert']],
  [/must be a URL address|(image|videoUrl|link) must match/, ['must be a full link that starts with https://', 'لازم يكون رابط كامل يبدأ بـ https://', 'muss ein vollständiger Link sein, der mit https:// beginnt']],
  [/ISO 8601|(startAt|endAt|meetingDate) must match/, ['is not a valid date', 'مش تاريخ صحيح', 'ist kein gültiges Datum']],
  [/(Time) must match/, ['is not a valid time', 'مش وقت صحيح', 'ist keine gültige Uhrzeit']],
  [/shorter than or equal to (\d+)/, ['must be at most $1 characters', 'لازم يكون $1 حرف بالكتير', 'darf höchstens $1 Zeichen haben']],
  [/longer than or equal to|should not be empty|must be a string|must be an object|should not be null/, ['is required', 'مطلوب', 'ist erforderlich']],
  [/must not be less than|must not be greater than|must be an integer|must be a number/, ['is not a valid number', 'مش رقم صحيح', 'ist keine gültige Zahl']],
]

/** Refusals the API words for developers, as the person using the dashboard should read them. */
const refusals: [RegExp, Text][] = [
  [/Write the event title/, ['Write the event title.', 'اكتب عنوان الحدث.', 'Geben Sie den Titel der Veranstaltung ein.']],
  [/must be provided in English, Arabic, and German|^Write the title in all three languages|^A title in \w+ is required|need unique languages and non-empty titles/, ['Fill in all three languages before publishing.', 'اكتب البيانات باللغات التلاتة قبل النشر.', 'Füllen Sie vor dem Veröffentlichen alle drei Sprachen aus.']],
  [/cover image is required before/, ['Add a cover picture before publishing.', 'ضيف صورة غلاف قبل النشر.', 'Fügen Sie vor dem Veröffentlichen ein Titelbild hinzu.']],
  [/start and end dates are required/, ['Choose the start and end dates before publishing.', 'اختار تاريخ البدء والانتهاء قبل النشر.', 'Wählen Sie vor dem Veröffentlichen Start- und Enddatum.']],
  [/end date cannot be before|cannot end before it starts|end time must be later/, ['The end must be after the start.', 'الانتهاء لازم يكون بعد البدء.', 'Das Ende muss nach dem Beginn liegen.']],
  [/At least one media item/, ['Add at least one picture or video before publishing.', 'ضيف صورة أو فيديو واحد على الأقل قبل النشر.', 'Fügen Sie mindestens ein Bild oder Video hinzu.']],
  [/destination URL is required/, ['Add a full destination link that starts with https://', 'ضيف رابط وجهة كامل يبدأ بـ https://', 'Fügen Sie einen vollständigen Ziellink mit https:// hinzu.']],
  [/(Schedule|Meeting) title is required|Published (schedule|meeting) requires/, ['Write the title and choose the day and time.', 'اكتب العنوان واختار اليوم والوقت.', 'Geben Sie Titel, Tag und Uhrzeit ein.']],
  [/Group name is required/, ['Write the group name.', 'اكتب اسم المجموعة.', 'Geben Sie den Gruppennamen ein.']],
  [/^Archived /, ['Archived items cannot be changed.', 'العناصر المؤرشفة مش بتتعدّل.', 'Archivierte Einträge können nicht geändert werden.']],
  [/no longer available/, ['The uploaded file is no longer on the server. Upload it again.', 'الملف المرفوع مش موجود على السيرفر. ارفعه تاني.', 'Die Datei ist nicht mehr vorhanden. Laden Sie sie erneut hoch.']],
  [/does not match|not a valid image|Unsupported|^Only (JPEG|PNG)|File type/i, ['This file type is not supported, or the file is damaged.', 'نوع الملف مش مدعوم، أو الملف تالف.', 'Dieser Dateityp wird nicht unterstützt oder die Datei ist beschädigt.']],
  [/file is required|document is required/, ['Choose a file first.', 'اختار ملف الأول.', 'Wählen Sie zuerst eine Datei.']],
  [/between 1 byte and 10 MB/, ['The document must be 10 MB at most.', 'المستند لازم يكون 10 ميجابايت بالكتير.', 'Das Dokument darf höchstens 10 MB groß sein.']],
  [/already sent/, ['This notification was already sent.', 'الإشعار ده اتبعت قبل كده.', 'Diese Benachrichtigung wurde bereits gesendet.']],
  [/short address is already used/, ['This short address is already used.', 'العنوان المختصر ده مستخدم قبل كده.', 'Diese Kurzadresse wird bereits verwendet.']],
  [/Unpublish the course/, ['Unpublish the course before deleting it.', 'الغي نشر الدورة قبل ما تمسحها.', 'Heben Sie die Veröffentlichung vor dem Löschen auf.']],
  [/Only draft prompt/, ['Only drafts can be changed. Start a new version.', 'المسودات بس اللي بتتعدّل. اعمل إصدار جديد.', 'Nur Entwürfe können geändert werden. Erstellen Sie eine neue Version.']],
  [/Upload a video before/, ['Upload a video before showing the card.', 'ارفع فيديو الأول، أو شيل علامة إظهار البطاقة.', 'Laden Sie zuerst ein Video hoch.']],
]

function describeMessage(message: string, locale: Locale) {
  const refusal = refusals.find(([pattern]) => pattern.test(message))
  if (refusal) return pick(refusal[1], locale)
  const unknown = message.match(/^property (\S+) should not exist/)
  const path = (unknown?.[1] ?? message.match(/^(?:each value in )?([\w.]+) (?:must|should|has)/)?.[1] ?? '').split('.')
  const name = [...path].reverse().find((part) => fields[part])
  const rule = rules.find(([pattern]) => pattern.test(message))
  if (!name || !rule) return message
  const language = languages[path[path.length - 1]]
  const label = pick(fields[name], locale) + (language ? ` (${pick(language, locale)})` : '')
  const limit = message.match(rule[0])?.[1] ?? ''
  return `${label}: ${pick(rule[1], locale).replace('$1', limit)}`
}

/** Why a request failed and what to do about it, in the dashboard's language. */
export function describeApiError(error: unknown, locale: Locale): string | undefined {
  if (!axios.isAxiosError<{ message?: unknown; code?: unknown } | undefined>(error)) return undefined
  const status = error.response?.status
  const data = error.response?.data
  const messages = (Array.isArray(data?.message) ? data.message : [data?.message])
    .filter((item): item is string => typeof item === 'string' && Boolean(item.trim()))
  // A proxy in front of a stopped API answers 5xx without the API's JSON body.
  if (!status || (status >= 500 && !messages.length)) return pick(reasons.offline, locale)
  if (data?.code === 'DATABASE_UPDATE_REQUIRED') return pick(reasons.database, locale)
  if (status === 401) return pick(reasons.session, locale)
  if (status === 403) return pick(reasons.permission, locale)
  if (status === 404) return pick(/^Cannot [A-Z]+ /.test(messages[0] ?? '') ? reasons.oldServer : reasons.missing, locale)
  if (status === 413) return pick(reasons.tooLarge, locale)
  if (status === 429) return pick(reasons.tooMany, locale)
  if (status >= 500) return pick(reasons.server, locale)
  // One line per field is enough: the API lists every rule a field broke, and "missing" explains the others.
  const byField = new Map<string, string>()
  for (const message of messages) {
    const field = message.startsWith('property ') ? message : message.split(' ')[0]
    if (messages.length === 1 || !byField.has(field) || /must be a string|must be an object|should not be empty/.test(message)) byField.set(field, message)
  }
  const described = [...new Set([...byField.values()].map((message) => describeMessage(message, locale)))]
  return described.slice(0, 4).join('\n') || undefined
}

/** For a toast under a translated title; reads the language the page is shown in. */
export function getApiErrorDetail(error: unknown): string | undefined {
  const lang = document.documentElement.lang
  return describeApiError(error, lang === 'en' || lang === 'de' ? lang : 'ar')
}
