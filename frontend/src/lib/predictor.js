/**
 * HYPER AI — Prediction engine (Odd/Even).
 * Analyzes the latest 500 results and returns ONLY the final outcome.
 * Internal calculations are private to this module and are never
 * surfaced to the UI in any form.
 */

/**
 * @param {Array<{singleDouble:'ODD'|'EVEN'}>} history newest-first records
 * @returns {'ODD'|'EVEN'}
 */
export function predictNextOddEven(history) {
  if (!history || history.length < 5) {
    return history && history.length ? history[0].singleDouble : 'ODD';
  }
  const seq = history.map((r) => (r.singleDouble === 'ODD' ? 1 : 0));
  const chrono = [...seq].reverse(); // oldest -> newest
  const n = chrono.length;
  let scoreOdd = 0;
  let scoreEven = 0;

  // Markov transitions (orders 1..3)
  for (let order = 1; order <= 3; order++) {
    if (n <= order + 1) continue;
    const ctx = chrono.slice(n - order).join('');
    let odd = 0;
    let even = 0;
    for (let i = 0; i + order < n; i++) {
      if (chrono.slice(i, i + order).join('') === ctx) {
        if (chrono[i + order] === 1) odd++;
        else even++;
      }
    }
    const total = odd + even;
    if (total >= 3) {
      const w = order * 1.2;
      scoreOdd += w * (odd / total);
      scoreEven += w * (even / total);
    }
  }

  // Window frequency mean-reversion
  for (const win of [20, 50, 120]) {
    const slice = chrono.slice(Math.max(0, n - win));
    const oddRatio = slice.reduce((a, b) => a + b, 0) / slice.length;
    const w = 0.8;
    scoreOdd += w * (1 - oddRatio);
    scoreEven += w * oddRatio;
  }

  // Streak continuation probability learned from the dataset
  let streakLen = 1;
  const last = chrono[n - 1];
  for (let i = n - 2; i >= 0 && chrono[i] === last; i--) streakLen++;
  let cont = 0;
  let brk = 0;
  for (let i = 0; i + streakLen < n; i++) {
    let match = true;
    for (let j = 0; j < streakLen; j++) {
      if (chrono[i + j] !== last) {
        match = false;
        break;
      }
    }
    if (match) {
      if (chrono[i + streakLen] === last) cont++;
      else brk++;
    }
  }
  const st = cont + brk;
  if (st >= 2) {
    const w = 1.5;
    const contProb = cont / st;
    if (last === 1) {
      scoreOdd += w * contProb;
      scoreEven += w * (1 - contProb);
    } else {
      scoreEven += w * contProb;
      scoreOdd += w * (1 - contProb);
    }
  }

  return scoreOdd >= scoreEven ? 'ODD' : 'EVEN';
}
