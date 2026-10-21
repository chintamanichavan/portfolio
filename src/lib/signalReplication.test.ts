import { describe, expect, it } from "vitest";
import { binT, growthPoints, normalDensity, percent, plusMinus, search, smoothYears, sortRows, tText } from "./signalReplication";
import type { SignalRow } from "./signalReplication";

const row = (over: Partial<SignalRow>): SignalRow => ({
  name: "BM", description: "Book to market", authors: "Rosenberg, Reid, Lanstein", journal: "JPM", published: 1985,
  sample: [1973, 1984], paper_t: 4.0, t_in_sample: 3.2, yearly_in_sample: 6, yearly_before: 4, yearly_after: 2,
  kept_before: 0.66, kept_after: 0.33, days_in_sample: 3000, days_before: 250, days_after: 9000, cleared: "t3", ...over,
});

describe("percent", () => {
  it("rounds a share to a whole percentage", () => {
    expect(percent(0.483)).toBe("48%");
    expect(percent(-0.2)).toBe("-20%");
  });
  it("shows a dash for anything missing", () => {
    expect(percent(null)).toBe("—");
    expect(percent(Number.NaN)).toBe("—");
  });
});

describe("plusMinus and tText", () => {
  it("turn a standard error on a share into points", () => {
    expect(plusMinus({ value: 0.48, standard_error: 0.081 })).toBe("± 8");
    expect(plusMinus({ value: 0.48, standard_error: null })).toBe("");
  });
  it("write a t-statistic to one place", () => {
    expect(tText(3.14159)).toBe("3.1");
    expect(tText(null)).toBe("—");
  });
});

describe("binT", () => {
  it("counts each signal once, in its own bin, by what it cleared", () => {
    const rows = [row({ t_in_sample: 3.2, cleared: "t3" }), row({ t_in_sample: 2.4, cleared: "t2" }), row({ t_in_sample: 2.6, cleared: "t2" })];
    const bins = binT(rows, 0, 4, 0.5);
    expect(bins).toHaveLength(8);
    expect(bins[4]!.counts).toEqual({ t3: 0, t2: 1, neither: 0 }); // 2.0 to 2.5
    expect(bins[5]!.counts).toEqual({ t3: 0, t2: 1, neither: 0 }); // 2.5 to 3.0
    expect(bins[6]!.counts).toEqual({ t3: 1, t2: 0, neither: 0 }); // 3.0 to 3.5
  });
  it("puts values past either end into the end bins, and skips missing ones", () => {
    const bins = binT([row({ t_in_sample: 40 }), row({ t_in_sample: -9, cleared: "neither" }), row({ t_in_sample: null })], 0, 4, 1);
    expect(bins[3]!.counts.t3).toBe(1);
    expect(bins[0]!.counts.neither).toBe(1);
    expect(bins.reduce((n, b) => n + b.counts.t3 + b.counts.t2 + b.counts.neither, 0)).toBe(2);
  });
});

describe("normalDensity", () => {
  it("peaks at zero and is symmetric", () => {
    expect(normalDensity(0)).toBeCloseTo(0.3989, 4);
    expect(normalDensity(2)).toBeCloseTo(normalDensity(-2), 12);
  });
});

describe("search", () => {
  const rows = [row({}), row({ name: "Mom12m", description: "Momentum (12 month)", authors: "Jegadeesh and Titman", published: 1993 })];
  it("matches every word, in any field, ignoring case", () => {
    expect(search(rows, "momentum titman").map((r) => r.name)).toEqual(["Mom12m"]);
    expect(search(rows, "1985").map((r) => r.name)).toEqual(["BM"]);
  });
  it("returns everything for an empty query", () => {
    expect(search(rows, "   ")).toHaveLength(2);
  });
});

describe("sortRows", () => {
  const rows = [row({ name: "A", kept_after: 0.5 }), row({ name: "B", kept_after: null }), row({ name: "C", kept_after: 0.9 })];
  it("sorts either way, with missing values always last", () => {
    expect(sortRows(rows, "kept_after", true).map((r) => r.name)).toEqual(["C", "A", "B"]);
    expect(sortRows(rows, "kept_after", false).map((r) => r.name)).toEqual(["A", "C", "B"]);
  });
  it("sorts names alphabetically, and leaves the original alone", () => {
    expect(sortRows(rows, "name", true).map((r) => r.name)).toEqual(["C", "B", "A"]);
    expect(rows.map((r) => r.name)).toEqual(["A", "B", "C"]);
  });
});

describe("growthPoints", () => {
  it("dates each month's value at the end of that month", () => {
    const points = growthPoints({ first: "2001-01", values: [1.01, 1.02, 1.0] });
    expect(points.map((p) => p.year)).toEqual([2001 + 1 / 12, 2001 + 2 / 12, 2001 + 3 / 12]);
    expect(points[1]!.value).toBe(1.02);
  });
});

describe("smoothYears", () => {
  it("averages each year with its neighbours, weighted by days", () => {
    const smooth = smoothYears([
      { year: 1, mean: 0.0, days: 100 },
      { year: 2, mean: 1.0, days: 100 },
      { year: 3, mean: 0.5, days: 200 },
    ]);
    expect(smooth.map((s) => s.year)).toEqual([1, 2, 3]);
    expect(smooth[0]!.mean).toBeCloseTo(0.5, 12); // years 1-2
    expect(smooth[1]!.mean).toBeCloseTo((0 + 100 + 100) / 400, 12); // years 1-3
    expect(smooth[2]!.mean).toBeCloseTo((100 + 100) / 300, 12); // years 2-3
  });
});
