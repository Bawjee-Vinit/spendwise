/** Returns the [start, end) UTC range for a "YYYY-MM" string (defaults to the current month). */
export function monthRange(month?: string) {
  const now = new Date();
  let y = now.getUTCFullYear();
  let m = now.getUTCMonth() + 1;
  if (month) {
    const [yy, mm] = month.split('-').map(Number);
    y = yy;
    m = mm;
  }
  return {
    start: new Date(Date.UTC(y, m - 1, 1)),
    end: new Date(Date.UTC(y, m, 1)),
    year: y,
    month: m,
    key: `${y}-${String(m).padStart(2, '0')}`,
  };
}

/** Returns the [start, end) UTC range for a calendar year. */
export function yearRange(year?: number) {
  const y = year ?? new Date().getUTCFullYear();
  return { start: new Date(Date.UTC(y, 0, 1)), end: new Date(Date.UTC(y + 1, 0, 1)), year: y };
}
