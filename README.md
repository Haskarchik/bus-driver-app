# 49x Driver — Bus Operator Mobile App

A mobile-first driver schedule and live trip-reporting prototype built with **React Native (Expo)** and **TypeScript**. Runs on iOS, Android, and desktop/mobile web browsers.

Built for bus drivers operating employee shuttles and tour group charters: glanceable day-grouped schedules, overnight (`+1d`) shift support, one-tap (or slide-to-confirm) real-time status updates, explicit dispatcher change review & acknowledgement, and full offline persistence across restarts.

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Optional: iOS Simulator (Xcode), Android Emulator, or **Expo Go** on a physical device

### Install & Run

```bash
npm install

# Run in browser (recommended for fast preview — renders in a centered mobile frame)
npm run web

# Or start Expo dev server (iOS / Android / Expo Go)
npm start
```

### Verify Types & Tests

```bash
npm run typecheck
npm test
```

### Demo Login Credentials
Click **Fill Demo Credentials** on the Login screen, or sign in manually using either email or phone:
- **Email:** `driver@49x.bus`
- **Phone:** `+49 170 123 4567`
- **Password:** `123456`

---

## Features & Flows

1. **Login (`src/app/login.tsx`)**
   - Unified Phone or Email input with format classification + password show/hide toggle.
   - Persisted session across app restarts; logout guard if a trip is currently active.
   - Built-in language switcher (**English** default / **Ukrainian**).
2. **My Assignments (`src/app/(app)/assignments.tsx`)**
   - Upcoming & Completed tabs, grouped by operator-local start day (`Today`, `Tomorrow`, date) and sorted chronologically by start time.
   - **Pinned Active Trip Banner** (`LIVE`) keeps the active trip one tap away—even if an overnight shift started yesterday and crossed midnight.
   - **Dispatcher Update Alert Banner** surfaces unacknowledged schedule changes immediately.
   - Clean empty states for no upcoming / no completed assignments.
3. **Assignment Details & Real-Time Status (`src/app/(app)/assignment/[id].tsx`)**
   - Full trip overview: client, start/end times & locations, duration, `+1d` overnight indicator, EU-style license plate badge, passenger capacity bar (with over-capacity warning), dispatcher notes, and vertical stop-by-stop route timeline.
   - **5-step Status State Machine:** `Not Started → En Route → Arrived at Pickup → In Progress → Completed`, recording wall-clock timestamps at every transition.
   - **Driver Safeguards:**
     - Blocks advancing a trip until pending dispatcher changes are explicitly acknowledged.
     - Prevents starting a second active trip while another is already active (with quick jump to the active trip).
     - Explicit confirmation alerts on **Start** (`Not Started → En Route`) and **Complete** (`In Progress → Completed`) transitions.
     - **Slide to Confirm** required during active trips (`En Route`, `Arrived at Pickup`, `In Progress`) to prevent accidental taps on the road, plus a 5-second **Undo Toast** and guarded **Step Back** dialog.
   - **Real Interactive Dark-Styled Maps (Preview & Active Cockpit):**
     - Powered by **Leaflet** + **Esri World Dark Gray Canvas** tiles (`Base` + `Reference` labels) with custom CSS dark-cockpit filter tuning (`#15181D` canvas + glowing `#B5F232` neon-lime route + `#3BB8F5` cyan intermediate pins & live bus marker) — requires **zero API keys** and has **zero watermarks** on Web, iOS, and Android.
     - Automatically snaps routes to real driving streets via public **OSRM** when online and falls back cleanly to local road-bend polylines + dark grid canvas when offline.
     - Before departure, **Route Map Preview** plots every stop (`A → 2 → 3 → B`) with scheduled time callouts, recenter, expand/collapse, and multi-stop directions handoff (**Google Maps** with waypoints, **Apple Maps**, **Waze**).
     - During an active trip, the hero map leads the viewport with live bus placement, turn-by-turn HUD, recenter, expand/collapse, and 1-tap navigator launchers.
4. **Local Push Notifications & Dispatcher Simulator (`DEV` button in header)**
   - Serverless local push notifications powered by `expo-notifications` (native iOS/Android), Browser Notifications API (web), and a floating interactive push banner that works identically across every environment.
   - Tapping any notification deep-links directly to `/assignment/[id]` for that updated, newly added, or cancelled trip.
   - Includes a **Delay Push by 3s** toggle in the `DEV` simulator to test notifications arriving while on another screen or in the background, plus a **Push Notifications** toggle in Profile → Preferences.
   - Scenarios available in 1 tap:
     - **Shift Time & Platform** (moves next trip 15 min earlier & changes pickup platform, generating a before/after diff)
     - **Swap Bus & Capacity** (replaces coach with smaller seat capacity, triggering the over-capacity indicator)
     - **Add Urgent Shuttle** (injects a new assignment requiring confirmation)
     - **Cancel Upcoming Trip** (marks an assignment cancelled while keeping it visible until acknowledged)
     - **Empty Schedule Mode** (verifies empty-state UI)
     - **Reset All Demo Data** (restores the initial seed JSON and clears persisted state)

---

## Architecture

```text
src/
├── domain/          # Pure, UI-free TypeScript business logic + Jest unit tests
│   ├── types.ts             # Strictly typed models
│   ├── time.ts              # Timezone-safe ISO-8601 wall-clock parsing & midnight math
│   ├── statusMachine.ts     # Status FSM transitions, guards, rollback, timestamps
│   ├── schedule.ts          # Day grouping, sorting, overnight detection, route progress
│   ├── changes.ts           # Baseline snapshots & before/after diff generation
│   └── dispatcherScenarios.ts # Pure dispatcher simulation scenarios
├── data/            # Local JSON seed (re-based dynamically around "today")
├── store/           # Zustand stores with AsyncStorage persistence + hydration hook
├── i18n/            # Multi-language dictionaries (en default, uk) with strict TS keys
├── theme/           # Design tokens, condensed typography scale, responsive helpers
├── components/ui/   # Reusable design-system primitives (Button, Card, BottomSheet, SlideToConfirm…)
├── features/        # Feature-scoped view components & hooks
└── app/             # Thin Expo Router screens (auth guard, layout, composition only)
```

---

## Data Schema & Extensions

The app starts from the base JSON shape in the brief (`driver` + `assignments` with `id`, `type`, `client`, `bus`, `start`, `end`, `passengers`, `route`, `status`, `updatedAt`) using consistent English keys in [`src/data/seed.json`](src/data/seed.json).

### Extensions added (and why)

| Model | Field | Purpose |
|---|---|---|
| `Driver` | `phone`, `email`, `depot` | Enables email/phone mock login and displays driver identity in Profile. |
| `Bus` | `model` | Helps drivers visually verify the assigned coach in the depot yard. |
| `RouteStop` | `coords` (`{ lat, lng }`) | Optional geographic coordinates enabling real interactive dark-styled maps and street-snapped routes while remaining backwards-compatible with coordinate-free JSON. |
| `Assignment` | `status: 'cancelled'` | Supports the dispatcher cancellation flow without deleting history. |
| `Assignment` | `notes` | Operational instructions from dispatch (e.g., gate badge rules, night entrance). |
| `Assignment` | `statusLog[]` | Stores exact ISO timestamps of every status transition for the progress stepper and completion summary. |
| `Assignment` | `pendingChange` & `changeHistory[]` | Stores dispatcher change reason, baseline snapshot (so stacked edits diff against the last confirmed state), field diffs, and `acknowledgedAt` timestamp persisted across restarts. |
| `Assignment` | `issues[]` | Stores driver-reported delays/incidents locally per assignment. |

> **Dynamic date rebasing:** [`src/data/loadSeed.ts`](src/data/loadSeed.ts) preserves the brief's `asg-1042` sample structure while shifting seed dates relative to the current operator date so the schedule always renders meaningful **Today**, **Tomorrow**, and **Overnight (+1d)** sections whenever opened.

---

## Key Decisions & Tradeoffs

1. **Operator Wall-Clock Time Parsing (`src/domain/time.ts`)**
   - *Decision:* Parse wall-clock `YYYY-MM-DD` and `HH:mm` directly from the ISO-8601 offset string instead of converting via `new Date().getHours()`.
   - *Why:* Prevents subtle bugs where a driver or reviewer in a different timezone sees `05:20+01:00` shifted onto the wrong hour or calendar day, especially around midnight (`23:20 → 01:05`).
   - *Tradeoff:* Assumes incoming timestamps always carry an explicit UTC offset (as in the brief's JSON).
2. **Dual Dark / Light Cockpit Themes**
   - *Decision:* Default high-contrast **Dark** theme (`#0D0F13` + `#B5F232` lime + `#3BB8F5` cyan) for dawn/night shifts (`05:20`, `23:20`), plus a full **Light** daylight theme (`#F2F4F8` + high-contrast ink & Esri Light Gray map tiles) selectable from Login and Profile.
   - *Why:* Bus drivers operate across pre-dawn shifts and bright midday sun; matching the map tiles automatically keeps readability high in both environments.
3. **Zero-Key Styled Real Maps + Native Navigator Handoff**
   - *Decision:* Render real interactive maps using **Leaflet + Esri World Dark Gray Canvas** tiles tuned to our dark cockpit palette (`InteractiveMapCanvas.web.tsx` on Web, `WebView`-hosted Leaflet on iOS/Android), snap routes to real streets via OSRM when online with an instant offline fallback, and hand off turn-by-turn navigation to Google Maps / Apple Maps / Waze.
   - *Why:* Reviewers get live interactive zoom/pan maps on Web, iOS, and Android out of the box without configuring paid Google Maps or Mapbox API keys, while preserving full offline resilience.
4. **Baseline-Preserving Dispatcher Diffs**
   - *Decision:* Store a `baseline` snapshot inside `pendingChange` so if dispatch edits a trip twice before the driver opens the app, the diff compares against the last version the driver actually confirmed.
5. **Single Active Assignment Constraint**
   - *Decision:* One driver operates one bus at a time; starting a second trip while another is `en_route`–`in_progress` opens a conflict modal linking straight to the active trip.

---

## What Was Skipped & What I Would Do Next

### Skipped in this timebox
- Real backend / WebSocket / Push notifications (simulated via `DEV` Dispatcher Simulator).
- Live GPS tracking and automatic geofence-based arrival detection.
- Passenger manifest / QR ticket check-in.
- End-to-end Detox/Maestro UI automation (unit tests cover all domain logic and auth).

### Next steps for production
1. **Offline Mutation Outbox & Sync Queue:** Queue status transitions, acknowledgements, and issue reports with idempotency keys and exponential retry when connectivity drops in tunnels or rural routes.
2. **Push Notifications + Deep Linking:** Wake drivers for urgent dispatch changes (`FCM`/`APNs`) and open the exact assignment diff card directly.
3. **Geofenced Prompts & Actual Stop Timestamps:** Use background location to pre-prompt *"Arrived at pickup?"* and record actual vs. scheduled arrival deltas per stop.
