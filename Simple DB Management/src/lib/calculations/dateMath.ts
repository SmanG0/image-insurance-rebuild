// Small date-math helpers mirroring the legacy screens' "Days: 365 / Refresh"
// commencement-expiry behavior — no library, just plain Date arithmetic.

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function daysBetween(fromISO: string, toISO: string): number {
  const from = new Date(fromISO + "T00:00:00Z");
  const to = new Date(toISO + "T00:00:00Z");
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function addYears(iso: string, years: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() + years);
  d.setUTCDate(d.getUTCDate() - 1); // policy years run inclusive, e.g. 01-07-2025 to 30-06-2026
  return d.toISOString().slice(0, 10);
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Prorate fraction of a full policy term that [fromISO, toISO] actually covers. */
export function prorataFraction(
  termStartISO: string,
  termEndISO: string,
  fromISO: string,
  toISO: string
): number {
  const termDays = daysBetween(termStartISO, termEndISO) || 365;
  const coveredDays = daysBetween(fromISO, toISO);
  return Math.max(0, Math.min(1, coveredDays / termDays));
}
