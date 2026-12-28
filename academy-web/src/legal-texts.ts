import type { Language } from './types/cms'

export const legalPages = ['privacy', 'terms', 'support'] as const
export type LegalPage = (typeof legalPages)[number]

/** A string is a paragraph, a list becomes bullet points. {email} and {whatsapp} come from the website's contact details. */
type Section = { id?: string; heading: string; body: (string | string[])[] }
type LegalText = { title: string; intro: string; sections: Section[] }

export const legalUpdated = '2026-12-28'

export const legalTexts: Record<LegalPage, Record<Language, LegalText>> = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      intro: 'This policy explains which personal data Timotheus Mission Academy handles in the Timotheus app and on tma-academy.eu, and what you can do about it.',
      sections: [
        { heading: 'Who is responsible', body: ['Timotheus Mission Academy is responsible for this data. For any privacy question, write to {email}.'] },
        { heading: 'Data we handle', body: [[
          'Account: your name, email address, password (stored only as a hash, never as readable text), account status and dates.',
          'Profile picture, if you add one.',
          'Language and app preferences.',
          'Sign-in security: session dates, IP address, and the type of device or browser.',
          'Academy application: the note you send, the decision on it and your student number.',
          'Notifications in the app: which ones you have read.',
          'Website forms: what you write in a prayer request, contact message or donation form, including your name, contact details and any transfer receipt you attach.',
          'AI assistant: it is switched off at the moment. We will update this policy before we switch it on.',
        ], 'Prayer requests can reveal your beliefs or health. Share only what you want the Academy team to read. They are not published.'] },
        { heading: 'Why we use it', body: ['We use this data to run your account, keep it secure, handle your Academy application, answer your messages and follow up donations. We do not sell it, show advertising or use advertising or analytics trackers.'] },
        { heading: 'Who else receives it', body: [[
          'Our hosting provider, Hostinger, stores the website, the app data and uploaded files for us.',
          'Google Fonts and Unsplash: the app and website may load fonts from Google, and the website may load pictures from Unsplash. These services then receive your IP address.',
          'Links to other services, such as WhatsApp, YouTube or registration forms, open under the privacy terms of those services.',
        ], 'Inside the Academy, only administrators can see account data, applications and messages.'] },
        { heading: 'On your device', body: ['The app keeps your sign-in, your language and downloaded Bible texts on your device. The website keeps your language and, after you sign in, a sign-in cookie.'] },
        { heading: 'How long we keep it', body: ['We keep account data until you delete your account. Deactivating an account only blocks it and keeps the data. We keep form messages while we need them to answer you or to document a donation. Backup copies may still contain deleted data until those copies are removed.'] },
        { heading: 'Deleting your account', body: ['You can permanently delete your account in the app profile, or ask us by email. This removes your profile, picture, sign-ins, Academy application, student record and assistant chats. It cannot be undone. Messages and donation forms sent through the website are not linked to an account, so write to us if you want those deleted.'] },
        { heading: 'Your rights', body: ['You can ask for access to your data, a copy of it, correction, deletion or restriction, and you can object to its use. Write to {email}. You can also complain to a data protection authority.'] },
        { heading: 'Changes', body: ['We update this page when the app or our handling of data changes. The date at the top shows the latest version.'] },
      ],
    },
    ar: {
      title: 'سياسة الخصوصية',
      intro: 'توضح هذه السياسة البيانات الشخصية التي تتعامل معها أكاديمية تيموثاوس الإرسالية في تطبيق Timotheus وعلى موقع tma-academy.eu، وما يمكنك فعله بشأنها.',
      sections: [
        { heading: 'المسؤول عن البيانات', body: ['أكاديمية تيموثاوس الإرسالية هي المسؤولة عن هذه البيانات. لأي سؤال عن الخصوصية راسلنا على {email}.'] },
        { heading: 'البيانات التي نتعامل معها', body: [[
          'الحساب: الاسم والبريد الإلكتروني وكلمة المرور (تُحفظ مشفّرة بصيغة لا يمكن قراءتها) وحالة الحساب وتواريخه.',
          'الصورة الشخصية إذا أضفتها.',
          'اللغة وتفضيلات التطبيق.',
          'أمان تسجيل الدخول: تواريخ الجلسات وعنوان IP ونوع الجهاز أو المتصفح.',
          'طلب الالتحاق بالأكاديمية: الملاحظة التي ترسلها والقرار ورقم الطالب.',
          'إشعارات التطبيق: ما قرأته منها.',
          'نماذج الموقع: ما تكتبه في طلب الصلاة أو رسالة التواصل أو نموذج التبرع، ومنه الاسم وبيانات التواصل وإيصال التحويل إذا أرفقته.',
          'المساعد الذكي: متوقف حاليًا، وسنحدّث هذه السياسة قبل تشغيله.',
        ], 'قد تكشف طلبات الصلاة عن إيمانك أو صحتك، فاكتب فقط ما تريد أن يقرأه فريق الأكاديمية. ولا تُنشر هذه الطلبات.'] },
        { heading: 'لماذا نستخدمها', body: ['نستخدم هذه البيانات لتشغيل حسابك وحمايته، والنظر في طلب التحاقك، والرد على رسائلك، ومتابعة التبرعات. لا نبيعها، ولا نعرض إعلانات، ولا نستخدم أدوات تتبع للإعلانات أو التحليلات.'] },
        { heading: 'من يتلقاها أيضًا', body: [[
          'شركة الاستضافة Hostinger تحفظ لنا الموقع وبيانات التطبيق والملفات المرفوعة.',
          'خطوط Google وصور Unsplash: قد يحمّل التطبيق والموقع الخطوط من Google، وقد يحمّل الموقع صورًا من Unsplash، فيصل إليهما عنوان IP الخاص بك.',
          'الروابط إلى خدمات أخرى مثل واتساب ويوتيوب ونماذج التسجيل تخضع لسياسات الخصوصية الخاصة بها.',
        ], 'داخل الأكاديمية لا يرى بيانات الحسابات والطلبات والرسائل إلا المسؤولون.'] },
        { heading: 'على جهازك', body: ['يحفظ التطبيق على جهازك تسجيل الدخول واللغة ونصوص الكتاب المقدس التي حمّلتها. ويحفظ الموقع لغتك، وملف ارتباط لتسجيل الدخول بعد دخولك.'] },
        { heading: 'مدة الاحتفاظ', body: ['نحتفظ ببيانات الحساب حتى تحذف حسابك. تعطيل الحساب يوقفه فقط ولا يحذف بياناته. ونحتفظ برسائل النماذج ما دمنا نحتاجها للرد عليك أو لتوثيق التبرع. وقد تبقى البيانات المحذوفة في النسخ الاحتياطية حتى تُزال تلك النسخ.'] },
        { heading: 'حذف حسابك', body: ['يمكنك حذف حسابك نهائيًا من صفحة حسابك في التطبيق، أو أن تطلب ذلك منا بالبريد الإلكتروني. يشمل الحذف ملفك وصورتك وجلسات الدخول وطلب الالتحاق وسجل الطالب ومحادثات المساعد، ولا يمكن التراجع عنه. الرسائل ونماذج التبرع المرسلة من الموقع غير مرتبطة بحساب، فراسلنا إذا أردت حذفها.'] },
        { heading: 'حقوقك', body: ['يمكنك طلب الاطلاع على بياناتك أو الحصول على نسخة منها أو تصحيحها أو حذفها أو تقييد استخدامها، ويمكنك الاعتراض على استخدامها. راسلنا على {email}. ويمكنك أيضًا تقديم شكوى إلى هيئة حماية البيانات.'] },
        { heading: 'التغييرات', body: ['نحدّث هذه الصفحة عند تغيّر التطبيق أو طريقة تعاملنا مع البيانات. ويوضح التاريخ أعلى الصفحة آخر نسخة.'] },
      ],
    },
    de: {
      title: 'Datenschutzerklärung',
      intro: 'Diese Erklärung beschreibt, welche personenbezogenen Daten die Timotheus Missionsakademie in der Timotheus-App und auf tma-academy.eu verarbeitet und welche Möglichkeiten Sie haben.',
      sections: [
        { heading: 'Verantwortlich', body: ['Verantwortlich für diese Daten ist die Timotheus Missionsakademie. Bei Fragen zum Datenschutz schreiben Sie an {email}.'] },
        { heading: 'Welche Daten wir verarbeiten', body: [[
          'Konto: Name, E-Mail-Adresse, Passwort (nur als Hash gespeichert, nie im Klartext), Kontostatus und Zeitpunkte.',
          'Profilbild, falls Sie eines hinzufügen.',
          'Sprache und App-Einstellungen.',
          'Sicherheit der Anmeldung: Sitzungszeiten, IP-Adresse und Art des Geräts oder Browsers.',
          'Bewerbung an der Akademie: Ihre Nachricht, die Entscheidung und Ihre Studierendennummer.',
          'Mitteilungen in der App: welche Sie gelesen haben.',
          'Formulare der Website: was Sie in Gebetsanliegen, Kontaktnachrichten oder Spendenformulare schreiben, einschließlich Name, Kontaktdaten und eines angehängten Überweisungsbelegs.',
          'KI-Assistent: Er ist derzeit abgeschaltet. Wir aktualisieren diese Erklärung, bevor wir ihn einschalten.',
        ], 'Gebetsanliegen können Ihren Glauben oder Ihre Gesundheit erkennen lassen. Schreiben Sie nur, was das Team der Akademie lesen soll. Sie werden nicht veröffentlicht.'] },
        { heading: 'Wofür wir sie nutzen', body: ['Wir nutzen diese Daten, um Ihr Konto zu führen und zu schützen, Ihre Bewerbung zu bearbeiten, Nachrichten zu beantworten und Spenden zuzuordnen. Wir verkaufen sie nicht, zeigen keine Werbung und setzen keine Werbe- oder Analyse-Tracker ein.'] },
        { heading: 'Wer sie außerdem erhält', body: [[
          'Unser Hosting-Anbieter Hostinger speichert für uns die Website, die App-Daten und hochgeladene Dateien.',
          'Google Fonts und Unsplash: App und Website können Schriften von Google laden, die Website auch Bilder von Unsplash. Diese Dienste erhalten dabei Ihre IP-Adresse.',
          'Für Links zu anderen Diensten wie WhatsApp, YouTube oder Anmeldeformularen gelten deren Datenschutzbestimmungen.',
        ], 'Innerhalb der Akademie sehen nur Administratoren Kontodaten, Bewerbungen und Nachrichten.'] },
        { heading: 'Auf Ihrem Gerät', body: ['Die App speichert Ihre Anmeldung, Ihre Sprache und heruntergeladene Bibeltexte auf Ihrem Gerät. Die Website speichert Ihre Sprache und nach der Anmeldung ein Anmelde-Cookie.'] },
        { heading: 'Speicherdauer', body: ['Kontodaten speichern wir, bis Sie Ihr Konto löschen. Eine Deaktivierung sperrt das Konto nur, die Daten bleiben erhalten. Formularnachrichten bewahren wir auf, solange wir sie für die Antwort oder als Nachweis einer Spende brauchen. Sicherungskopien können gelöschte Daten enthalten, bis diese Kopien entfernt werden.'] },
        { heading: 'Konto löschen', body: ['Sie können Ihr Konto im Profil der App dauerhaft löschen oder uns per E-Mail darum bitten. Gelöscht werden Profil, Bild, Anmeldungen, Bewerbung, Studierendeneintrag und Chats mit dem Assistenten. Das lässt sich nicht rückgängig machen. Nachrichten und Spendenformulare der Website sind mit keinem Konto verknüpft. Schreiben Sie uns, wenn wir sie löschen sollen.'] },
        { heading: 'Ihre Rechte', body: ['Sie können Auskunft, eine Kopie, Berichtigung, Löschung oder Einschränkung verlangen und der Nutzung widersprechen. Schreiben Sie an {email}. Sie können sich auch bei einer Datenschutzaufsichtsbehörde beschweren.'] },
        { heading: 'Änderungen', body: ['Wir aktualisieren diese Seite, wenn sich die App oder unser Umgang mit Daten ändert. Das Datum oben zeigt den aktuellen Stand.'] },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms of Service',
      intro: 'These terms apply when you use the Timotheus app and tma-academy.eu. By creating an account you agree to them.',
      sections: [
        { heading: 'What we offer', body: ['Timotheus Mission Academy offers Bible reading, Christian teaching, information about courses, prayer meetings and events, and an account for Academy students. We may change, add or stop parts of the service.'] },
        { heading: 'Your account', body: ['Give correct details, keep your password private and tell us if someone else uses your account. If you are under 16, use the service only with the consent of a parent or guardian.'] },
        { heading: 'Courses', body: ['An application or registration does not guarantee a place. The Academy decides on admission. The details of a course are agreed with you directly.'] },
        { heading: 'Fair use', body: ['Do not break the law, harm or impersonate others, upload content you have no right to use, or try to disturb or bypass the security of the service. We may suspend accounts that do.'] },
        { heading: 'Content', body: ['Texts, pictures, videos and Bible translations belong to the Academy or their owners. You may use them for personal study. Ask us before you publish or sell them.'] },
        { heading: 'Links to other services', body: ['Some links open services we do not run, such as WhatsApp, YouTube, online meetings or registration forms. Their own terms apply there.'] },
        { heading: 'Availability and liability', body: ['We work to keep the service correct and available but cannot promise that it is always free of errors or interruptions. Nothing in these terms limits rights or liability that the law does not allow us to limit.'] },
        { heading: 'Ending your use', body: ['You can stop using the service at any time and permanently delete your account in the app profile.'] },
        { heading: 'Contact and changes', body: ['Questions about these terms: {email}. If we change them, we publish the new version here with its date.'] },
      ],
    },
    ar: {
      title: 'شروط الخدمة',
      intro: 'تسري هذه الشروط عند استخدامك تطبيق Timotheus وموقع tma-academy.eu. وبإنشاء حساب فإنك توافق عليها.',
      sections: [
        { heading: 'ما نقدمه', body: ['تقدم أكاديمية تيموثاوس الإرسالية قراءة الكتاب المقدس وتعليمًا مسيحيًا ومعلومات عن الدورات واجتماعات الصلاة والفعاليات، وحسابًا لطلاب الأكاديمية. وقد نغيّر أجزاء من الخدمة أو نضيف إليها أو نوقفها.'] },
        { heading: 'حسابك', body: ['اكتب بيانات صحيحة، وحافظ على سرية كلمة المرور، وأخبرنا إذا استخدم شخص آخر حسابك. إذا كان عمرك أقل من 16 سنة فاستخدم الخدمة بموافقة أحد والديك أو ولي أمرك فقط.'] },
        { heading: 'الدورات', body: ['تقديم الطلب أو التسجيل لا يضمن مكانًا، والقبول قرار الأكاديمية. ويتم الاتفاق معك مباشرة على تفاصيل كل دورة.'] },
        { heading: 'الاستخدام السليم', body: ['لا تخالف القانون، ولا تؤذِ الآخرين أو تنتحل شخصياتهم، ولا ترفع محتوى لا تملك حق استخدامه، ولا تحاول تعطيل الخدمة أو تجاوز حمايتها. ويجوز لنا إيقاف الحسابات التي تفعل ذلك.'] },
        { heading: 'المحتوى', body: ['النصوص والصور والفيديوهات وترجمات الكتاب المقدس ملك للأكاديمية أو لأصحابها. يمكنك استخدامها للدراسة الشخصية، واطلب إذننا قبل نشرها أو بيعها.'] },
        { heading: 'روابط الخدمات الأخرى', body: ['تفتح بعض الروابط خدمات لا نديرها، مثل واتساب ويوتيوب والاجتماعات عبر الإنترنت ونماذج التسجيل، وتسري عليها شروطها الخاصة.'] },
        { heading: 'توفر الخدمة والمسؤولية', body: ['نعمل على أن تكون الخدمة صحيحة ومتاحة، لكن لا يمكننا ضمان خلوها دائمًا من الأخطاء أو الانقطاع. ولا تحد هذه الشروط من أي حقوق أو مسؤولية لا يسمح القانون بالحد منها.'] },
        { heading: 'إنهاء الاستخدام', body: ['يمكنك التوقف عن استخدام الخدمة في أي وقت، وحذف حسابك نهائيًا من صفحة حسابك في التطبيق.'] },
        { heading: 'التواصل والتغييرات', body: ['للأسئلة عن هذه الشروط: {email}. وإذا غيّرناها ننشر النسخة الجديدة هنا مع تاريخها.'] },
      ],
    },
    de: {
      title: 'Nutzungsbedingungen',
      intro: 'Diese Bedingungen gelten für die Timotheus-App und tma-academy.eu. Mit dem Anlegen eines Kontos stimmen Sie ihnen zu.',
      sections: [
        { heading: 'Unser Angebot', body: ['Die Timotheus Missionsakademie bietet Bibellesen, christliche Lehre, Informationen zu Kursen, Gebetstreffen und Veranstaltungen sowie ein Konto für Studierende der Akademie. Wir können Teile des Angebots ändern, ergänzen oder einstellen.'] },
        { heading: 'Ihr Konto', body: ['Machen Sie richtige Angaben, halten Sie Ihr Passwort geheim und informieren Sie uns, wenn jemand anderes Ihr Konto nutzt. Wenn Sie unter 16 Jahre alt sind, nutzen Sie das Angebot nur mit Zustimmung eines Elternteils oder Vormunds.'] },
        { heading: 'Kurse', body: ['Eine Bewerbung oder Anmeldung garantiert keinen Platz. Über die Aufnahme entscheidet die Akademie. Einzelheiten eines Kurses werden direkt mit Ihnen vereinbart.'] },
        { heading: 'Faire Nutzung', body: ['Verstoßen Sie nicht gegen Gesetze, schaden Sie niemandem, geben Sie sich nicht als andere aus, laden Sie keine Inhalte ohne Nutzungsrecht hoch und versuchen Sie nicht, den Dienst zu stören oder seine Sicherheit zu umgehen. Wir können solche Konten sperren.'] },
        { heading: 'Inhalte', body: ['Texte, Bilder, Videos und Bibelübersetzungen gehören der Akademie oder ihren Rechteinhabern. Sie dürfen sie für das persönliche Studium nutzen. Fragen Sie uns, bevor Sie sie veröffentlichen oder verkaufen.'] },
        { heading: 'Links zu anderen Diensten', body: ['Einige Links öffnen Dienste, die wir nicht betreiben, etwa WhatsApp, YouTube, Online-Treffen oder Anmeldeformulare. Dort gelten deren Bedingungen.'] },
        { heading: 'Verfügbarkeit und Haftung', body: ['Wir bemühen uns um ein korrektes und verfügbares Angebot, können aber nicht versprechen, dass es immer fehlerfrei und ohne Unterbrechung läuft. Rechte und Haftung, die gesetzlich nicht beschränkt werden dürfen, bleiben unberührt.'] },
        { heading: 'Nutzung beenden', body: ['Sie können die Nutzung jederzeit beenden und Ihr Konto im Profil der App dauerhaft löschen.'] },
        { heading: 'Kontakt und Änderungen', body: ['Fragen zu diesen Bedingungen: {email}. Bei Änderungen veröffentlichen wir die neue Fassung hier mit Datum.'] },
      ],
    },
  },
  support: {
    en: {
      title: 'Help and Support',
      intro: 'Do you need help with the Timotheus app or website? Write to us.',
      sections: [
        { heading: 'Contact', body: [['Email: {email}', 'WhatsApp: {whatsapp}'], 'Tell us which phone you use and what happened. Never send us your password.'] },
        { heading: 'I cannot sign in', body: ['Check your email address and password. If you forgot your password or your account is deactivated, write to us from the email address of your account.'] },
        { id: 'delete-account', heading: 'Delete my account', body: [
          'In the app: open Profile, choose "Delete account" and confirm with your password.',
          'Without the app: write to {email} from the email address of your account and ask us to delete it.',
          'This permanently removes your profile, picture, sign-ins, Academy application, student record and assistant chats. Backup copies may still contain them until those copies are removed.',
        ] },
      ],
    },
    ar: {
      title: 'المساعدة والدعم',
      intro: 'هل تحتاج إلى مساعدة في تطبيق Timotheus أو الموقع؟ راسلنا.',
      sections: [
        { heading: 'التواصل', body: [['البريد الإلكتروني: {email}', 'واتساب: {whatsapp}'], 'أخبرنا بنوع هاتفك وبما حدث، ولا ترسل لنا كلمة المرور أبدًا.'] },
        { heading: 'لا أستطيع تسجيل الدخول', body: ['تأكد من البريد الإلكتروني وكلمة المرور. إذا نسيت كلمة المرور أو كان حسابك معطّلًا فراسلنا من البريد الإلكتروني المسجل في حسابك.'] },
        { id: 'delete-account', heading: 'حذف حسابي', body: [
          'من التطبيق: افتح صفحة حسابي، واختر "حذف الحساب"، وأكّد بكلمة المرور.',
          'من دون التطبيق: راسلنا على {email} من البريد الإلكتروني المسجل في حسابك واطلب حذفه.',
          'يزيل الحذف نهائيًا ملفك وصورتك وجلسات الدخول وطلب الالتحاق وسجل الطالب ومحادثات المساعد. وقد تبقى في النسخ الاحتياطية حتى تُزال تلك النسخ.',
        ] },
      ],
    },
    de: {
      title: 'Hilfe und Support',
      intro: 'Brauchen Sie Hilfe mit der Timotheus-App oder der Website? Schreiben Sie uns.',
      sections: [
        { heading: 'Kontakt', body: [['E-Mail: {email}', 'WhatsApp: {whatsapp}'], 'Nennen Sie uns Ihr Telefonmodell und was passiert ist. Senden Sie uns nie Ihr Passwort.'] },
        { heading: 'Ich kann mich nicht anmelden', body: ['Prüfen Sie E-Mail-Adresse und Passwort. Wenn Sie Ihr Passwort vergessen haben oder Ihr Konto deaktiviert ist, schreiben Sie uns von der E-Mail-Adresse Ihres Kontos.'] },
        { id: 'delete-account', heading: 'Mein Konto löschen', body: [
          'In der App: Öffnen Sie das Profil, wählen Sie „Konto löschen“ und bestätigen Sie mit Ihrem Passwort.',
          'Ohne App: Schreiben Sie von der E-Mail-Adresse Ihres Kontos an {email} und bitten Sie um die Löschung.',
          'Damit werden Profil, Bild, Anmeldungen, Bewerbung, Studierendeneintrag und Chats mit dem Assistenten dauerhaft entfernt. Sicherungskopien können sie enthalten, bis diese Kopien entfernt werden.',
        ] },
      ],
    },
  },
}
