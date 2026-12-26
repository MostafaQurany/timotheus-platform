# Articles by topic in the dashboard

## Why

The website already shows articles grouped under topics (e.g. "من هو يسوع؟" with "ألوهية المسيح", "تجسد المسيح" under it). The dashboard does not: articles are one long list per language with a topic drop-down, topics are a separate list further down, and a free "Category" field repeats the same idea. People editing the site have little technical background and get lost. Goal: anyone can add an article in the right place without help.

## Goals

- Two levels only: topic → articles.
- The articles page of the dashboard opens on the topics, shown as cards (picture, title, number of articles) with "+ New topic".
- Opening a topic shows its own details (title, description, picture) and, below, only its articles, with "+ New article in (topic)". A new article lands in that topic; there is no topic drop-down and no "Category" field.
- A plain one-line explanation above each step.
- Articles without a topic (today all English and German ones) appear under "Articles without a topic" so they are not lost, and each can be moved into a topic.
- An article can be moved to another topic.

## Non-goals

- No third level (sub-topics).
- No change to how the website's articles page looks.
- No change to how content is stored: topics stay shared across languages with translations; articles stay a separate list per language, linked by `topicId`.

## Anti-goals

- Losing or hiding existing articles.
- Breaking the label shown on article cards on the website, which today reads the article's `category`.

## Approaches

- **Topic-first dashboard screen over the current data (picked).** Only the dashboard changes, plus a small website fallback so an article with a topic shows the topic's title as its label. Matches what the website already displays.
- Three levels (topic → sub-topic → articles). Rejected by the user; needs a new website layout.
- Keep the flat list and only add explanations. Does not fix the confusion.

## Decided

- Two levels, design as described above (approved 2026-12-26).

## Left to the builder (Claude's calls)

- Removing a topic that still has articles asks for confirmation and moves its articles to "Articles without a topic" rather than deleting them.
- The article's `category` is no longer edited in the dashboard; the website shows the topic's title in the visitor's language when the article has a topic, and the old `category` otherwise.
- Explanations are written in all three dashboard languages.
