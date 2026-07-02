/**
 * HYPER AI — K3 1-Minute period logic (from provided project resources).
 * Period format: YYYYMMDD + '1000' + (10001 + minuteOfDayUTC)
 */

export function getPeriod1m(now = new Date()) {
  const y = String(now.getUTCFullYear());
  const mo = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const periodNum = 10001 + minutes;
  return y + mo + d + '1000' + String(periodNum);
}

export function getTimer1m(now = new Date()) {
  return 60 - now.getUTCSeconds();
}

/**
 * Increment a period id to the next minute, rolling over to the next
 * day after the 1440th period (…11440 -> next day …10001).
 */
export function incrementPeriod(period) {
  const p = String(period);
  const datePart = p.substring(0, 8);
  const numPartStr = p.substring(8); // "1000XXXXX"
  let numPart = parseInt(numPartStr, 10);
  if (isNaN(numPart)) return p;
  numPart++;
  let nextDatePart = datePart;
  // 100011440 = '1000' + 11440 (last period of the day)
  if (numPart > 100011440) {
    numPart = 100010001;
    const year = parseInt(datePart.substring(0, 4), 10);
    const month = parseInt(datePart.substring(4, 6), 10) - 1;
    const day = parseInt(datePart.substring(6, 8), 10);
    const d = new Date(Date.UTC(year, month, day));
    d.setUTCDate(d.getUTCDate() + 1);
    nextDatePart =
      String(d.getUTCFullYear()) +
      String(d.getUTCMonth() + 1).padStart(2, '0') +
      String(d.getUTCDate()).padStart(2, '0');
  }
  return nextDatePart + String(numPart);
}

export function matchIssueNumbers(a, b) {
  return String(a).trim() === String(b).trim();
}

/** Short display form of a period id (last 5 digits). */
export function shortPeriod(period) {
  const p = String(period || '');
  return p.length > 5 ? p.slice(-5) : p;
}
