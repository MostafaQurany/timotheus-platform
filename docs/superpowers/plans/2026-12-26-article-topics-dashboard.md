# Articles by topic in the dashboard: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the dashboard's "Articles" page, people pick a topic first and add or edit articles inside it, with a plain explanation at each step.

**Architecture:** Pure helpers (`article-topics.ts`) read and change the draft: articles of a topic, counts, moving an article, removing a topic. A new screen (`pages/article-topics.tsx`) replaces the two flat lists of the "Articles" part; `PartEditor` renders it in place of the `articleContent.{lang}.articles` field and skips the `articleTopics` field. Both fields stay in `parts`, so the "All pictures" page and the content-path test keep working. Single topic and single article fields reuse the existing `ObjectFields`.

**Tech Stack:** React 19, TanStack Query, react-router, Vitest + Testing Library, oxlint. Dashboard only.

**Spec:** `docs/superpowers/specs/2026-12-26-article-topics-dashboard-design.md`

## Global Constraints

- Two levels only: topic → articles.
- No change to stored content shape: topics in `articleTopics` (shared, with `translations`), articles in `articleContent.<lang>.articles`, linked by `topicId`; `''` means "no topic".
- No website change. (The website already shows the topic's title as an article's label: `academy-web/src/App.tsx` around line 1771.)
- Every new text in English, Arabic and German, in `academy-copy.ts`, Arabic in the dashboard's Egyptian register.
- Removing a topic never deletes articles: they move to "without a topic".

## Review Focus

- An article whose `topicId` names a topic that no longer exists → shown under "Articles without a topic", not hidden. (Test in Task 1.)
- Removing a topic moves its articles to no topic in **every** language, not only the one being edited. (Test in Task 1.)
- A new article added inside a topic in Arabic is saved with that `topicId` and every template field. (Test in Task 2.)
- Switching the editing language keeps the opened topic open, and lists that language's articles. (Test in Task 2.)
- Unsaved work survives leaving the dashboard page and coming back (the draft is already kept by `WebsiteManager`; the existing test is rewritten in Task 2).

---

### Task 1: Draft helpers for topics and their articles

**Files:**
- Create: `dashboard/src/features/academy/article-topics.ts`
- Test: `dashboard/src/features/academy/article-topics.test.ts`

**Interfaces:**
- Produces:
  - `type Draft = Record<string, unknown>`
  - `topicsOf(draft: Draft): Record<string, unknown>[]` — `draft.articleTopics` or `[]`.
  - `articlesIn(draft: Draft, language: string, topicId: string): { article: Record<string, unknown>; index: number }[]` — `index` is the position in `articleContent.<language>.articles`. `topicId === ''` returns articles with no `topicId` **or** a `topicId` not in `topicsOf(draft)`.
  - `removeTopic(draft: Draft, topicId: string): Draft` — removes the topic and sets `topicId: ''` on its articles in `ar`, `en` and `de`. Does not mutate `draft`.

- [ ] **Step 1: Write the failing tests**

```ts
const draft = {
  articleTopics: [{ id: 'jesus', title: 'من هو يسوع؟' }, { id: 'spirit', title: 'الروح القدس' }],
  articleContent: {
    ar: { articles: [{ title: 'ألوهية المسيح', topicId: 'jesus' }, { title: 'بدون', topicId: '' }, { title: 'يتيم', topicId: 'gone' }, { title: 'الروح', topicId: 'spirit' }] },
    en: { articles: [{ title: 'Divinity', topicId: 'jesus' }] },
    de: { articles: [] },
  },
}
it('lists the articles of one topic with their positions', () =>
  expect(articlesIn(draft, 'ar', 'jesus')).toEqual([{ article: draft.articleContent.ar.articles[0], index: 0 }]))
it('puts articles without a topic or with a removed topic together', () =>
  expect(articlesIn(draft, 'ar', '').map(item => item.index)).toEqual([1, 2]))
it('removing a topic keeps its articles in every language', () => {
  const next = removeTopic(draft, 'jesus')
  expect(topicsOf(next).map(topic => topic.id)).toEqual(['spirit'])
  expect(getIn(next, ['articleContent', 'ar', 'articles', 0, 'topicId'])).toBe('')
  expect(getIn(next, ['articleContent', 'en', 'articles', 0, 'topicId'])).toBe('')
  expect(draft.articleTopics).toHaveLength(2)
})
```

- [ ] **Step 2: Run them to see them fail**

Run: `cd dashboard && npx vitest run src/features/academy/article-topics.test.ts`
Expected: FAIL, cannot resolve `./article-topics`.

- [ ] **Step 3: Implement the three functions in `article-topics.ts`** using `getIn`/`setIn` from `website-parts.ts`.

- [ ] **Step 4: Run them to see them pass**

Run: `cd dashboard && npx vitest run src/features/academy/article-topics.test.ts`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add dashboard/src/features/academy/article-topics.ts dashboard/src/features/academy/article-topics.test.ts
git commit -m "feat(dashboard): helpers for articles grouped by topic"
```

### Task 2: The topic-first articles screen

**Files:**
- Create: `dashboard/src/features/academy/pages/article-topics.tsx`
- Modify: `dashboard/src/features/academy/pages/website-fields.tsx` (export `ObjectFields`; in `PartEditor` render `<ArticlesByTopic>` for `articleContent.{lang}.articles`, render nothing for `articleTopics`)
- Modify: `dashboard/src/features/academy/academy-copy.ts` (new keys below)
- Modify: `dashboard/src/index.css` (small styles next to `.site-parts`)
- Modify: `scripts/test-website-editor.mjs` line 40 (the Articles step follows the new screen)
- Test: `dashboard/src/features/academy/pages/website-manager.test.tsx` (replace "adds an article with every field…")

**Interfaces:**
- Consumes: Task 1's `topicsOf`, `articlesIn`, `removeTopic`; `EditorProps`, `MediaField` from `website-fields.tsx`; templates from the `articles` part in `website-parts.ts` (`field.template` of `articleContent.{lang}.articles` and of `articleTopics`).
- Produces: `export function ArticlesByTopic(props: EditorProps & { articleTemplate: Record<string, unknown>; topicTemplate: Record<string, unknown> }): JSX.Element`

What the screen shows (`selected` is local state: `null` = overview, `''` = without a topic, else a topic id):

1. **Overview.** Explanation `topicsHelp`. One `.site-part` card per topic (picture, title in the editing language, "N articles" via `articleCount`), then a card "Articles without a topic" (`noTopicArticles`) only when it has any, then the button `+ newTopic`. `newTopic` appends `{ id: crypto.randomUUID(), ...topicTemplate }` and opens it.
2. **One topic.** Button `allTopics` back to the overview. Heading = topic title. Explanation `topicDetailsHelp`, then the topic's fields via `ObjectFields` at `['articleTopics', i]`, then `removeTopic` button (confirm `removeTopicConfirm`, then Task 1's `removeTopic`, back to overview). Below, heading `articlesOfTopic` with the topic name, explanation `articlesHelp`, the articles as `.site-item` `<details>` (picture + title in the summary). Inside each: `ObjectFields` at `['articleContent', language, 'articles', index]` with `category` and `topicId` hidden, a "Move to topic" `<select>` (`moveTo`, options = topics + `noTopic`) writing `topicId`, and a remove button (existing `remove`/`removeConfirm`). Then `+ newArticleIn` with the topic name: appends `{ id: crypto.randomUUID(), ...articleTemplate, topicId: selected }` to this language's list and opens it.
3. **Without a topic.** Same as 2 without the topic fields and remove-topic button; heading `noTopicArticles`, explanation `noTopicHelp`.

New copy keys (en / ar / de):
- `topicsHelp`: "Each topic is a big title on the articles page. Visitors open it to see its articles. Choose a topic to add or change its articles." / "كل موضوع هو عنوان كبير في صفحة المقالات، والزائر بيفتحه عشان يشوف المقالات اللي تحته. اختار موضوع عشان تضيف أو تعدّل مقالاته." / "Jedes Thema ist eine große Überschrift auf der Artikelseite. Besucher öffnen es, um seine Artikel zu sehen. Wählen Sie ein Thema, um Artikel hinzuzufügen oder zu ändern."
- `newTopic`: "New topic" / "موضوع جديد" / "Neues Thema"
- `articleCount`: "articles" / "مقالات" / "Artikel"
- `allTopics`: "All topics" / "كل المواضيع" / "Alle Themen"
- `topicDetailsHelp`: "The title, description and picture visitors see for this topic." / "العنوان والوصف والصورة اللي الزائر بيشوفهم للموضوع ده." / "Titel, Beschreibung und Bild, die Besucher für dieses Thema sehen."
- `articlesOfTopic`: "Articles in" / "المقالات اللي تحت" / "Artikel in"
- `articlesHelp`: "These appear under the topic when a visitor opens it. Each language has its own articles: switch the language above to write the English or German ones." / "دي اللي بتظهر تحت الموضوع لما الزائر يفتحه. كل لغة ليها مقالاتها، فغيّر اللغة من فوق عشان تكتب المقالات الإنجليزي أو الألماني." / "Diese erscheinen unter dem Thema, wenn ein Besucher es öffnet. Jede Sprache hat eigene Artikel: Wechseln Sie oben die Sprache für die englischen oder deutschen."
- `newArticleIn`: "New article in" / "مقال جديد في" / "Neuer Artikel in"
- `moveTo`: "Topic of this article" / "الموضوع اللي المقال ده تحته" / "Thema dieses Artikels"
- `removeTopic`: "Remove this topic" / "امسح الموضوع ده" / "Thema entfernen"
- `removeTopicConfirm`: "Remove this topic? Its articles are kept under Articles without a topic." / "تمسح الموضوع ده؟ المقالات اللي تحته مش هتتمسح، هتتنقل لـ مقالات من غير موضوع." / "Thema entfernen? Seine Artikel bleiben unter Artikel ohne Thema erhalten."
- `noTopicArticles`: "Articles without a topic" / "مقالات من غير موضوع" / "Artikel ohne Thema"
- `noTopicHelp`: "These articles are not under any topic yet. Choose a topic for each one so visitors can find it." / "المقالات دي مش تحت أي موضوع لسه. اختار لكل واحد موضوعه عشان الزائر يلاقيه." / "Diese Artikel gehören noch zu keinem Thema. Wählen Sie für jeden ein Thema, damit Besucher ihn finden."
- `untitled`: "Untitled" / "من غير عنوان" / "Ohne Titel"

- [ ] **Step 1: Write the failing tests** in `website-manager.test.tsx`, replacing "adds an article with every field and keeps unsaved work after leaving the page":

```ts
it('adds an article inside a topic and keeps unsaved work after leaving the page', async () => {
  const user = userEvent.setup(); const { client, unmount } = open()
  await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
  await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
  const before = academyDefaultContent.articleContent.ar.articles.length
  await user.click(screen.getByRole('button', { name: 'مقال جديد في من هو يسوع؟' }))
  unmount(); open(client)
  await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
  await user.click(screen.getByRole('button', { name: 'حفظ المسودة' }))
  await waitFor(() => expect(api.put).toHaveBeenCalled())
  const saved = api.put.mock.calls[0][1].content.articleContent.ar.articles
  expect(saved).toHaveLength(before + 1)
  expect(saved.at(-1)).toMatchObject({ topicId: 'who-is-jesus' })
  expect(Object.keys(saved.at(-1))).toEqual(expect.arrayContaining(['id', 'title', 'excerpt', 'content', 'image', 'topicId']))
})
it('shows only the articles of the opened topic, in the editing language', async () => {
  const user = userEvent.setup(); open()
  await user.click(await screen.findByRole('link', { name: /^المقالات/ }))
  await user.click(screen.getByRole('button', { name: /^من هو يسوع؟/ }))
  expect(screen.getByText('ألوهية المسيح')).toBeInTheDocument()
  expect(screen.queryByText('الخادم الأمين في زمن متغير')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('التصنيف')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'الإنجليزية' }))   // use the existing language button label
  expect(screen.getByRole('heading', { name: /من هو يسوع؟|Who is Jesus/ })).toBeInTheDocument()
})
```

Topic cards are `<button>`s (not links) whose accessible name starts with the topic title. Adjust the language button name to the one `t('en')` returns in Arabic.

- [ ] **Step 2: Run them to see them fail**

Run: `cd dashboard && npx vitest run src/features/academy/pages/website-manager.test.tsx`
Expected: the two new tests FAIL (no topic button); the others pass.

- [ ] **Step 3: Add the copy keys, the styles, and `ArticlesByTopic`; wire it into `PartEditor`.** `PartEditor` is remounted on every language change (it is keyed by `${part.id}-${language}` in `website-manager.tsx`), so local state would be lost: keep `selected` in the URL search param `topic` with `useSearchParams` (absent = overview, `none` = without a topic, else the topic id).

- [ ] **Step 4: Run the dashboard checks**

Run: `cd dashboard && npx vitest run src/features/academy && npx tsc --noEmit -p tsconfig.app.json && npm run lint`
Expected: all academy tests pass, no type errors, no lint errors.

- [ ] **Step 5: Update the Articles step of `scripts/test-website-editor.mjs`** (line 40) to: open the first topic card, click "New article in …", fill Title, upload the picture. Keep line 67's assertion (`en` count + 1) by switching the editing language to English before adding, as the script does today.

- [ ] **Step 6: Commit**

```bash
git add dashboard/src/features/academy scripts/test-website-editor.mjs dashboard/src/index.css
git commit -m "feat(dashboard): add and edit articles inside their topic"
```
