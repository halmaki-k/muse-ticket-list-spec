# muse-ticket-list-spec

A specification package for building a **personal ticket list** as a Muse
Space (a full-stack web app): your assistant reads ticket application /
purchase confirmation emails from Gmail and registers them automatically, so
your upcoming and past live-event tickets live in one place — with
timetables, travel time, venue info, and a link back to the original email.

> 日本語版はこちら: [README.ja.md](README.ja.md)

## What this is

This repository is **not** a runnable clone of an app. It is a distribution
package containing:

- A detailed **specification** ([SPEC.md](SPEC.md)) of the ticket list's data
  model, screens, import pipeline, and behaviors.
- **Reference components** ([reference/](reference/)) written against that
  specification. They are reading material for an implementer (human or AI),
  not a drop-in application.
- **Acceptance tests** ([acceptance-tests/ACCEPTANCE_TESTS.md](acceptance-tests/ACCEPTANCE_TESTS.md))
  that pin down the behaviors most likely to drift during re-implementation,
  so the implementer can converge on the intended result.

The intended workflow: hand this repository to your own Muse, and let it
build an equivalent ticket list Space in your environment.

## What the ticket list does

- **Gmail-driven registration.** There is deliberately **no manual add UI**.
  The assistant reads application-complete emails (TicketDive, LivePocket,
  TIGET, PayLove, e-plus, Pia, Lawson Ticket, CoRich, etc.) and imports them via server
  actions, typically from a scheduled morning job. Tickets accumulate and
  are never auto-deleted; finished events stay as history.
- **Duplicate protection.** Imports are deduplicated by booking site +
  event name (compared with all whitespace removed) + start time, or by a
  matching order number. Empty order numbers never count as a match.
- **Upcoming / finished tabs.** The finished tab shows the latest
  10 / 30 / 50 / 100 tickets, or one selected year — there is no "show all"
  option, by design. The choice is remembered.
- **Ticket-style cards.** Perforation and stub styling, event name largest,
  venue name second, a fully fixed top bar (only the card list scrolls),
  and a subtle "center card floats" scroll effect. Dark mode is manual
  only; the app always starts in light mode.
- **Detail modal.** Drink fee (shown as "unconfirmed" rather than guessed),
  seat / amount / order number, a link to the ticket page, a link back to
  the original confirmation email, travel time, and the timetable.
- **Original-email link that actually opens.** On mobile, Gmail's web UI
  only opens a specific message via the mobile-web URL form
  `https://mail.google.com/mail/mu/mp/<mp-id>/#cv/all/<message-id>`.
  The desktop-style `#all/<id>` link and order-number search links do not
  open the target message in the mobile web UI (verified on device).
  `<mp-id>` differs per user; see the install notes below.
- **Travel time.** Collapsed by default behind a large banner. Pick a
  target time (default: 10 minutes before showtime, or any set time from
  the timetable) and get a door-to-door route: walking legs plus train
  legs with departure/arrival stations and times, transfers, and
  through-service notes.
- **Timetables (タイテ).** Auto-import reads the event page body **and the
  first two carousel images** (timetables are often embedded in flyer
  images; the third image onward is not read). Manual timetables take
  priority. Stage and merchandise views flip horizontally; booth
  assignments are chips, not fake performers; "after the show" merchandise
  rows are kept even without times.
- **Live-day view.** A dedicated timetable modal with a large current
  clock, NOW/NEXT line, auto-scroll to the current position, and 30-second
  refresh. The NOW row carries an animated graphic-equalizer background
  (42 bars, blue → purple → pink, ~132 BPM, faint by design). There is no
  NEXT outline — if you can see NOW, you can see what is next.
- **Favorite idols.** A single ♡ level, toggled from timetable rows on
  either the stage or merchandise side. Symbol/whitespace variations of a
  name are treated as the same idol. Each change is synced to the
  assistant and the Feed as an interest signal (the idol name itself).

## Install notes (read before building)

- **Gmail connection required.** Registration depends on reading
  application-complete emails. Without a connected mailbox there is
  nothing to import.
- **Imports are not real-time.** They run on whatever schedule you set up
  (e.g. a daily morning job scanning the last two days of mail). A ticket
  bought during the day appears after the next run.
- **Amounts may be missing.** Some booking sites (e.g. TicketDive) do not
  include the price in the confirmation email, so the amount field is
  often blank. That is expected, not a bug.
- **Timetables may be unavailable.** They are often announced just before
  the event, or embedded in images. Auto-import records "not found"
  instead of guessing.
- **Drink fees are never guessed.** Unknown venue drink fees display as
  "unconfirmed" until someone registers the real value.
- **Set your Gmail `<mp-id>`.** Open Gmail in your phone browser, open any
  message, and copy the number from the URL
  (`/mail/mu/mp/<mp-id>/#cv/...`). Configure it as `GMAIL_MP_ID` so
  original-email links open the right message.
- **Route search needs a Japan-capable source.** Google Routes TRANSIT
  does not cover Japan. The reference setup uses the official Jorudan
  route search (via a scraping/extraction layer) for trains and a maps
  API only for walking legs. Prepare an equivalent source for your region.
- **No personal data ships in this package.** No real group names, venue
  names, station names, order numbers, message IDs, or addresses — in
  examples either. Personal seeds (initial favorite idols, home/office
  saved places) are separated out and must be created per user; a fresh
  install starts with empty favorites.
- **Assistant name is a placeholder.** UI text that mentions the assistant
  goes through a single `ASSISTANT_NAME` constant.

## How to use this package

1. Clone or download this repository.
2. In your Muse chat, share the repository (or its files) and ask Muse to
   build a ticket list Space following `SPEC.md`.
3. Point Muse at `reference/` for component-level guidance and at
   `reference/actions-contract.md` for the server action contracts.
4. Set up the import job (Gmail scan → `importtickets`) and the
   `GMAIL_MP_ID` / `ASSISTANT_NAME` constants.
5. After the build, walk through `acceptance-tests/ACCEPTANCE_TESTS.md` and
   verify each case. If a case fails, show Muse the case and ask for a fix.

## Repository layout

| Path | Contents |
| --- | --- |
| `README.md` | This file (English). |
| `README.ja.md` | Japanese version of this README. |
| `SPEC.md` | The full specification (Japanese). |
| `reference/README.md` | How to read the reference components. |
| `reference/NowEqualizerBackground.tsx` | Reference implementation of the NOW-row equalizer background. |
| `reference/TimetableList.tsx` | Reference implementation of the shared timetable list (stage/merchandise flip, booth chips, favorite hearts). |
| `reference/actions.ts` | Action and type stubs the components depend on. |
| `reference/actions-contract.md` | Server action contracts (inputs, outputs, behavior). |
| `acceptance-tests/ACCEPTANCE_TESTS.md` | Acceptance test cases. |
| `CHANGELOG.md` | Release history (Keep a Changelog format). |
| `LICENSE` | MIT License. |

## Non-goals

- No manual add UI (registration is assistant-driven only).
- No "show all" finished-ticket view.
- No booking-site filter.
- No ticket purchasing.
- No real-time notifications (the Feed sync is an interest signal, not an
  alert channel).

## License

MIT License. See [LICENSE](LICENSE).
