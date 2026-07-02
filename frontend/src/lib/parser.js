/**
 * HYPER AI — Robust parser for the K3 history endpoint.
 * Normalizes any known upstream JSON shape into:
 *   { issueNumber, openCode, dice, sum, singleDouble }
 */

export function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const issueNumber = String(
    raw.issueNumber ?? raw.issue ?? raw.period ?? raw.issueNo ?? ''
  ).trim();
  if (!issueNumber) return null;

  let codeStr = raw.number ?? raw.openCode ?? raw.openNumber ?? raw.result ?? raw.code ?? '';
  codeStr = String(codeStr).trim();

  let dice = [];
  if (codeStr.includes(',')) {
    dice = codeStr
      .split(',')
      .map((n) => parseInt(String(n).trim(), 10))
      .filter((n) => !isNaN(n));
  } else if (/^\d+$/.test(codeStr)) {
    dice = codeStr.split('').map((n) => parseInt(n, 10));
  }
  if (dice.length === 0) return null;

  const sum = typeof raw.sum === 'number' ? raw.sum : dice.reduce((a, b) => a + b, 0);
  const singleDouble = sum % 2 === 1 ? 'ODD' : 'EVEN';
  return { issueNumber, openCode: dice.join(','), dice, sum, singleDouble };
}

/**
 * Parse the raw endpoint JSON. Handles data.list / data[] / list / bare array.
 * Returns latest-500, newest first, deduped by issueNumber.
 */
export function parseK3HistoryResponse(json) {
  if (!json || typeof json !== 'object') return [];
  let list = null;
  if (json.data && Array.isArray(json.data.list)) list = json.data.list;
  else if (Array.isArray(json.data)) list = json.data;
  else if (Array.isArray(json.list)) list = json.list;
  else if (Array.isArray(json)) list = json;
  if (!list) return [];

  const out = [];
  const seen = new Set();
  for (const raw of list) {
    const rec = normalizeRecord(raw);
    if (rec && !seen.has(rec.issueNumber)) {
      seen.add(rec.issueNumber);
      out.push(rec);
    }
  }
  // Newest first — string compare is safe (fixed-length ids)
  out.sort((a, b) => (a.issueNumber < b.issueNumber ? 1 : a.issueNumber > b.issueNumber ? -1 : 0));
  return out.slice(0, 500);
}
