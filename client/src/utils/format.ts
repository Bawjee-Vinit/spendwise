const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export const formatINR = (n: number) => inr.format(n);

/** Compact form for chart axes: 12.5k, 1.2L */
export function formatCompact(n: number): string {
  if (n >= 10_000_000) return `${+(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000) return `${+(n / 100_000).toFixed(1)}L`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** YYYY-MM-DD for <input type="date"> */
export const toDateInput = (iso: string) => iso.slice(0, 10);
export const todayInput = () => new Date().toISOString().slice(0, 10);
