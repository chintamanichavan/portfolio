import { describe, expect, it } from "vitest";
import { FEED_STUDY, STUDY, feedStagesOf, firstOf, firstRun, formatNs, formatRange, logShare, spread, stagesOf, timesFaster } from "./latencyStudy";
import type { Run } from "./latencyStudy";

const run = (p99_9: number): Run => ({ all: { p99_9 } } as unknown as Run);

describe("spread", () => {
  it("refuses a stage with no runs", () => {
    expect(() => spread<Run>([], (r) => r.all.p50)).toThrow();
  });
});

describe("formatNs", () => {
  it("keeps nanoseconds below a microsecond", () => {
    expect(formatNs(310)).toBe("310 ns");
    expect(formatNs(999.4)).toBe("999 ns");
  });
  it("gives one place between 1 and 10 µs, none above", () => {
    expect(formatNs(7393)).toBe("7.4 µs");
    expect(formatNs(112_692)).toBe("113 µs");
  });
});

describe("spread and formatRange", () => {
  it("find the low, middle and high run", () => {
    expect(spread([run(7664), run(6672), run(7393)], (r) => r.all.p99_9)).toEqual({ low: 6672, mid: 7393, high: 7664 });
  });
  it("write one number when the runs agree once rounded", () => {
    expect(formatRange({ low: 80, mid: 80, high: 80 })).toBe("80 ns");
    expect(formatRange({ low: 310, mid: 310, high: 310.4 })).toBe("310 ns");
  });
  it("share the unit when both ends use it, and not otherwise", () => {
    expect(formatRange({ low: 6672, mid: 7393, high: 7664 })).toBe("6.7–7.7 µs");
    expect(formatRange({ low: 541, mid: 551, high: 1402 })).toBe("541 ns–1.4 µs");
  });
});

describe("logShare", () => {
  it("places each decade an equal step apart", () => {
    expect(logShare(100, 100, 100_000)).toBe(0);
    expect(logShare(1000, 100, 100_000)).toBeCloseTo(1 / 3);
    expect(logShare(100_000, 100, 100_000)).toBe(1);
  });
  it("clamps values off the scale", () => {
    expect(logShare(10, 100, 100_000)).toBe(0);
    expect(logShare(1e9, 100, 100_000)).toBe(1);
  });
});

describe("timesFaster", () => {
  it("rounds big ratios and keeps one place for small ones", () => {
    expect(timesFaster(7393, 310)).toBe("24");
    expect(timesFaster(541, 310)).toBe("1.7");
  });
});

describe("the exported study", () => {
  it("has five stages of three runs each", () => {
    expect(STUDY.stages.map((s) => s.label)).toEqual(["Before", "Fix 1", "Fix 2", "Fix 3", "Fix 4"]);
    for (const stage of STUDY.stages) expect(stage.runs).toHaveLength(3);
  });
  it("gives every run of a stage the same allocation count, so one run speaks for all", () => {
    for (const stage of STUDY.stages) {
      for (const r of stage.runs) expect(r.allocations_per_call).toBe(firstRun(stage).allocations_per_call);
    }
  });
  it("shows the tail falling and allocation gone by the end", () => {
    const [before, , , , after] = stagesOf(STUDY);
    expect(spread(after.runs, (r) => r.all.p99_9).high).toBeLessThan(spread(before.runs, (r) => r.all.p99_9).low);
    expect(after.runs.every((r) => r.allocations_per_call === 0)).toBe(true);
  });
  it("timed the engine-free control loop in the final runs", () => {
    expect(stagesOf(STUDY)[4].runs.every((r) => r.busy_loop && r.calls_over_5us)).toBe(true);
  });
});

describe("the exported feed handler study", () => {
  it("has a before and an after of three runs each, with no allocations", () => {
    const stages = feedStagesOf(FEED_STUDY);
    for (const stage of stages) {
      expect(stage.runs).toHaveLength(3);
      for (const r of stage.runs) expect(r.allocations_per_call).toBe(0);
    }
  });
  it("makes declaring a gap at least ten times faster", () => {
    const [before, after] = feedStagesOf(FEED_STUDY);
    const gap = (runs: typeof before.runs) => spread(runs, (r) => r.latency_ns.gap_declared.p50);
    expect(gap(after.runs).high * 10).toBeLessThan(gap(before.runs).low);
  });
  it("finds updates after a snapshot slower only while packets are cold", () => {
    const { cold, warm } = FEED_STUDY.call_before;
    expect(cold.snapshot_ignored!.p50).toBeGreaterThan(cold.duplicate!.p50);
    expect(warm.snapshot_ignored!.p50).toBeLessThanOrEqual(warm.duplicate!.p50);
  });
});

describe("firstOf", () => {
  it("returns the first run and refuses none", () => {
    expect(firstOf([3, 4])).toBe(3);
    expect(() => firstOf([])).toThrow();
  });
});
