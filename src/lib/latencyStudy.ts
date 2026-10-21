// The latency study's results, as each project's bench/export.py writes them:
// the Order Matching Engine (~/code/order-matching-engine) and the Market Data
// Feed Handler (~/code/market-data-feed-handler). Also the small sums the page
// does with them. Each stage was run three times; the page shows the middle
// run's value and the range over all three.

import study from "../data/latency-study.json";
import feedStudy from "../data/feed-latency-study.json";

export type Stat = "p50" | "p90" | "p99" | "p99_9" | "p99_99" | "max";
export type Op = "add" | "cross" | "cancel" | "modify";

export interface Run {
  all: Record<Stat, number>;
  by_op: Record<Op, { p50: number; p99: number; p99_9: number }>;
  allocations_per_call: number;
  trims: number;
  slowest: { calls: number; with_trim: number; with_any_allocation: number; with_trades: number } & Record<Op, number>;
  busy_loop?: Record<Stat, number>;
  calls_over_5us?: { engine: number; busy_loop: number };
}

export interface Stage {
  key: string;
  label: string;
  change: string;
  runs: Run[];
}

export interface Study {
  machine: string;
  calls_per_run: number;
  stages: Stage[];
  spread_test: Record<"ticks_10" | "ticks_100", Record<"cancel" | "modify", { p50: number; p99: number; p99_9: number }>>;
}

export const STUDY = study as Study;

// ─── The feed handler ────────────────────────────────────────────────

export type FeedKind = "applied" | "duplicate" | "snapshot_ignored" | "recovering" | "gap_declared" | "cycle_completed" | "all";

export interface FeedRun {
  latency_ns: Record<FeedKind, { calls: number; p50: number; p99: number; p99_9: number; max: number }>;
  busy_loop_max: number;
  calls_over_5us: { handler: number; busy_loop: number };
  slowest_0_1_percent: { threshold_ns: number; calls: number } & Record<Exclude<FeedKind, "all">, number>;
  slowest_10: { ns: number; kind: FeedKind; replayed: number }[];
  allocations_per_call: number;
  gaps: number;
  datagrams: number;
}

export interface FeedStage {
  key: string;
  label: string;
  change: string;
  runs: FeedRun[];
}

interface CallBefore {
  calls: number;
  p50: number;
  p99: number;
  p99_9: number;
}

export interface FeedStudy {
  instruments: number;
  incremental_packets: number;
  stages: FeedStage[];
  table_test: Record<"4096" | "256", { gap_declared: number; cycle_completed: number }>;
  warm_test: { all: { p50: number; p99: number; p99_9: number } };
  call_before: Record<"cold" | "warm", Partial<Record<"duplicate" | "snapshot_ignored", CallBefore>>>;
}

export const FEED_STUDY = feedStudy as FeedStudy;

/** Before and after the feed handler's one fix. */
export function feedStagesOf(study: FeedStudy): [FeedStage, FeedStage] {
  const [before, fix1] = study.stages;
  if (!before || !fix1) throw new Error("the feed study needs two stages");
  return [before, fix1];
}

/** The first run of any stage, for numbers that are the same in every run. */
export function firstOf<R>(runs: R[]): R {
  const run = runs[0];
  if (run === undefined) throw new Error("a stage with no runs");
  return run;
}

export interface Spread {
  low: number;
  mid: number;
  high: number;
}

/** The lowest, middle and highest of a value over a stage's runs. */
export function spread<R>(runs: R[], pick: (run: R) => number): Spread {
  const values = runs.map(pick).sort((a, b) => a - b);
  const [low, mid, high] = [values[0], values[Math.floor(values.length / 2)], values[values.length - 1]];
  if (low === undefined || mid === undefined || high === undefined) throw new Error("a stage with no runs");
  return { low, mid, high };
}

/** The five stages in order: before, then after each fix. */
export function stagesOf(study: Study): [Stage, Stage, Stage, Stage, Stage] {
  const [before, fix1, fix2, fix3, fix4] = study.stages;
  if (!before || !fix1 || !fix2 || !fix3 || !fix4) throw new Error("the study needs five stages");
  return [before, fix1, fix2, fix3, fix4];
}

/** A stage's first run, for numbers that are the same in every run (allocations, trims). */
export function firstRun(stage: Stage): Run {
  const run = stage.runs[0];
  if (!run) throw new Error(`stage ${stage.key} has no runs`);
  return run;
}

/** A time in nanoseconds, in the unit a reader would use: 310 ns, 7.4 µs, 113 µs. */
export function formatNs(ns: number): string {
  if (ns < 1000) return `${Math.round(ns)} ns`;
  if (ns < 10_000) return `${(ns / 1000).toFixed(1)} µs`;
  return `${Math.round(ns / 1000)} µs`;
}

/** A range over runs, written once when the runs agree: "80 ns", "6.7–7.7 µs". */
export function formatRange({ low, high }: Spread): string {
  if (formatNs(low) === formatNs(high)) return formatNs(low);
  const [a, b] = [formatNs(low), formatNs(high)];
  const unit = (s: string) => s.split(" ")[1];
  return unit(a) === unit(b) ? `${a.split(" ")[0]}–${b}` : `${a}–${b}`;
}

/** Where a time sits on a log scale from `from` to `to` nanoseconds, as a share of the height. */
export function logShare(ns: number, from: number, to: number): number {
  const clamped = Math.min(to, Math.max(from, ns));
  return (Math.log10(clamped) - Math.log10(from)) / (Math.log10(to) - Math.log10(from));
}

/** How many times smaller `after` is than `before`, to one place below 10. */
export function timesFaster(before: number, after: number): string {
  const ratio = before / after;
  return ratio < 10 ? ratio.toFixed(1) : String(Math.round(ratio));
}
