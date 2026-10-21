// The Trading Signal Replication results, as the analysis writes them
// (~/code/trading-signal-replication, signals/run.py), and the small sums the
// page does with them. Nothing here touches the page itself.

export interface Estimate {
  value: number | null;
  standard_error: number | null;
}

export interface Group {
  signals: number;
  kept_before: Estimate;
  kept_after: Estimate;
  trend_free_before?: Estimate;
  trend_free_after?: Estimate;
  half_life: { years: number | null; floor: number | null; low: number | null; high: number | null };
  by_year: { year: number; mean: number; days: number }[];
}

export type Cleared = "t3" | "t2" | "neither";

export interface SignalRow {
  name: string;
  description: string;
  authors: string;
  journal: string;
  published: number;
  sample: [number, number];
  paper_t: number | null;
  t_in_sample: number | null;
  yearly_in_sample: number | null;
  yearly_before: number | null;
  yearly_after: number | null;
  kept_before: number | null;
  kept_after: number | null;
  days_in_sample: number;
  days_before: number;
  days_after: number;
  cleared: Cleared;
}

export interface Growth {
  first: string; // the first month, "YYYY-MM"
  values: number[]; // growth of $1 at the end of each month
}

export interface Results {
  source: string;
  headline: { signals: number; past_t2: number; past_t3: number };
  groups: { past_t3: Group; past_t2_only: Group; past_t2: Group };
  gap_t3_minus_t2_only: { before: Estimate; after: Estimate };
  signals: SignalRow[];
  growth: Record<string, Growth>;
}

export const RESULTS_URL = "/data/signal-replication.json";

export async function loadResults(): Promise<Results> {
  const response = await fetch(RESULTS_URL);
  if (!response.ok) throw new Error(`results not found (${response.status})`);
  return (await response.json()) as Results;
}

/** A share as a whole percentage: 0.483 → "48%". Missing → "—". */
export function percent(share: number | null | undefined): string {
  return share === null || share === undefined || !Number.isFinite(share) ? "—" : `${Math.round(share * 100)}%`;
}

/** "± 8" points, from a standard error on a share. */
export function plusMinus(estimate: Estimate): string {
  return estimate.standard_error === null ? "" : `± ${Math.round(estimate.standard_error * 100)}`;
}

/** A t-statistic to one decimal place. Missing → "—". */
export function tText(t: number | null): string {
  return t === null || !Number.isFinite(t) ? "—" : t.toFixed(1);
}

export interface Bin {
  from: number;
  to: number;
  counts: Record<Cleared, number>;
}

/** Counts the signals' t-statistics in bins of `width` from `from` to `to`.
 *  Values outside the range land in the first or last bin. */
export function binT(rows: SignalRow[], from: number, to: number, width: number): Bin[] {
  const count = Math.round((to - from) / width);
  const bins: Bin[] = Array.from({ length: count }, (_, i) => ({
    from: from + i * width,
    to: from + (i + 1) * width,
    counts: { t3: 0, t2: 0, neither: 0 },
  }));
  for (const row of rows) {
    if (row.t_in_sample === null) continue;
    const at = Math.min(count - 1, Math.max(0, Math.floor((row.t_in_sample - from) / width)));
    bins[at]!.counts[row.cleared] += 1;
  }
  return bins;
}

/** The standard normal density: what t-statistics look like when a signal is pure noise. */
export function normalDensity(t: number): number {
  return Math.exp(-0.5 * t * t) / Math.sqrt(2 * Math.PI);
}

/** Rows whose name, description or authors contain every word of `query`. */
export function search(rows: SignalRow[], query: string): SignalRow[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return rows;
  return rows.filter((row) => {
    const text = `${row.name} ${row.description} ${row.authors} ${row.journal} ${row.published}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export type SortKey = "name" | "published" | "t_in_sample" | "paper_t" | "kept_before" | "kept_after";

/** Sorted copy. Missing values always go last, whichever the direction. */
export function sortRows(rows: SignalRow[], key: SortKey, descending: boolean): SignalRow[] {
  const sign = descending ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === null) return y === null ? 0 : 1;
    if (y === null) return -1;
    if (typeof x === "string" && typeof y === "string") return sign * x.localeCompare(y);
    return sign * ((x as number) - (y as number));
  });
}

/** Each month's growth of $1, with its date as a fraction of a year (2001.5 is mid 2001). */
export function growthPoints(growth: Growth): { year: number; value: number }[] {
  const [startYear, startMonth] = growth.first.split("-").map(Number) as [number, number];
  return growth.values.map((value, i) => ({ year: startYear + (startMonth - 1 + i + 1) / 12, value }));
}

/** A centred three-year average of a group's yearly results, each year
 *  weighted by its signal-days. The ends use the years there are. */
export function smoothYears(byYear: { year: number; mean: number; days: number }[]): { year: number; mean: number }[] {
  return byYear.map(({ year }) => {
    const near = byYear.filter((b) => Math.abs(b.year - year) <= 1);
    const days = near.reduce((n, b) => n + b.days, 0);
    return { year, mean: near.reduce((sum, b) => sum + b.mean * b.days, 0) / days };
  });
}
