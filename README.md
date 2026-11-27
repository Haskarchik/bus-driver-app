# 49x Driver — Bus Operator Mobile App

A mobile-first driver schedule and live trip-reporting prototype built with **React Native (Expo)** and **TypeScript**. Runs on **iOS**, **Android**, and **web browsers** with zero API keys or backend setup required.

Built for bus drivers operating employee shuttles and tour group charters: glanceable day-grouped schedules, overnight (`+1d`) shift handling, real dark/light styled interactive maps, slide-to-confirm live status progression, explicit dispatcher change diffs & acknowledgements, local push notifications with deep-linking, and full persistence across app restarts.

---

## How to Run

### Prerequisites
- **Node.js 18+** and `npm`
- Optional: **iOS Simulator** (Xcode), **Android Emulator**, or **Expo Go (SDK 52)** on a physical device

### Clone, Install & Start

```bash
git clone https://github.com/Haskarchik/bus-driver-app.git
cd bus-driver-app
npm install

# Fastest preview in browser (renders in a centered mobile frame on desktop)
npm run web

# Or launch Expo Dev Server (iOS Simulator / Android Emulator / Expo Go)
npm start
# Shortcut targets:
npm run ios
npm run android
```

### Typecheck & Tests

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Jest unit, auth, persistence, i18n parity & map geometry tests (24 tests)
```

### Demo Credentials
Tap **Fill Demo Credentials** on the Login screen, or sign in manually using either email or phone:
- **Email:** `driver@49x.bus`
- **Phone:** `+49 170 123 4567`
- **Password:** `123456`

---

## Implemented Screens & Flows

### Required Core Flows (from Brief)
1. **Login (`src/app/login.tsx`)**
   - Unified **Phone or Email** input with format classification and password visibility toggle.
   - Mock credential validation against the driver profile; session persists across restarts.
   - Top-bar **Dark / Light theme** toggle and **EN / UA** language switcher.
2. **My Assignments (`src/app/(app)/assignments.tsx`)**
   - Displays the driver's assignments for **Today** and upcoming days, **grouped by day** and **ordered chronologically by start time**.
   - **Upcoming / Completed** tabs, pull-to-refresh, and clean empty states.
   - **Pinned `LIVE` Active Trip Card** keeps an active assignment one tap away — even after midnight on overnight shifts.
   - **Dispatcher Update Banner** surfaces any unacknowledged schedule changes at the top of the schedule.
3. **Assignment Details (`src/app/(app)/assignment/[id].tsx`)**
   - Full trip details: start & end times and places, duration, `+1d` overnight indicator, client name, EU-style bus license plate + coach model, passenger count + capacity bar (with `Over capacity` warning), dispatcher notes, and a stop-by-stop **Route Timeline**.
   - **Pre-trip Full Route Map Preview** positioned above Quick Actions: real interactive map displaying every stop (`A → 2 → 3 → B`) with scheduled times, street-snapped route geometry, recenter/expand controls, and multi-stop directions handoff.
   - **Active Trip Cockpit Layout**: once started, the interactive map leads the screen with live bus placement, turn-by-turn callout, 1-tap navigator chips (**Google Maps**, **Apple Maps**, **Waze**), Quick Actions, Status Stepper, and stop timeline below.
4. **Real-Time Status (`Not Started → En Route → Arrived at Pickup → In Progress → Completed`)**
   - Records exact operator-local timestamps for every step in `statusLog`.
   - **Driver safety controls**:
     - Confirmation alert on **Start** (`Not Started → En Route`) and **Complete** (`In Progress → Completed`).
     - **Slide to Confirm** enforced during active trips (`En Route`, `Arrived at Pickup`, `In Progress`) to prevent accidental taps while driving.
     - 5-second **Undo Toast** after transitions + guarded **Step Back** dialog.
     - **Single Active Trip Guard**: blocks starting a second trip while another is active, with a direct shortcut to the active trip.
     - **Dispatcher Change Guard**: blocks advancing a trip until pending dispatcher changes are acknowledged.

### Additional Features Added Beyond the Brief
- **Local Push Notifications + Deep Linking (`src/features/notifications/`)**:
  - Serverless local notifications via `expo-notifications` (iOS/Android), Browser Notifications API (web), and a floating interactive top push banner.
  - Tapping any notification jumps straight to `/assignment/[id]`. Includes a **Delay Push by 3s** toggle in `DEV` to simulate notifications arriving while on another screen or in the background.
- **Expanded `DEV` Dispatcher Simulator (`src/features/debug/DebugSheet.tsx`)**:
  - 4 realistic scenarios (**Shift Time & Platform**, **Swap Bus & Capacity**, **Add Urgent Shuttle**, **Cancel Upcoming Trip**), **Empty Schedule Mode** toggle, **Delay Push by 3s**, and **Reset All Demo Data**.
- **Real Interactive Styled Maps (Zero API Keys)**:
  - **Leaflet + Esri World Dark Gray / Light Gray Canvas** tiles (`Base` + `Reference` labels) tuned to match the app's palette, paired with public **OSRM** road-snapping (cached, with instant local fallback offline).
- **Driver Operational Tools**:
  - **Report Issue** bottom sheet (`Traffic Delay +10/+20/+30/45+ min`, `Mechanical Issue`, `Passenger Issue`, `Road Detour` + optional note) persisted per assignment.
  - **Navigator Picker** (`Google Maps` with full multi-stop waypoints, `Apple Maps`, `Waze`) and **Call Dispatch** confirmation dialog.
- **Dual Dark / Light Themes + Multi-Language (`EN` default / `UA`)**:
  - **Profile & Settings (`src/app/(app)/profile.tsx`)**: driver card, shift summary stats, **Appearance (`Dark | Light`)**, **Language (`English | Українська`)**, **Push Notifications** toggle, pre-departure **Status Control Mode**, and guarded **Log Out**.

---

## Edge Cases & Reliability

| Edge Case | Handling | How to Verify in the App |
|---|---|---|
| **Survives restarts** | Auth session, assignment statuses, transition timestamps, dispatcher diffs, acknowledgements, reported issues, theme, and language persist via Zustand + `AsyncStorage` (`localStorage` on web) with hydration gating before render. | Trigger a dispatcher change or advance status, then reload the browser or restart Expo Go. |
| **Overnight / after-midnight trips** | Grouped under start date (`Today`), marked with `+1d` / `Overnight (+1d)` badges (`23:20 – 01:05`), and kept pinned in the `LIVE` banner if active after `00:00`. | Scroll Today's list to see `asg-1051` (`23:20 – 01:05 +1d`). |
| **No assignments (empty state)** | Dedicated empty states for both `Upcoming` and `Completed` tabs. | Open `DEV` → toggle **Empty Schedule Mode**. |
| **Stacked dispatcher changes** | Stores the last driver-confirmed `baseline` snapshot inside `pendingChange` so consecutive dispatch edits still show the full cumulative diff. | Run **Shift Time & Platform**, then **Swap Bus & Capacity** before acknowledging. |
| **Over-capacity bus swap** | Highlights passenger count in red with an `Over capacity` badge and red `CapacityBar` when `passengers > bus.seats`. | Open `DEV` → **Swap Bus & Capacity** (replaces 49-seat coach with 40-seat coach on a 42-passenger trip). |
| **Double active trip conflict** | Prevents starting a second trip while another is `en_route`–`in_progress` and offers a 1-tap jump to the active trip. | Start `asg-1042`, go back, open `asg-1047`, and tap **Start Driving**. |
| **Timezone independence** | Parses wall-clock `YYYY-MM-DD` and `HH:mm` directly from ISO-8601 offsets (`+01:00`) so times never drift across reviewer timezones. | Verified by unit tests in `src/domain/__tests__/domain.test.ts`. |

---

## Architecture

```text
src/
├── domain/          # Pure, UI-free TypeScript business logic + Jest unit tests
│   ├── types.ts                 # Strictly typed domain models
│   ├── time.ts                  # Timezone-safe ISO-8601 wall-clock & midnight utilities
│   ├── statusMachine.ts         # 5-step FSM transitions, guards, rollback, timestamps
│   ├── schedule.ts              # Day grouping, sorting, overnight detection, route progress
│   ├── changes.ts               # Baseline snapshots & before/after diff engine
│   └── dispatcherScenarios.ts   # Pure dispatcher simulation scenarios
├── data/            # Local seed JSON + dynamic date rebasing around operator "today"
├── store/           # Zustand persisted stores (auth, assignments, settings) + ephemeral UI store
├── i18n/            # Strict typed EN (default) & UK translation catalogs + plural helper
├── theme/           # Dual Dark/Light tokens, typography scale, responsive helpers, useTheme()
├── components/ui/   # Design-system primitives (Button, Card, BottomSheet, SlideToConfirm…)
├── features/        # Feature modules (assignments, auth, debug, issues, maps, notifications, profile)
└── app/             # Thin Expo Router screens (auth guard, layout, screen composition only)
```

---

## Data Schema & Extensions

The dataset in [`src/data/seed.json`](src/data/seed.json) preserves the base schema from the brief (`driver` + `assignments` with `id`, `type`, `client`, `bus`, `start`, `end`, `passengers`, `route`, `status`, `updatedAt`, including sample `asg-1042`) using consistent English keys.

### Schema Extensions Explained

| Model | Added Field(s) | Why It Was Added |
|---|---|---|
| `Driver` | `phone`, `email`, `depot` | Supports both phone and email mock login and populates the Driver Profile screen. |
| `Bus` | `model` | Helps drivers quickly identify the right vehicle in the yard alongside the license plate. |
| `RouteStop` | `coords?: { lat, lng }` | Optional coordinates enabling real interactive styled maps and road-snapped routes while staying backwards-compatible with coordinate-free JSON. |
| `Assignment` | `status: 'cancelled'` | Supports dispatcher trip cancellations without silently deleting the assignment before the driver acknowledges it. |
| `Assignment` | `notes` | Surfaces operational instructions from dispatch (gate badges, night entrances, luggage rules). |
| `Assignment` | `statusLog[]` | Records exact operator-local timestamps for each status transition displayed on the progress stepper and completion bar. |
| `Assignment` | `pendingChange` & `changeHistory[]` | Stores dispatcher change kind (`updated`/`added`/`cancelled`), reason, `baseline` snapshot, field-level `diffs[]`, and persisted `acknowledgedAt` timestamps. |
| `Assignment` | `issues[]` | Stores driver-submitted delay and incident reports locally per assignment. |

> **Dynamic Date Rebasing (`src/data/loadSeed.ts`):** Seed dates are authored around the brief's `2026-12-02` anchor and automatically shifted relative to the current operator date on initial load so **Today**, **Tomorrow**, and **Overnight (+1d)** sections stay meaningful regardless of when the app is reviewed.

---

## Key Decisions & Tradeoffs

1. **Operator Wall-Clock Parsing over `Date.getHours()` (`src/domain/time.ts`)**
   - *Decision:* Extract operator-local `YYYY-MM-DD` and `HH:mm` directly from ISO-8601 offset strings, using epoch instants solely for sorting and duration math.
   - *Tradeoff:* Assumes incoming API timestamps always include explicit UTC offsets (matching the brief's schema), in exchange for zero cross-timezone date grouping bugs around midnight.
2. **Zero-Key Styled Real Maps (`Leaflet` + `Esri Dark/Light Gray` + `OSRM`)**
   - *Decision:* Render interactive dark/light maps directly via `leaflet` on Web (`InteractiveMapCanvas.web.tsx`) and `react-native-webview` on iOS/Android (`InteractiveMapCanvas.tsx`), snapping routes via public OSRM when online and falling back cleanly offline; delegate turn-by-turn navigation to Google Maps / Apple Maps / Waze.
   - *Tradeoff:* WebView-hosted Leaflet on native trades slightly higher memory vs. a native GL map SDK (`MapLibre GL Native`) in exchange for running out-of-the-box in Expo Go and Web with zero API keys or native build config.
3. **Dual Dark / Light Cockpit Themes**
   - *Decision:* Default to a high-contrast dark night-shift palette (`#0D0F13` + `#B5F232` lime + `#3BB8F5` cyan) for pre-dawn (`05:20`) and overnight (`23:20`) shifts, paired with a daylight cab theme (`#F2F4F8` + high-contrast text & light map tiles) switchable from Login and Profile.
4. **Slide-to-Confirm During Active Trips + Boundary Confirmations**
   - *Decision:* Require swipe gestures during active driving states (`En Route`, `Arrived at Pickup`, `In Progress`) and confirmation modals on Start and Complete, backed by a 5-second Undo toast and Step Back flow.
   - *Tradeoff:* Adds one intentional micro-step at Start/Complete to eliminate costly accidental status changes inside a moving cab.
5. **Pure Domain Layer Separated from React / Store (`src/domain/`)**
   - *Decision:* Keep FSM rules, schedule grouping, midnight logic, diff generation, and dispatcher scenarios as pure functions.
   - *Tradeoff:* Slightly more files upfront, paying off with fast, deterministic Jest unit tests (`24/24`) and thin, readable screen components.

---

## What Was Skipped & What I Would Do Next

### Skipped in This Timebox
- Real backend API, WebSocket real-time updates, and remote push server (`FCM` / `APNs`) — simulated locally via the `DEV` Dispatcher Simulator and `expo-notifications`.
- Background GPS tracking and automatic geofenced arrival detection.
- Passenger manifest / QR ticket scanning.
- Automated UI E2E suite in CI (core logic, auth, persistence, i18n parity, and map geometry are covered by Jest tests).

### What I Would Do Next (and Revisit with More Time)
1. **Offline Mutation Outbox & Conflict Sync:** Replace direct `AsyncStorage` state persistence with a durable **Outbox queue** (idempotency keys, monotonic sequence numbers, exponential backoff) so status updates, change acknowledgements, and incident reports sync reliably when buses pass through tunnels or rural dead zones.
2. **Native Vector Maps (`MapLibre GL Native`):** Swap the mobile `WebView` map wrapper for native 60fps vector tiles with cached regional map packs for true offline street rendering.
3. **Remote Push (`FCM` / `APNs`) + Live Dispatch Sync:** Connect the existing deep-linking notification router to server-pushed schedule mutations and live ETA updates to the dispatch console.
4. **Geofenced Prompts & Stop-Level Telemetry:** Pre-prompt *"Arrived at pickup?"* near pickup coordinates and log actual vs. scheduled arrival times per route stop.
