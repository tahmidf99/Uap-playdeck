# UAP PlayDeck

Slot-booking web app for sports and game facilities at the University of Asia Pacific (UAP). Students sign in with an 8-digit registration number and reserve one-hour slots; an admin can review and cancel any booking.

> **Status:** front-end prototype. All data is stored in the browser (`localStorage`). See [Limitations](#limitations) before deploying.

## Features

- **Two zones**
  - *Front yard*: one shared multi-sport court (Futsal, Basketball, Badminton). Booking one sport blocks the others.
  - *Indoor games room*: Table Tennis, Carrom, Chess, Ludo, PS5.
- **Scheduling**: 09:00–17:00, one-hour slots, Sunday to Thursday only. Past and booked slots are disabled.
- **Booking rules**: max 2 consecutive hours per student per day; double-booking prevented.
- **Student accounts**: sign-up with name, 8-digit registration number, department, mobile and password. Booking history (upcoming and previous) and self-service cancellation.
- **Admin panel**: all bookings with full details, search and filters (text, date, status), cancel any booking, student list, CSV export.
- **UI**: responsive, light/dark theme via `prefers-color-scheme`, palette taken from the UAP logo.

## Tech stack

| Layer | Choice |
|---|---|
| Markup / styling | HTML5, CSS3 (custom properties, no framework) |
| Logic | Vanilla JavaScript (ES2018+), no build step |
| Storage | `localStorage` |
| Hashing | Web Crypto `SHA-256` (with a non-secure fallback) |
| Fonts | Google Fonts: Bricolage Grotesque, Instrument Sans |

## Getting started

Requirements: any modern browser and VS Code with the **Live Server** extension (or any static file server).

```bash
# VS Code: open the folder, then right-click index.html > "Open with Live Server"

# or from a terminal
python3 -m http.server 8000   # then visit http://localhost:8000
```

`crypto.subtle` requires a secure context, so use `localhost` or HTTPS rather than opening the file via `file://`.

## Project structure

```
uap-playdeck/
├── index.html          Page structure and static copy
├── css/
│   └── style.css       Design tokens (:root), layout, components, dark theme
├── js/
│   └── app.js          State, rendering, accounts, booking logic, admin panel
└── assets/img/         Photos and logo (referenced by the IMG map in app.js)
```

## Configuration

Settings live at the top of `js/app.js`.

| Constant | Purpose | Default |
|---|---|---|
| `CLOSED_DAYS` | Closed weekdays (0 = Sun … 6 = Sat) | `[5, 6]` |
| `HOURS` | Slot start hours | `9`–`16` |
| `MAX_PER_DAY` | Hours a student may book per day | `2` |
| `REG_RE` | Registration number pattern | `/^\d{8}$/` |
| `ADMIN` | Admin username and password | `admin` / `uap-admin` |
| `DEPTS` | Department list in the sign-up form | see file |
| `RES` | Facilities (id, zone, name, image, sports) | see file |
| `IMG` | Image paths | `assets/img/*` |

**Change the default admin password before sharing the app.**

### Add or edit a facility

Edit the `RES` array:

```js
{ id:'ludo', zone:'indoor', name:'Ludo', note:'Up to 4 players.', img:'ludo' }
```

Place the photo in `assets/img/` and register it in `IMG` (e.g. `ludo:'assets/img/ludo.jpg'`).

### Theme

Colours are CSS variables in `:root` of `css/style.css`; the dark palette is defined under `prefers-color-scheme: dark` and `[data-theme="dark"]`.

## Data model

Stored under these `localStorage` keys:

| Key | Content |
|---|---|
| `uap-users` | `[{ reg, name, dept, phone, pw, joined }]` (`pw` is a SHA-256 hash) |
| `uap-bookings` | One row per booked hour (see below) |
| `uap-session` | Registration number of the signed-in user, or `@admin` |

```js
// booking row
{ code, res, sport, date, h, sid, name, phone, dept,
  createdAt, status,            // 'active' | 'cancelled'
  cancelledBy, cancelledAt }    // set on cancellation ('student' | 'admin')
```

Cancelled rows are kept for history and ignored by availability checks. To reset test data, delete the three keys in DevTools → Application → Local Storage.

## Limitations

- **No real security.** The admin credentials are in client-side source, and any user can edit `localStorage`. Do not treat this as access control.
- **No shared state.** Bookings and accounts exist only in the browser that created them.
- **No identity verification.** Registration numbers are validated for format only.
- **Seeded demo slots.** `seeded()` marks some slots as booked for demonstration; remove it for production.

## Roadmap to production

1. Add a backend (Firebase, Supabase, or a Node/Django API) for auth, bookings and roles.
2. Verify registration numbers against the university student record (replace `verifyReg()` and the sign-up check).
3. Enforce rules server-side: slot uniqueness, daily limit, opening hours, admin-only actions.
4. Replace the client-side admin login with role-based authorization.
5. Add email/SMS confirmation and booking reminders.
6. Add tests and a deployment pipeline.

## License

Add a license of your choice (e.g. MIT) before publishing.
