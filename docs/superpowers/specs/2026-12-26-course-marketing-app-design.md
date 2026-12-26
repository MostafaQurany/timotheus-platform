# Course marketing screens in the mobile app

## Why

"Built on the Rock" and "Language School" in the app should sell the Academy's courses: a promo for each course, its details, and how to register. Lessons, meeting links and student permissions are out of scope until the team decides on a VPS.

## Goals

- **Program screen** (one per program): large picture, title and introduction from the dashboard (program title/description already editable there), then course cards with picture, instructor, duration and an "Registration open" badge when the course has a way to register. The hard-coded tabs (videos, books, articles, sample Greek/Hebrew items) are removed.
- **Course screen**: promo first (uploaded MP4 plays in the screen; a YouTube or other link opens outside the app; no promo shows the cover picture), then title and instructor, small cards for duration, schedule and format (online / in person — free text), "What you will learn" as points, "How to register" as numbered steps, and a fixed "Register for the course" button.
- **Register button**: opens the course's registration link from the dashboard. Without a link it opens WhatsApp with the Academy's WhatsApp number (the one in the website's contact settings) and a prepared message naming the course. Without either, the button is hidden.
- **Dashboard course editor**: fields for promo (upload or link), registration link, and per language: duration, schedule, format, points to learn, registration steps.
- Everything in English, Arabic and German, like the rest of the course text.
- The course screen no longer asks for lessons, so nobody sees an error there.

## Non-goals

- Lessons, meeting links, student accounts, admission, permissions.
- Uploading large videos (ordinary server, not a VPS). Promo videos are short; the existing upload limit of 100 MB applies.

## Anti-goals

- Showing sample or fake content to visitors.
- Exposing anything paid: these screens hold marketing content only.

## Approaches

- **Registration link per course, WhatsApp when there is none (picked by the user).**
- WhatsApp only: simpler but all registration becomes manual.
- In-app request to the dashboard: belongs to the deferred permissions work.

## Decided

- The design above, approved 2026-12-26.

## Left to the builder (Claude's calls)

- Promo URL and registration URL are plain columns on the course; the translated fields live in the course's existing per-language translations.
- The WhatsApp number comes from the published website content (`contactInfo.whatsappNumber`) and is returned with the course, so the app needs no second request.
- A public `GET programs/:slug` returns the program's title and description; the hero picture stays the app's existing program picture.
- YouTube promos open in the YouTube app or browser (no new package); uploaded MP4s play with the existing `video_player`.
