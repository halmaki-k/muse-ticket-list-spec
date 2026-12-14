# Changelog

All notable changes to this specification package will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- TIGET as a covered booking site (event page URL form
  `https://tiget.net/events/<id>`), with a note that a missing site in the
  scan list silently drops tickets — one real ticket was missed this way.
- PayLove as a covered booking site (ticket URL form
  `https://paylove.org/tickets/<id>`; the venue is absent from the
  purchase email and must be filled in from the event name). A second
  real ticket was missed the same way.
- Offline display (SPEC §10.3): the ticket list, timetables, travel
  plans, and favorites are cached on the device on every online open
  and shown immediately on the next open while fresh data loads in the
  background. With no signal, the last saved content is shown with a
  banner stating when it was saved; NOW highlighting and the current
  time keep following the device clock. Opening the page itself with
  no signal depends on the host app's cache, so users are advised to
  open it once before heading to the venue.

## [1.0.0] - 2026-12-09

### Added

- Initial release of the ticket list specification package.
- `SPEC.md`: full specification of the ticket list Space — Gmail-driven
  registration with no manual add UI, data model (tickets, venues,
  saved places, favorite idols, favorite changes, fetch requests),
  duplicate checking with whitespace-insensitive event names and
  order-number matching, the mobile-web Gmail URL form that actually
  opens the original confirmation email (with the link forms that do
  not work, verified on device), upcoming/finished tabs with
  10/30/50/100-or-year display ranges and no "show all", a fully fixed
  top bar, manual-only dark mode, travel time with door-to-door legs,
  timetable auto-import that reads the first two carousel images,
  booth chips, after-show merchandise handling, a live-day timetable
  modal, the NOW-row graphic-equalizer background with no NEXT outline,
  and favorite-idol sync to the assistant and Feed.
- `reference/`: reference components written against the specification
  (`NowEqualizerBackground`, `TimetableList`), an actions type stub,
  and `actions-contract.md` defining the server action contracts.
- `acceptance-tests/ACCEPTANCE_TESTS.md`: sixteen acceptance test cases
  covering duplicate checking, the original-email link form, tab and
  year display ranges, the fixed top bar, manual-only dark mode,
  carousel-image timetable import, after-show merchandise, booths,
  the NOW equalizer density, favorite name normalization, and travel
  time display.
- Bilingual README (`README.md` in English, `README.ja.md` in Japanese),
  including install notes: Gmail connection required, non-real-time
  imports, missing amounts, per-user Gmail `<mp-id>` setup, and
  Japan route-search constraints.
- MIT License.
