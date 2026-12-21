import { useEffect, useRef, useState } from "react";
import { CANDIDATES, NAIVE_LINE, bell, luckLimit, runSearch, tail } from "../../lib/signals";
import styles from "./SignalSearch.module.css";

/*
 * A search for a trading signal, run for real as the reader watches. Candidate
 * signals are tested one at a time; each lands as a bar in the histogram of
 * t-statistics. The dashed curve is what luck alone would give. Most candidates
 * fall under it. Clearing t = 2 is common luck; only a candidate past the line
 * set for this many tries counts as found.
 */

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SECONDS_PER_CANDIDATE = 0.0175;  // seven seconds for the whole search
const EASE = 9;                      // how fast bars rise to their count, per second
const PULSE_SECONDS = 0.9;           // the ring that marks a find
const FROM = -4, TO = 7;             // t-statistics drawn along the axis
const BIN = 0.25;

const PAPER = "#f3f5fa", INK = "#0f1b3d", SOFT = "#5b678a", SIGNAL = "#e8520a";

interface Reading {
  tried: number;
  pastNaive: number;
  found: number;
}

export function SignalSearch() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const limit = luckLimit(CANDIDATES);
  const [reading, setReading] = useState<Reading>({ tried: 0, pastNaive: 0, found: 0 });
  const [run, setRun] = useState(0);  // each new run draws a new market

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const bins = Math.round((TO - FROM) / BIN);
    const counts = new Array<number>(bins).fill(0);
    const shown = new Array<number>(bins).fill(0);  // bar heights on screen, easing toward counts
    const foundAt = new Map<number, number>();      // when each find was made, for its ring
    let search: ReturnType<typeof runSearch> | null = null;
    let tried = 0, elapsed = 0, settled = false, last = 0, frame = 0, visible = true;

    const draw = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(width * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const floor = height * 0.84, top = height * 0.1;
      const x = (t: number) => ((t - FROM) / (TO - FROM)) * width;
      // Room for the curve's peak or the tallest bar, whichever is higher.
      const most = Math.max(CANDIDATES * BIN * bell(0) * 1.18, Math.max(...shown) * 1.08);
      const y = (count: number) => floor - (count / most) * (floor - top);
      const label = `500 ${Math.max(10, Math.min(12, width * 0.02))}px "IBM Plex Mono", ui-monospace, monospace`;

      // The two lines: where single-test "significance" starts, and where luck
      // runs out for this many tries.
      const line = (t: number, colour: string, dash: number[], ...text: string[]) => {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 1;
        ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(x(t), top - 6);
        ctx.lineTo(x(t), floor);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = colour;
        ctx.font = label;
        ctx.textAlign = "left";
        text.forEach((row, i) => ctx.fillText(row, x(t) + 5, top + 4 + i * 15));
      };
      line(NAIVE_LINE, SOFT, [2, 3], "t = 2");
      line(limit, INK, [], `t = ${limit.toFixed(1)}`, `${CANDIDATES} tries`);

      // Measured: one bar per quarter of a t, counting the candidates tried.
      ctx.lineWidth = 1;
      const step = width / bins;
      for (let i = 0; i < bins; i++) {
        const count = shown[i] ?? 0;
        if (count < 0.02) continue;
        const barTop = y(count);
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.fillRect(i * step + 1, barTop, step - 2, floor - barTop);
        ctx.strokeRect(i * step + 1, barTop, step - 2, floor - barTop);
      }

      // Predicted: what the candidates tried so far would give if every one were luck.
      const scale = Math.max(tried, 1) * BIN;
      ctx.beginPath();
      for (let px = 0; px <= width; px += 2) {
        const t = FROM + (px / width) * (TO - FROM);
        if (px === 0) ctx.moveTo(px, y(scale * bell(t))); else ctx.lineTo(px, y(scale * bell(t)));
      }
      ctx.setLineDash([7, 4]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = SIGNAL;
      ctx.stroke();
      ctx.setLineDash([]);

      // A find: marked where it landed, past the limit. Once the search is
      // over, the answer is shown: which find was the real signal, and which
      // (if any) was luck that cleared the bar anyway.
      if (search) {
        const done = tried >= CANDIDATES;
        for (let k = 0; k < tried; k++) {
          const t = search.t[k]!;
          if (t <= limit || t > TO) continue;
          const real = k === search.real;
          const colour = done && !real ? SOFT : SIGNAL;
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.arc(x(t), floor - Math.max(10, height * 0.05), Math.max(4.5, width * 0.012), 0, Math.PI * 2);
          ctx.fill();
          const age = (elapsed - (foundAt.get(k) ?? -Infinity)) / PULSE_SECONDS;
          if (age < 1) {
            ctx.globalAlpha = 1 - age;
            ctx.strokeStyle = colour;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x(t), floor - Math.max(10, height * 0.05), 5 + age * width * 0.07, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.font = label;
          // Centred over the dot, but never across the line it cleared.
          const name = !done ? "found" : real ? "real signal" : "luck";
          ctx.textAlign = "left";
          const left = Math.max(x(limit) + 6, x(t) - ctx.measureText(name).width / 2);
          ctx.fillText(name, left, floor - Math.max(22, height * 0.1));
        }
      }

      // The t axis.
      ctx.strokeStyle = SOFT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, floor);
      ctx.lineTo(width, floor);
      ctx.stroke();
      ctx.fillStyle = SOFT;
      ctx.font = label;
      ctx.textAlign = "center";
      for (const t of [-2, 0, 2, 4, 6]) ctx.fillText(String(t), x(t), floor + Math.max(12, height * 0.075));
      ctx.textAlign = "right";
      ctx.fillText("t", width - 2, floor + Math.max(12, height * 0.075));
    };

    /** Tests candidates up to `upTo`, adding each to the histogram. */
    const testUpTo = (upTo: number) => {
      if (!search) return;
      for (; tried < upTo; tried++) {
        const bin = Math.floor((search.t[tried]! - FROM) / BIN);
        if (bin >= 0 && bin < bins) counts[bin] = (counts[bin] ?? 0) + 1;
        if (search.t[tried]! > limit) foundAt.set(tried, elapsed);
      }
      const seen = search.t.slice(0, tried);
      setReading({ tried, pastNaive: seen.filter((t) => t > NAIVE_LINE).length, found: seen.filter((t) => t > limit).length });
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (!visible || document.hidden || settled) return;
      elapsed += dt;
      if (tried < CANDIDATES) testUpTo(Math.min(CANDIDATES, Math.floor(elapsed / SECONDS_PER_CANDIDATE)));
      const step = 1 - Math.exp(-EASE * dt);
      for (let i = 0; i < bins; i++) shown[i] = shown[i]! + (counts[i]! - shown[i]!) * step;
      // Keep drawing until the last bars and rings have come to rest.
      settled = elapsed > CANDIDATES * SECONDS_PER_CANDIDATE + 1.5;
      draw();
    };

    const watcher = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; });
    watcher.observe(canvas);
    draw();  // the axis and the lines, until the market is simulated

    // Simulating the market takes about 50 ms, so it waits for the first paint.
    const start = window.setTimeout(() => {
      search = runSearch(Math.floor(Math.random() * 2 ** 31));
      if (REDUCED_MOTION) {  // no animation: run the whole search and show the result
        testUpTo(CANDIDATES);
        counts.forEach((count, i) => { shown[i] = count; });
        foundAt.clear();
        draw();
        return;
      }
      frame = requestAnimationFrame(tick);
    }, 60);

    return () => {
      window.clearTimeout(start);
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [limit, run]);

  // What luck alone would put past each line, for the candidates tried so far.
  const luckPastNaive = reading.tried * tail(NAIVE_LINE);

  return (
    <div>
      <canvas
        ref={canvasRef}
        className={styles.plot}
        role="img"
        aria-label="A histogram of t-statistics from candidate trading signals, filling in under the bell curve luck alone would give, with one real signal standing out past the line set for 400 tries"
      />
      <p className={styles.reading}>
        <span>
          past t = 2: predicted <b>{luckPastNaive.toFixed(1)}</b> · measured <b>{reading.pastNaive}</b>
        </span>
        <span>
          found: <b>{reading.found}</b> of <b>{reading.tried}</b> tried
        </span>
        <button type="button" className={styles.again} onClick={() => setRun(run + 1)} disabled={reading.tried < CANDIDATES}>
          run again
        </button>
      </p>
    </div>
  );
}
