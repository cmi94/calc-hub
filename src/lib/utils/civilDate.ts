// A calendar day has no timezone. Use UTC only to count days, Seoul to choose "today".
export const DAY_MS = 86_400_000;
export function seoulDate(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function realDate(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const t = Date.parse(value);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === value;
}
export function calendarDate(y: number, m: number, d: number) {
  return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
}
export function realMonthDay(m: number, d: number) {
  return realDate(calendarDate(2000, m, d));
}
export function pastDate(value: string, today = seoulDate()) {
  return realDate(value) && value <= today;
}
// Clamp February 29 and month ends to the last day of a shorter target month.
export function addMonths(day: string, count: number) {
  const [year, month, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + count, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + count, Math.min(last, d))).toISOString().slice(0, 10);
}
export function wholeMonths(day: string, end: string) {
  const [y, m] = day.split("-").map(Number),
    [yy, mm] = end.split("-").map(Number);
  const n = 12 * (yy - y) + mm - m;
  return n - Number(addMonths(day, n) > end);
}
