/**
 * HYPER AI — prediction lifecycle (singleton).
 * Creates one prediction per upcoming period from the latest 500 results,
 * resolves PENDING entries to WIN/LOSE when actual results arrive,
 * persists everything locally. Only the final outcome is ever stored/shown.
 */
import { createStore } from './createStore';
import { pollerStore } from './poller';
import { predictNextOddEven } from './predictor';
import { incrementPeriod, matchIssueNumbers } from './period';
import { loadJSON, saveJSON } from './storage';

const KEY = 'predictions';
const MAX_KEEP = 300;

const saved = loadJSON(KEY, []);

export const predictionStore = createStore({
  predictions: Array.isArray(saved) ? saved : [],
});

export function getStats(predictions) {
  let wins = 0;
  let losses = 0;
  for (const p of predictions) {
    if (p.status === 'WIN') wins++;
    else if (p.status === 'LOSE') losses++;
  }
  const resolved = wins + losses;
  const winRate = resolved ? Math.round((wins / resolved) * 100) : 0;
  return { wins, losses, resolved, winRate, total: predictions.length };
}

function persist(predictions) {
  saveJSON(KEY, predictions.slice(0, MAX_KEEP));
}

function onHistory(history) {
  if (!history || !history.length) return;
  const latest = history[0];
  const targetIssue = incrementPeriod(latest.issueNumber);
  const prev = predictionStore.getState().predictions;
  let changed = false;

  // 1) Resolve pendings
  let updated = prev.map((pred) => {
    if (pred.status !== 'PENDING') return pred;
    const match = history.find((r) => matchIssueNumbers(r.issueNumber, pred.targetIssue));
    if (match) {
      changed = true;
      const isWin = String(pred.predictedOutcome) === String(match.singleDouble);
      return {
        ...pred,
        actualSum: match.sum,
        actualCode: match.openCode,
        actualOutcome: match.singleDouble,
        status: isWin ? 'WIN' : 'LOSE',
        resolvedAt: Date.now(),
      };
    }
    // Target period has passed but no record found -> void it
    if (String(latest.issueNumber) > String(pred.targetIssue)) {
      changed = true;
      return { ...pred, status: 'VOID', resolvedAt: Date.now() };
    }
    return pred;
  });

  // 2) Create the next prediction if missing
  const exists = updated.some((p) => matchIssueNumbers(p.targetIssue, targetIssue));
  if (!exists) {
    changed = true;
    updated = [
      {
        id: targetIssue,
        targetIssue,
        sourceIssue: latest.issueNumber,
        predictedOutcome: predictNextOddEven(history),
        actualSum: null,
        actualCode: null,
        actualOutcome: null,
        status: 'PENDING',
        createdAt: Date.now(),
      },
      ...updated,
    ];
  }

  if (changed) {
    updated = updated.slice(0, MAX_KEEP);
    persist(updated);
    predictionStore.setState({ predictions: updated });
  }
}

let wired = false;
export function startPredictionEngine() {
  if (wired) return;
  wired = true;
  let lastIssue = null;
  const run = (state) => {
    const h = state.history;
    if (h && h.length && h[0].issueNumber !== lastIssue) {
      lastIssue = h[0].issueNumber;
      onHistory(h);
    }
  };
  pollerStore.subscribe(run);
  run(pollerStore.getState());
}

export function clearPredictions() {
  persist([]);
  predictionStore.setState({ predictions: [] });
}
