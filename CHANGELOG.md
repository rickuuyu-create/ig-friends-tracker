# Changelog

All notable changes to this project are documented in this file.

## [1.4.0] - 2026-12-13

### Added

- Try three fictional contacts without signing in. Search for a clue, edit a note and reset the sample list.
- Paste a profile on the welcome screen or dashboard. On supported Android installations, send it from the system share menu. The new guide also covers iPhone Shortcuts.
- Write a guest note before sign-in. Open a matching username in Edit or review a new contact before saving.
- Opt in to Apify lookups for missing numeric IDs, names and photos on paste or supported native shares. Existing fields are preserved.
- Simplified Chinese and Japanese alongside English and Traditional Chinese, with localized HTML for the home page and sharing guide.

### Changed

- Search by current or previous @handle, full-width text or a note. A matching excerpt appears only while searching.
- Keep record IDs and URL parameters out of page-view analytics. Sample contacts stay in memory and never connect to Drive.
- Precache the versioned offline shell and verify production routing, localized metadata and the share manifest.

## [1.3.0] - 2026-09-07

### Added

- Optional birthday on every friend, stored in a new `Birthday` column and shown on the friend's page
- Speaker button beside each name on the dashboard and the friend's page that reads the name aloud using the browser's own speech synthesis, so an unfamiliar name no longer has to be pasted into a translator
- Guided tour steps for both, and support for steps that are skipped when they have nothing to point at yet

### Changed

- Sheets created by an earlier version are relabelled on sign-in so the new column has a header; existing rows and data are untouched
- The guided tour is offered again so existing users see the two new steps

### Fixed

- The guided tour restarted from step one whenever it moved from the dashboard to the add-friend form, so its last steps were unreachable


## [1.2.0] - 2026-08-02

### Added

- Bilingual landing content below the sign-in card explaining the problem, features, privacy model, steps and FAQ
- Search engine essentials: robots.txt, sitemap.xml, canonical URL, Open Graph and Twitter card tags, and SoftwareApplication structured data
- Social sharing preview image

### Changed

- Page title and meta description now describe notes and nicknames for Instagram friends

## [1.1.2] - 2026-07-22

### Fixed

- The IGPorter link is now always visible, even before a username is entered
- Simplified the avatar instructions in English and Traditional Chinese

## [1.1.1] - 2026-07-22

### Changed

- Replaced the ask-a-friend avatar instructions with a public-profile downloader workflow
- Added one-click username copying, a direct downloader link and third-party safety warnings

## [1.1.0] - 2026-07-22

### Added

- English and Traditional Chinese interface with persistent language selection
- First-use, cross-page interactive tour with spotlight highlighting and replay from Settings
- Dashboard multi-tag filtering with three quick tags and a searchable More menu
- Reusable multi-select tag picker for adding and editing friends
- In-app guide for obtaining and uploading a permitted profile photo

### Changed

- Dashboard search now includes notes and locations
- Tag parsing is case-insensitive, removes duplicates and remains compatible with existing comma-separated Sheet data
- Reworked public documentation and removed legacy encoding artifacts
- Split production bundles into React, Firebase and icon chunks

## [1.0.0] - 2026-07-13

### Added

- Google sign-in with data stored in a Google Sheet created in the user's own Drive
- Friend records with meeting context, tags, notes and follow-up reminders
- Browser-side avatar resizing and Sheet storage
- Permanent Instagram User ID field and free manual lookup link
- Automatic username history and duplicate detection
- Dashboard search, tag filtering, sorting and follow-up badges
- Installable PWA with an offline shell
- Optional bring-your-own Apify token integration
- Public privacy policy and Vercel deployment support
