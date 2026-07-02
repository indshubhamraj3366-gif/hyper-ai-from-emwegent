/**
 * HYPER AI — K3 history poller (singleton).
 * - Multi-source fetch chain: direct → same-origin proxy (Netlify) → mirror proxy
 * - Remembers the last working source (smart caching of the route)
 * - In-flight dedupe, exponential retry backoff, localStorage cache
 * - Pauses when the tab is hidden (battery friendly), offline handling
 */
import { createStore } from './createStore';
import { parseK3HistoryResponse } from './parser';
import { loadJSON, saveJSON } from './storage';

const API_URL =
  'https://draw.ar-lottery01.com/K3/K3_1M/GetHistoryIssuePage.json?page=50&size=500';

/**
 * Fetch strategies, tried in order starting from the last one that worked.
 * 1. direct        — browser fetch straight to the upstream (primary; works on real devices)
 * 2. same-origin   — /k3api/* proxied by the host (configured for Netlify via _redirects; no CORS)
 * 3. allorigins    — public CORS mirror as a last resort
 */
const SOURCES = [
  { name: 'direct', build: (ts) => `${API_URL}&ts=${ts}` },
  { name: 'same-origin', build: (ts) => `/k3api/GetHistoryIssuePage.json?page=50&size=500&ts=${ts}` },
  { name: 'allorigins', build: (ts) => `https://api.allorigins.win/raw?url=${encodeURIComponent(`${API_URL}&ts=${ts}`)}` },
];

const POLL_MS = 2000;
const MAX_BACKOFF_MS = 15000;
const TIMEOUT_MS = 8000;
const CACHE_KEY = 'history-cache';
const SOURCE_KEY = 'api-source';

const cached = loadJSON(CACHE_KEY, null);
let sourceIdx = (() => {
  const savedSource = loadJSON(SOURCE_KEY, 'direct');
  const idx = SOURCES.findIndex((s) => s.name === savedSource);
  return idx >= 0 ? idx : 0;
})();

export const pollerStore = createStore({
  history: cached && Array.isArray(cached.records) ? cached.records : [],
  status: cached && cached.records && cached.records.length ? 'cached' : 'connecting', // connecting | live | cached | offline
  lastUpdated: cached ? cached.ts : null,
  failures: 0,
});

let started = false;
let timerId = null;
let inFlight = false;
let abortCtrl = null;
let stopped = false;

function scheduleNext(delay) {
  if (stopped) return;
  if (timerId) clearTimeout(timerId);
  timerId = setTimeout(poll, delay);
}

async function fetchFromSource(idx, ts) {
  const src = SOURCES[idx];
  abortCtrl = new AbortController();
  const timeout = setTimeout(() => abortCtrl && abortCtrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(src.build(ts), {
      method: 'GET',
      signal: abortCtrl.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const records = parseK3HistoryResponse(json);
    if (!records.length) throw new Error('Empty payload');
    return records;
  } finally {
    clearTimeout(timeout);
    abortCtrl = null;
  }
}

async function poll() {
  if (inFlight || stopped || document.hidden) return;
  inFlight = true;
  const ts = Date.now();

  try {
    const records = await fetchFromSource(sourceIdx, ts);
    saveJSON(SOURCE_KEY, SOURCES[sourceIdx].name);

    const prev = pollerStore.getState();
    const changed =
      !prev.history.length ||
      prev.history[0].issueNumber !== records[0].issueNumber ||
      prev.history.length !== records.length;

    if (changed) {
      saveJSON(CACHE_KEY, { ts: Date.now(), records });
      pollerStore.setState({ history: records, status: 'live', lastUpdated: Date.now(), failures: 0 });
    } else if (prev.status !== 'live' || prev.failures !== 0) {
      pollerStore.setState({ status: 'live', failures: 0, lastUpdated: Date.now() });
    } else {
      pollerStore.setState({ lastUpdated: Date.now() });
    }
    scheduleNext(POLL_MS);
  } catch (e) {
    // Rotate to the next source for the following attempt
    sourceIdx = (sourceIdx + 1) % SOURCES.length;
    const prev = pollerStore.getState();
    const failures = prev.failures + 1;
    const status = failures >= SOURCES.length * 2 ? 'offline' : prev.status === 'live' ? 'live' : prev.status;
    pollerStore.setState({ failures, status });
    // Retry quickly while cycling sources, then back off
    const cycle = Math.floor(failures / SOURCES.length);
    const backoff = failures < SOURCES.length ? 700 : Math.min(POLL_MS * Math.pow(2, Math.min(cycle, 3)), MAX_BACKOFF_MS);
    scheduleNext(backoff);
  } finally {
    inFlight = false;
  }
}

function onVisibility() {
  if (!document.hidden) {
    poll();
  }
}

function onOnline() {
  pollerStore.setState({ failures: 0 });
  poll();
}

function onOffline() {
  pollerStore.setState({ status: 'offline' });
}

export function startPoller() {
  if (started) return;
  started = true;
  stopped = false;
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  poll();
}

export function retryNow() {
  pollerStore.setState({ failures: 0, status: pollerStore.getState().history.length ? 'cached' : 'connecting' });
  poll();
}
