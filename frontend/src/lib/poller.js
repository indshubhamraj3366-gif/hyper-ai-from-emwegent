/**
 * HYPER AI — K3 history poller (singleton).
 * - Uses the plain endpoint (no query params): GetHistoryIssuePage.json
 * - Accumulates a rolling local history of up to 500 records (merge + dedupe)
 * - Multi-source fetch chain: direct → same-origin proxy (Netlify) → mirror
 * - Remembers the last working source, in-flight dedupe, retry backoff
 * - localStorage cache, pauses when hidden, graceful offline handling
 */
import { createStore } from './createStore';
import { parseK3HistoryResponse } from './parser';
import { loadJSON, saveJSON } from './storage';

const API_URL = 'https://draw.ar-lottery01.com/K3/K3_1M/GetHistoryIssuePage.json';

/**
 * Fetch strategies, tried in order starting from the last one that worked.
 * 1. direct        — browser fetch straight to the upstream (primary; works on real devices)
 * 2. same-origin   — /k3api/* proxied by the host (configured for Netlify; no CORS)
 * 3. allorigins    — public CORS mirror as a last resort
 */
const SOURCES = [
  { name: 'direct', build: () => API_URL },
  { name: 'same-origin', build: () => '/k3api/GetHistoryIssuePage.json' },
  { name: 'allorigins', build: () => `https://api.allorigins.win/raw?url=${encodeURIComponent(API_URL)}` },
];

const POLL_MS = 2000;
const MAX_BACKOFF_MS = 15000;
const TIMEOUT_MS = 8000;
const MAX_HISTORY = 500;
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

/** Merge new records into the rolling history (dedupe, newest first, cap). */
function mergeHistories(existing, incoming) {
  const seen = new Set();
  const out = [];
  for (const rec of [...incoming, ...existing]) {
    if (rec && rec.issueNumber && !seen.has(rec.issueNumber)) {
      seen.add(rec.issueNumber);
      out.push(rec);
    }
  }
  out.sort((a, b) => (a.issueNumber < b.issueNumber ? 1 : a.issueNumber > b.issueNumber ? -1 : 0));
  return out.slice(0, MAX_HISTORY);
}

function scheduleNext(delay) {
  if (stopped) return;
  if (timerId) clearTimeout(timerId);
  timerId = setTimeout(poll, delay);
}

async function fetchFromSource(idx) {
  const src = SOURCES[idx];
  abortCtrl = new AbortController();
  const timeout = setTimeout(() => abortCtrl && abortCtrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(src.build(), {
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

  try {
    const fresh = await fetchFromSource(sourceIdx);
    saveJSON(SOURCE_KEY, SOURCES[sourceIdx].name);

    const prev = pollerStore.getState();
    const merged = mergeHistories(prev.history, fresh);
    const changed =
      !prev.history.length ||
      prev.history[0].issueNumber !== merged[0].issueNumber ||
      prev.history.length !== merged.length;

    if (changed) {
      saveJSON(CACHE_KEY, { ts: Date.now(), records: merged });
      pollerStore.setState({ history: merged, status: 'live', lastUpdated: Date.now(), failures: 0 });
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
