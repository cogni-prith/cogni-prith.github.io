const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-09" -> "September 2026", "2026" -> "2026". */
export function monthYear(value?: string): string {
  if (!value) return '';
  const [y, m] = value.split('-');
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

export function period(start?: string, end?: string): string {
  if (!start && end) return `Expected ${monthYear(end)}`;
  if (!start) return '';
  return end ? `${monthYear(start)} to ${monthYear(end)}` : `Since ${monthYear(start)}`;
}

export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

export const fmt = (n: number, digits = 2) => n.toFixed(digits);
export const thousands = (n: number) => n.toLocaleString('en-US');
