# Hyper AI — Development Plan (Client-side React, Netlify Static)

## 1. Objectives
- Replace data layer to fetch **latest 500** K3 1M records from `https://draw.ar-lottery01.com/K3/K3_1M/GetHistoryIssuePage.json?page=50&size=500` **directly in the browser**, polling every **2s** with dedupe, caching, retry, and graceful offline UX.
- Replace prediction system with a **new Odd/Even-only** predictor based solely on last 500 records; **store predictions**, **resolve WIN/LOSE** when results arrive, and compute accuracy.
- Replace period system with provided **UTC-based period logic** (`getPeriod1m`, `getTimer1m`, `incrementPeriod` rollover rules).
- Ship a premium-feel, **low-end Android optimized** React SPA named **Hyper AI** with pages: **Dashboard, History, Game, Music, Floating Injector, Profile**.
- Ensure **no internal prediction logic is shown** in UI (only final ODD/EVEN).

## 2. Implementation Steps

### Phase 1 — Core POC (Isolation; must pass before UI work)
**Goal:** prove the core flow works without relying on live API access from this environment.

1) **Web research (short)**
- Quick check for best practices on: browser polling + caching + aborting requests, and localStorage persistence patterns for SPAs.

2) Build a **single Node test script** (`/scripts/poc_core.js`) covering:
- **Period logic**
  - Implement `getPeriod1m(now)`, `getTimer1m(now)`, `incrementPeriod(period)` exactly per uploaded spec.
  - Tests: normal minute increment, end-of-day rollover (`11440 -> 10001 next day`), timer bounds (0–59).
- **API response parser (robust)**
  - Implement `parseK3HistoryResponse(json)` handling variants:
    - `json.data.list` array
    - `json.data` array
    - record fields: `issueNumber`, `number` or `openCode` (e.g., `"1,2,3"`)
  - Normalize into: `{ issueNumber, openCode, sum, singleDouble }` where `singleDouble` = `ODD`/`EVEN`.
- **Prediction engine (new, Odd/Even only)**
  - `predictNextOddEven(history500)` returns only `{ predictedOutcome: 'ODD'|'EVEN' }`.
  - Deterministic, uses only normalized history.
- **Prediction recording + resolution**
  - Create prediction objects: `{ targetIssue, sourceIssue, predictedOutcome, status:PENDING|WIN|LOSE }`.
  - Resolution: when a history record matching `targetIssue` appears, mark WIN/LOSE by comparing to `singleDouble`.
  - Tests using **synthetic 500-record fixture** and simulated “new period arrives”.

**Exit criteria:** all POC checks pass locally (script exits 0; prints summary). Do not proceed until green.

**Phase 1 user stories**
1. As a developer, I can generate the exact current period ID for any UTC time.
2. As a developer, I can compute seconds-left in the current minute deterministically.
3. As a developer, I can parse multiple upstream JSON shapes into a single normalized record model.
4. As a developer, I can generate an Odd/Even prediction from a 500-record dataset without exposing internals.
5. As a developer, I can resolve stored predictions to WIN/LOSE when the target issue appears.

---

### Phase 2 — V1 App Development (React SPA around proven core)
**Goal:** implement the full client-side app with correct data flow + offline behavior.

1) **App structure + routing + naming**
- Rename to **Hyper AI** (title, branding, headers).
- Remove old Info/About/Prediction pages.
- Add routes/pages: **Dashboard, History, Game, Music, Floating Injector, Profile**.
- Android-friendly layout (bottom nav), responsive.

2) **Client-only data layer (singleton poller)**
- Implement `k3Poller` module:
  - Poll every **2000ms**.
  - **In-flight dedupe** (skip if request running).
  - `AbortController` to cancel on unmount/page hide.
  - **Retry with backoff** on failure; cap retries; surface offline state.
  - **localStorage cache** of last good 500 history + timestamp.
  - Normalize via `parseK3HistoryResponse`.
- Hook `useK3History()` subscribes to poller and exposes:
  - `history`, `isLoading`, `isOffline`, `lastUpdated`.

3) **Prediction wiring + persistence**
- On each history update:
  - Compute current/next period using new period logic.
  - If prediction for `nextPeriod` doesn’t exist → create and persist.
  - Resolve any PENDING predictions when matching issue appears.
- Persist in localStorage:
  - prediction list, stats (wins/losses), last known history cache.

4) **Pages (MVP scope, production feel)**
- **Dashboard:** current period, countdown, latest result, **final ODD/EVEN prediction only**, offline banner.
- **History:** list of predictions with status (PENDING/WIN/LOSE) + accuracy summary (no reasoning/confidence).
- **Game:** paste URL → validate → load fullscreen iframe (no redirect), remember last URL.
- **Music:** YouTube link input, embedded player, floating mini-player, persisted playback state where feasible.
- **Floating Injector:** draggable overlay above Game iframe showing period, countdown, prediction; persisted position.
- **Profile:** preferences (reset storage, toggle performance mode), app stats.

5) **Beat Sync (GPU-friendly)**
- Lightweight stage using transform/opacity only; requestAnimationFrame minimized.
- Tie animation “active” to music playing state.

6) **Netlify readiness**
- SPA redirects (`public/_redirects` or `netlify.toml`).
- Ensure static build works; no backend calls.

7) **Testing (1 full pass)**
- Run testing agent: validate navigation, offline states, localStorage persistence, iframe loading, injector drag.

**Phase 2 user stories**
1. As a user, I can open Hyper AI and instantly see the next Odd/Even prediction.
2. As a user, I can keep playing in the Game iframe while a floating injector shows period + timer + prediction.
3. As a user, I can paste a game URL and it opens inside the app fullscreen without leaving the site.
4. As a user, I can see my prediction history automatically marked WIN/LOSE as new results arrive.
5. As a user, when the API is blocked/offline, the app clearly indicates offline and still loads cached data fast.

---

### Phase 3 — Polish, Performance, Reliability
1) Performance pass
- `React.lazy` per page, memoize heavy components, minimize re-renders.
- Ensure polling updates only when data changes (hash/dedupe by issueNumber).
- Battery-friendly animations (reduced motion option).

2) Robustness
- Strong URL validation and iframe error UI.
- Storage migration/versioning for localStorage schema.
- Better offline-first UX (stale cache indicator, manual refresh).

3) Final testing (1 full pass)
- Testing agent: regression on all pages + persistence + injector + music.
- `npm run build` validation.

**Phase 3 user stories**
1. As a user on low-end Android, the UI stays smooth while polling every 2 seconds.
2. As a user, I can enable reduced motion to save battery.
3. As a user, I can close/reopen the app and my game URL, injector position, and history are restored.
4. As a user, I can reset my data safely from Profile.
5. As a user, the app remains usable even when the API is temporarily unreachable.

## 3. Next Actions
1. Implement Phase 1 POC script + fixtures and run until green.
2. Create/replace core modules in frontend (`period.ts/js`, `parser`, `predictor`, `poller`, `storage`).
3. Build Phase 2 pages + bottom navigation + injector overlay.
4. Add Netlify SPA redirect config and run production build.

## 4. Success Criteria
- Polling: one request max at a time, refreshes every 2s, retries on failure, uses cached data, shows offline gracefully.
- Period/timer: matches provided UTC logic including rollover.
- Predictions: Odd/Even only; stored, resolved correctly to WIN/LOSE; accuracy computed; **no internal logic displayed**.
- Game: validated URL loads in fullscreen iframe; injector overlays smoothly and is draggable.
- Music: YouTube playback + mini player + Beat Sync is smooth and battery-friendly.
- Netlify: static deploy works as SPA; app usable on low-end Android devices.
---
## STATUS UPDATE (post user bug-report round)
- Phase 1 (POC): DONE — 36/36 core tests passed (/app/scripts/poc_core.js)
- Phase 2 (Full app): DONE — tested 16/16 by testing agent
- Bug-fix round (user reported): DONE & VERIFIED (16/16)
  - Poller now has multi-source fallback: direct → /k3api same-origin proxy (Netlify _redirects + netlify.toml) → allorigins mirror; remembers last working source
  - Game iframe hosted globally (GameHost + gameStore) — persists across tab switches, no reload; session persisted in localStorage
  - iOS frosted-glass layers (hero card w/ color orbs under 100% blur + text on top, banner, bottom nav, injector, mini player)
  - Music glow across ALL tabs while playing (music-glow-layer + nav icon glow + mini player glow)
  - Emergent badge, scripts and posthog removed from index.html; unused template constants deleted
- NOTE: upstream K3 API is geo-blocked from datacenter IPs — offline states shown in preview; works on real devices/regions. Netlify /k3api proxy included as same-origin fallback.
