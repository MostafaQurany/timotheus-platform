# Course marketing screens: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The app's "Built on the Rock" and "Language School" screens sell the Academy's courses with a promo, details and a register button, all edited from the dashboard.

**Architecture:** The API stores two new course columns (`promo_video_url`, `registration_url`) and new optional per-language fields inside the existing `translations` JSON (`duration`, `schedule`, `format`, `outcomes[]`, `steps[]`); the public course responses also carry the Academy WhatsApp number from the published website content, and a new public `GET programs/:slug` returns the program's title and description. The dashboard course editor gets the fields. The Flutter app gets a small course model, a rebuilt program screen and a rebuilt course screen.

**Tech Stack:** NestJS + TypeORM migrations + Jest (API); React + Vitest (dashboard, `dashboard/`); Flutter + `video_player` + `url_launcher` (app, repo `e:/projects flutter/timotheus`).

**Spec:** `docs/superpowers/specs/2026-12-26-course-marketing-app-design.md`

## Global Constraints

- Lessons, meeting links, admission and permissions are untouched; the course screen no longer requests lessons.
- All new course text exists in `en`, `ar`, `de`.
- Promo upload uses the existing dashboard media upload (`/admin/academy/website/media`, 100 MB).
- No new Flutter packages.
- App repo: work on a new branch; commit only files this plan touches (the user has unrelated uncommitted files there).

## Review Focus

- A course with no promo, no link and no WhatsApp number → cover picture shown, register button hidden, no error. (Task 4 test.)
- A YouTube promo link → opens outside the app instead of trying to play in `video_player`. (Task 4 test on `promoKind`.)
- Translation fields missing in a language → falls back to English per field, never shows empty cards. (Task 4 test.)
- WhatsApp number written with spaces and `+` (e.g. `+49 152 34567890`) → `wa.me/4915234567890`. (Task 4 test.)
- Old courses saved before this change (no new keys) → still load in dashboard and app. (Tasks 1 and 3 tests.)

---

### Task 1: API — course marketing fields, WhatsApp number, program info

**Files:**
- Create: `src/database/mysql-migrations/1798500000000-course-marketing.ts`
- Create: `src/modules/academy/course-marketing.ts` (pure helpers)
- Test: `src/modules/academy/course-marketing.spec.ts`
- Modify: `src/modules/academy/academy-learning.controller.ts`

**Interfaces:**
- Produces (HTTP, public, `channel=mobile` default):
  - Course rows (from `programs/:slug/courses` and `courses/:id`) add `promoVideoUrl: string|null`, `registrationUrl: string|null`, `whatsappNumber: string|null`; each translation may add `duration?`, `schedule?`, `format?` (strings ≤ 200), `outcomes?`, `steps?` (string arrays, ≤ 20 items, each ≤ 300).
  - `GET api/v1/programs/:slug` → `{ success, data: { slug, title: {en,ar,de}, description: {en,ar,de} } }`; 404 when inactive, hidden on the channel, or unknown.
  - Admin `POST/PATCH courses` accept `promoVideoUrl?`, `registrationUrl?` (http/https URL ≤ 2048, or null) and the new translation fields.
- Produces (TS): `whatsappOf(published: unknown): string | null` in `course-marketing.ts` — reads `contactInfo.whatsappNumber`, trims, returns null when empty/missing; `programSlugType(slug: string): ProgramType | null` (move the existing slug mapping, keep `built-on-rock` alias).

- [ ] **Step 1: Write the failing tests** in `course-marketing.spec.ts`:

```ts
it('reads the WhatsApp number from published content', () =>
  expect(whatsappOf({ contactInfo: { whatsappNumber: ' +49 152 34567890 ' } })).toBe('+49 152 34567890'))
it('has no WhatsApp number when none is published', () => {
  expect(whatsappOf(null)).toBeNull(); expect(whatsappOf({ contactInfo: { whatsappNumber: '' } })).toBeNull()
})
it('maps program addresses to program types', () => {
  expect(programSlugType('built-on-the-rock')).toBe(ProgramType.BUILT_ON_THE_ROCK)
  expect(programSlugType('built-on-rock')).toBe(ProgramType.BUILT_ON_THE_ROCK)
  expect(programSlugType('language-school')).toBe(ProgramType.LANGUAGE_SCHOOL)
  expect(programSlugType('nope')).toBeNull()
})
it('accepts marketing fields and rejects bad ones', async () => {
  const ok = plainToInstance(TranslationDto, { locale: 'ar', title: 'x', duration: '8 أسابيع', outcomes: ['a'], steps: ['b'] })
  expect(await validate(ok)).toHaveLength(0)
  const bad = plainToInstance(TranslationDto, { locale: 'ar', title: 'x', outcomes: Array(21).fill('a') })
  expect((await validate(bad)).length).toBeGreaterThan(0)
})
```

`TranslationDto` must be exported from the controller file for this test.

- [ ] **Step 2: Run** `npx jest src/modules/academy/course-marketing.spec.ts` — Expected: FAIL (module not found).
- [ ] **Step 3: Implement** helpers; export and extend `TranslationDto` (`@IsOptional() @IsString() @MaxLength(200)` for the three strings; `@IsOptional() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(300, { each: true })` for the arrays); add the two URL fields to `CourseDto` with the same rule as `coverImage`; migration adds `promo_video_url text NULL`, `registration_url text NULL` to `academy_courses` (down drops them); include both in `courseFields` and in the INSERT/UPDATE; in the public `courses` and `course` handlers add `whatsappNumber` from `SELECT published FROM academy_site_content WHERE id = 1`; add `GET programs/:slug` reading the program by type with `isActive` and the channel column.
- [ ] **Step 4: Run** `npx jest src/modules/academy` and `npx tsc --noEmit -p tsconfig.json` — Expected: PASS, no errors.
- [ ] **Step 5: Apply the migration locally** (`npm run migration:run` or the repo's equivalent in `package.json`) and check `curl "http://127.0.0.1:3000/api/v1/programs/language-school"` returns title/description and `.../programs/language-school/courses` rows include `whatsappNumber` — after restarting the API from the new build.
- [ ] **Step 6: Commit** `feat(api): marketing fields for academy courses`.

### Task 2: Dashboard — course editor fields

**Files:**
- Modify: `dashboard/src/features/academy/api/academy.api.ts` (`AcademyTranslation` + `AcademyCourse` types)
- Modify: `dashboard/src/features/academy/pages/course-editor.tsx`
- Modify: `dashboard/src/features/academy/academy-copy.ts`
- Test: `dashboard/src/features/academy/pages/courses-panel.test.tsx`

**Interfaces:**
- Consumes: Task 1 HTTP fields.
- Produces: `AcademyTranslation` gains `duration?`, `schedule?`, `format?: string`, `outcomes?`, `steps?: string[]`; `AcademyCourse` gains `promoVideoUrl?`, `registrationUrl?: string | null`.

Editor additions (course only, not lessons): in `TranslationFields` when `!lesson` — inputs Duration, Schedule, Format; textareas "What students will learn" and "How to register" edited one item per line (split on new lines, empty lines dropped, saved as arrays). Below the cover: a promo `MediaField`-like block (upload via `academyApi.uploadCover`, accept `video/mp4,video/quicktime,video/webm`, or paste a link) and a "Registration link" URL input with hint "If empty, the register button opens the Academy WhatsApp." Copy keys (en/ar/de) for every new label and hint; Arabic in the dashboard's Egyptian register.

- [ ] **Step 1: Failing test** in `courses-panel.test.tsx`: opening an existing course, typing "8 weeks" in Duration, two lines in "What students will learn", a registration link, then saving sends `updateCourse` with `translations[..en].duration === '8 weeks'`, `outcomes` as the two lines, and `registrationUrl`. Also: a course without the new keys opens without errors and saves unchanged values.
- [ ] **Step 2: Run** `cd dashboard && npx vitest run src/features/academy/pages/courses-panel.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `cd dashboard && npx vitest run && npx tsc --noEmit -p tsconfig.app.json && npx oxlint src` — Expected: all pass, no errors.
- [ ] **Step 5: Commit** `feat(dashboard): edit course promo, details and registration`.

### Task 3: App — course and program models

**Files (app repo):**
- Create: `lib/features/academy/data/academy_course.dart`
- Modify: `lib/features/academy/data/academy_repository.dart`
- Test: `test/features/academy/academy_course_test.dart`

**Interfaces:**
- Produces:
  - `enum PromoKind { none, video, link }`
  - `class AcademyCourse { id, slug, coverImage?, instructorName?, promoVideoUrl?, registrationUrl?, whatsappNumber?; AcademyCourseText textFor(String locale); PromoKind get promoKind; Uri? registrationUri(String locale); factory AcademyCourse.fromJson(Map<String,dynamic>) }`
  - `class AcademyCourseText { title, shortDescription, description, duration, schedule, format: String; outcomes, steps: List<String> }` — each field falls back to English when empty in `locale`.
  - `class AcademyProgramInfo { String title(String locale); String description(String locale); factory fromJson }`
  - Repository: `Future<List<AcademyCourse>> listCourses(String programSlug)`, `Future<AcademyCourse> getCourse(String id)`, `Future<AcademyProgramInfo?> getProgram(String slug)` (null on 404/failure).
- `promoKind`: `video` when the URL path ends in `.mp4`, `.mov` or `.webm` (case-insensitive); `link` for any other http(s) URL; `none` otherwise.
- `registrationUri`: `registrationUrl` when present; else `https://wa.me/<digits of whatsappNumber>?text=<encoded message with the course title>`; else null. Message per locale: ar `أريد التسجيل في كورس: <title>`, en `I would like to register for the course: <title>`, de `Ich möchte mich für den Kurs anmelden: <title>`.

- [ ] **Step 1: Failing tests** covering: fallback to English per field; `promoKind` for `https://x/a.MP4`, `https://youtu.be/abc`, null; `registrationUri` uses the link first, then `wa.me/4915234567890?text=...` from `+49 152 34567890`, then null; `fromJson` of an old course without new keys.
- [ ] **Step 2: Run** `flutter test test/features/academy/academy_course_test.dart` (with `TEMP`/`TMP` set to `E:\flutter-tmp` — drive C is full) — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same — Expected: PASS.
- [ ] **Step 5: Commit** in the app repo `feat(academy): course and program models with marketing fields`.

### Task 4: App — program and course screens

**Files (app repo):**
- Modify: `lib/features/academy/presentation/screens/academy_program_courses_screen.dart` (rebuild; remove hard-coded videos/books/articles tabs and sample items)
- Modify: `lib/features/academy/presentation/screens/academy_course_detail_screen.dart` (rebuild course part; keep the lesson screen class in the file untouched but no longer reached from the course screen)
- Modify: `lib/l10n/app_en.arb`, `app_ar.arb`, `app_de.arb` (+ regenerate with `flutter gen-l10n`)
- Test: `test/features/academy/course_marketing_screens_test.dart`

**Interfaces:**
- Consumes: Task 3 models and repository.
- Screens take an injectable `AcademyRepository` and an injectable `Future<bool> Function(Uri) openLink` (default `launchUrl(uri, mode: LaunchMode.externalApplication)`) so tests can assert links.

Program screen: hero with the existing program picture and gradient, program title/description from `getProgram` (fallback to the current l10n title/description), course cards (cover, title, instructor, duration, "Registration open" badge when `registrationUri != null`), empty state, error state with retry.
Course screen: promo area (`video` → inline `VideoPlayer` with play/pause, muted until tapped; `link` → cover with a play button that calls `openLink`; `none` → cover), title, instructor, info chips (duration, schedule, format — only non-empty), "What you will learn" bullets, "How to register" numbered steps, bottom fixed button "Register for the course" calling `openLink(registrationUri)`; hidden when null. Uses the app's existing colors and dimensions (`AppColors`, `AppDimensions`).

New l10n keys: `courseRegistrationOpen`, `courseWhatYouWillLearn`, `courseHowToRegister`, `courseRegister`, `courseDuration`, `courseSchedule`, `courseFormat`, `courseWatchPromo`.

- [ ] **Step 1: Failing widget tests:** program screen with a fake repository shows the course title, instructor and "Registration open"; no "Videos"/"Books" tabs; tapping a card opens the course screen. Course screen shows outcomes and steps; tapping "Register for the course" calls `openLink` with the WhatsApp URI when no link is set; with no link and no number the button is absent; a YouTube promo shows the play button and calls `openLink` with that URL.
- [ ] **Step 2: Run** `flutter test test/features/academy` — Expected: FAIL.
- [ ] **Step 3: Implement** and regenerate l10n.
- [ ] **Step 4: Run** `flutter test test/features/academy test/features/home` and `flutter analyze lib/features/academy` — Expected: academy tests pass; home tests unchanged from before (two were already failing); no analyzer issues.
- [ ] **Step 5: Commit** in the app repo `feat(academy): marketing screens for programs and courses`.
