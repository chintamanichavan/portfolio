// A signal search, run for real in the browser.
//
// Ten years of daily returns are simulated, with one real signal hidden in
// them. Then a batch of candidate signals is tested against those returns,
// one after another: every candidate but one is pure noise. Each test gives a
// t-statistic. If a candidate has no real edge, theory says its t-statistic is
// drawn from a standard bell curve, so the experiment has a prediction to
// measure against before a single candidate is tried.

export const DAYS = 2520;            // ten years of trading days
export const CANDIDATES = 400;
/** How strongly the real signal predicts the next day's return (a correlation). */
export const REAL_EDGE = 0.11;
/** The usual "significant" line for a single test. */
export const NAIVE_LINE = 2;

/** The t-statistic pure luck reaches once in `tries` tries, for a one-sided test at 5%. */
export function luckLimit(tries: number): number {
  return normalQuantile(1 - 0.05 / tries);
}

export interface Search {
  /** The candidates' t-statistics, in the order they are tested. */
  t: number[];
  /** Which candidate is the real signal. */
  real: number;
}

/** Runs the whole search. `seed` makes it repeatable. */
export function runSearch(seed: number): Search {
  const random = gaussians(seed);
  const signal = Array.from({ length: DAYS }, random);
  // Returns: a small part follows the real signal, the rest is noise.
  const noise = Math.sqrt(1 - REAL_EDGE * REAL_EDGE);
  const returns = signal.map((s) => REAL_EDGE * s + noise * random());

  // The real signal is tried somewhere in the second half, so the search has
  // time to show what luck alone looks like first.
  const real = Math.floor(CANDIDATES * (0.5 + 0.4 * uniform(seed + 1)));
  const t = Array.from({ length: CANDIDATES }, (_, k) => {
    const candidate = k === real ? signal : Array.from({ length: DAYS }, random);
    return tStatistic(candidate, returns);
  });
  return { t, real };
}

/** The t-statistic of the correlation between two series of equal length. */
export function tStatistic(x: number[], y: number[]): number {
  const n = x.length;
  let mx = 0, my = 0;
  for (let i = 0; i < n; i++) { mx += x[i]!; my += y[i]!; }
  mx /= n; my /= n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i]! - mx, dy = y[i]! - my;
    sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
  }
  const r = sxy / Math.sqrt(sxx * syy);
  return (r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r);
}

/** The standard bell curve's height at `t`. */
export function bell(t: number): number {
  return Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
}

/** The share of the standard bell curve beyond `t`. */
export function tail(t: number): number {
  return 0.5 * erfc(t / Math.SQRT2);
}

// ─── Numbers from a seed ────────────────────────────────────────────────

/** A repeatable uniform number in [0, 1) from a seed (mulberry32). */
function uniform(seed: number): number {
  return mulberry32(seed)();
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal numbers from a seed, by the Box-Muller method. */
function gaussians(seed: number): () => number {
  const next = mulberry32(seed);
  let spare: number | null = null;
  return () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    const u = 1 - next(), v = next();
    const radius = Math.sqrt(-2 * Math.log(u));
    spare = radius * Math.sin(2 * Math.PI * v);
    return radius * Math.cos(2 * Math.PI * v);
  };
}

// ─── The normal distribution ────────────────────────────────────────────

/** Complementary error function, accurate to about 1e-7 (Numerical Recipes, erfcc). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}

/** The t a standard normal stays under with probability `p`, by bisection on `tail`. */
function normalQuantile(p: number): number {
  let lo = -10, hi = 10;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (1 - tail(mid) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
