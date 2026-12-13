# IG Friends Tracker

**Remember the conversation even when you forget the Instagram handle.** Paste a profile, save a private note and find it later in your own Google Sheet.

[**Try the demo without signing in**](https://ig-friends-tracker.vercel.app/demo/github) · [Open the app](https://ig-friends-tracker.vercel.app/) · [Set up phone sharing](https://ig-friends-tracker.vercel.app/share-instagram-profile) · [Privacy](https://ig-friends-tracker.vercel.app/privacy)

Who lent you a lens at the last photo walk? Search **35mm** in the demo. Edit the note, then search for your own word. The three contacts are fictional, and your changes disappear when you leave.

| Language | Demo | Share from your phone |
|---|---|---|
| [English](https://ig-friends-tracker.vercel.app/?lang=en) | [Try 35mm](https://ig-friends-tracker.vercel.app/demo/github?lang=en) | [iPhone and Android](https://ig-friends-tracker.vercel.app/share-instagram-profile?lang=en) |
| [繁體中文](USAGE_zh.md) | [免登入試用](https://ig-friends-tracker.vercel.app/demo/github?lang=zh-TW) | [分享設定教學](https://ig-friends-tracker.vercel.app/share-instagram-profile?lang=zh-TW) |
| [简体中文](https://ig-friends-tracker.vercel.app/?lang=zh-CN) | [免登录体验](https://ig-friends-tracker.vercel.app/demo/github?lang=zh-CN) | [分享设置教程](https://ig-friends-tracker.vercel.app/share-instagram-profile?lang=zh-CN) |
| [日本語](https://ig-friends-tracker.vercel.app/?lang=ja) | [ログインせずに試す](https://ig-friends-tracker.vercel.app/demo/github?lang=ja) | [共有の設定](https://ig-friends-tracker.vercel.app/share-instagram-profile?lang=ja) |

To save your own notes, sign in with Google. You can use the hosted app for free without a developer account or an Instagram password. Optional profile lookups use your own Apify credits.

[Share feedback on the demo](https://github.com/rickuuyu-create/ig-friends-tracker/issues/new?template=first_use.md) using fictional examples only. GitHub issues are public.

## Screenshots

| Dashboard | Friend details |
|---|---|
| ![Dashboard with search, sorting and tag filters](docs/screenshot-dashboard.png) | ![Friend details with context and identity data](docs/screenshot-details.png) |

## Features

- Private Google Sheets storage in each user's own Google Drive
- Google sign-in through Firebase Authentication
- English, Traditional Chinese, Simplified Chinese and Japanese with a persistent language switcher
- First-use interactive tour with spotlight guidance across the main workflow
- Search names, handles, occasions, locations, notes, tags and previous usernames
- Multi-tag filtering with three quick tags and a searchable **More** menu
- Reusable multi-select tag picker when adding or editing a friend
- Sort by recently met, follow-up date or name
- Follow-up reminders and overdue badges
- Optional birthday on every record
- Speaker button next to each name that reads it aloud, so an unfamiliar name never needs a translator
- Browser-side avatar resizing; uploaded photos are stored in the user's Sheet
- Built-in public-profile photo download guide with manual upload
- Permanent Instagram numeric ID and searchable username history
- Duplicate detection by permanent ID, with username fallback
- Optional bring-your-own Apify token for ID lookup and username verification
- Installable PWA with an offline app shell

## Privacy model

There is no application backend. The app requests Google's narrow `drive.file` scope, which limits it to files the app created for the signed-in user. The app has no shared contact list. If you share your Sheet, people with access can read its contents.

Optional Apify tokens are stored in the user's browser and sent directly to Apify. They never pass through an app-owned server.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Firebase Authentication, Google Sheets API, Google Drive API and a service worker-based PWA.

## Project structure

```text
public/                 PWA manifest, service worker and icons
src/
  components/           Shared controls, tag pickers and dialogs
  i18n/                 Four localized dictionaries
  lib/                  Google APIs, Firebase, tags, images and identity helpers
  onboarding/           First-use guided tour
  pages/                Dashboard, forms, details, settings and privacy policy
  App.tsx                Authentication gate and signed-in routes
  main.tsx               Public pages and lazy account loading
.env.example            Firebase client configuration template
vercel.json             SPA rewrite rules for Vercel
```

## Run your own copy

### Prerequisites

- Node.js 22.13+ or 24 for development and tests
- A Google account
- A Firebase project

### 1. Clone and install

```bash
git clone https://github.com/rickuuyu-create/ig-friends-tracker.git
cd ig-friends-tracker
npm install
```

### 2. Configure Firebase and Google APIs

1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Register a Web app and copy its `firebaseConfig` values.
3. Under **Authentication > Sign-in method**, enable Google.
4. In Google Cloud Console, enable the [Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com) and [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com).
5. Add `localhost` to Firebase **Authentication > Settings > Authorized domains** if it is not already present.

### 3. Add environment variables

Copy `.env.example` to `.env.local` and fill in all six `VITE_FIREBASE_*` values.

```bash
cp .env.example .env.local
```

Firebase Web configuration values are public client identifiers, not server secrets. Do not put private API tokens in `VITE_*` variables.

### 4. Start the app

```bash
npm run dev
```

Open <http://localhost:3000>. The app creates a Sheet named **IG Friends Database** in the signed-in user's Drive.

## Deploy to Vercel

1. Import this repository into [Vercel](https://vercel.com/).
2. Add the six `VITE_FIREBASE_*` variables in **Project Settings > Environment Variables**.
3. Deploy, then add the Vercel hostname to Firebase **Authorized domains**.
4. In [Google Auth Platform](https://console.cloud.google.com/auth), configure branding and use `/privacy` as the privacy policy URL.
5. Set the OAuth audience to **In production** when the app is ready for public users.

`vercel.json` handles direct navigation to routes such as `/add`, `/settings` and `/privacy`.

## Usage

1. Sign in with Google.
2. Follow or skip the first-use guided tour.
3. Add a friend with their handle, meeting context, notes, optional birthday and optional reminder.
4. Upload a photo, or open the IGPorter link in the built-in guide to download a public profile picture first.
5. Reuse existing tags or create new ones.
6. Save the permanent Instagram ID when available.
7. On the dashboard, combine multiple tags to narrow the list.

## Share or paste a profile

Paste an Instagram profile link on the welcome screen or dashboard. A signed-out visitor can draft a note in memory before Google sign-in. Refreshing clears that note. Matching usernames open Edit, and new usernames open an unsaved form. Review the account before saving.

On supported Android browsers, install the web app, open it once and choose **IG Friends** from the system share menu. The production service worker receives the POST locally. The development server does not register it. On iPhone, use Paste or set up an Apple Shortcut as described in the in-app sharing guide. External links use the fragment after '/share#' with a URL-encoded profile link and require a manual lookup.

The production build pre-renders four localized home pages, sharing guides and demos, plus the privacy page. The sitemap lists only the home pages, guides and privacy page. Campaign demo paths are excluded from indexing. Vercel routes the language query to the matching HTML. Other hosts should mirror the rules in vercel.json. Vercel Web Analytics counts page views with query strings and friend record IDs removed.

## Optional Apify integration

Users who want automatic profile lookups can add their own token under **Settings**. Use the checkbox and save to opt into automatic lookup on share or paste. This sends the username to Apify and may consume paid credits. Cancelling in the app stops waiting and may not cancel the remote run. The profile link itself only provides the username.

Instagram scraping can fail temporarily when Instagram changes its protections. A matching lookup fills blank ID, name and avatar fields. When the host permits it, the browser compresses the image locally. Otherwise the app keeps the remote link, which can expire. The photo guide copies the entered username and opens a third-party downloader in a new tab. IG Friends Tracker never asks for an Instagram password. The external service supports public profiles only and may change or stop working.

## Commands

```bash
npm run dev       # local development server
npm test          # import, storage and locale checks on Node 22.13+ or 24
npm run lint      # TypeScript check
npm run build     # production build
npm run preview   # preview the production build
node scripts/check-release.mjs        # check generated pages and routes
node scripts/check-release.mjs --live # verify the public deployment
```

## Contributing

Bug reports and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a change.

## License

[MIT](LICENSE)
