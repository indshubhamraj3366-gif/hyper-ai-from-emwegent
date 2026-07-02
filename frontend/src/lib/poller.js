/**
 * HYPER AI — K3 history poller (singleton).
 * - Fetches the live endpoint directly from the browser every 2s
 * - In-flight dedupe (never issues duplicate requests)
 * - Exponential retry backoff on failure
 * - localStorage smart-cache (instant warm start)
 * - Pauses when the tab is hidden (battery friendly)
 * - Graceful offline handling
 */
import { createStore } from './createStore';
import { parseK3HistoryResponse } from './parser';
import { loadJSON, saveJSON } from './storage';

const API_URL =
  'https://draw.ar-lottery01.com/K3/K3_1M/GetHistoryIssuePage.json?page=50&size=500';

const POLL_MS = 2000;
const MAX_BACKOFF_MS = 15000;
const TIMEOUT_MS = 8000;
const CACHE_KEY = 'history-cache';

const cached = loadJSON(CACHE_KEY, null);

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

async function poll() {
  if (inFlight || stopped || document.hidden) return;
  inFlight = true;
  abortCtrl = new AbortController();
  const timeout = setTimeout(() => abortCtrl && abortCtrl.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${API_URL}&ts=${Date.now()}`, {
      method: 'GET',
      signal: abortCtrl.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const records = parseK3HistoryResponse(json);
    if (!records.length) throw new Error('Empty payload');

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
    const prev = pollerStore.getState();
    const failures = prev.failures + 1;
    const status = failures >= 3 ? (prev.history.length ? 'offline' : 'offline') : prev.status === 'live' ? 'live' : prev.status;
    pollerStore.setState({ failures, status });
    const backoff = Math.min(POLL_MS * Math.pow(2, Math.min(failures, 4)), MAX_BACKOFF_MS);
    scheduleNext(backoff);
  } finally {
    clearTimeout(timeout);
    inFlight = false;
    abortCtrl = null;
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
