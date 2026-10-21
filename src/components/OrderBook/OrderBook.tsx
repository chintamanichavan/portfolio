import { useEffect, useRef, useState, useCallback } from "react";
import { loadFactory, toNum, vectorToArray } from "../../lib/rtrade";
import type { Engine, RtradeModule } from "../../lib/rtrade";
import styles from "./OrderBook.module.css";

// ─── Constants ────────────────────────────────────────────────────────

const TICK_INTERVAL_MS    = 250;
const REFERENCE_TICKS     = 10_000;
const DEPTH               = 8;
const CIRCUIT_WARN_PCT    = 0.3;
const CIRCUIT_TRIGGER_PCT = 0.6;
const LATENCY_BUFFER_SIZE = 500;
const DEFAULT_SEED        = 0xC0FFEE;

type Scenario = "Normal" | "NewsShock" | "FlashCrash";
const SCENARIOS: Scenario[] = ["Normal", "NewsShock", "FlashCrash"];

interface UiLevel { id: string; price: number; qty: number; }
interface UiTrade { price: number; qty: number; ts: number; }
interface UiMetrics { p50: number; p95: number; p99: number; matched: number; volume: number; samples: number; }
interface UiState {
  mid: number; bids: UiLevel[]; asks: UiLevel[]; trades: UiTrade[];
  metrics: UiMetrics; circuit: "NORMAL" | "WARNING" | "TRIGGERED"; flash: "up" | "down" | null;
}

function initialUi(): UiState {
  return {
    mid: REFERENCE_TICKS, bids: [], asks: [], trades: [],
    metrics: { p50: 0, p95: 0, p99: 0, matched: 0, volume: 0, samples: 0 },
    circuit: "NORMAL", flash: null,
  };
}

function percentile(sorted: number[], pct: number): number {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * pct))] ?? 0;
}

// ─── Component ────────────────────────────────────────────────────────

export function OrderBook() {
  const [seed, setSeed]         = useState<number>(DEFAULT_SEED);
  const [scenario, setScenario] = useState<Scenario>("Normal");
  const [running, setRunning]   = useState(false);
  const [ui, setUi]             = useState<UiState>(initialUi);
  const [status, setStatus]     = useState<"loading" | "ready" | "error">("loading");
  const [errMsg, setErrMsg]     = useState<string>("");

  const moduleRef     = useRef<RtradeModule | null>(null);
  const engineRef     = useRef<Engine | null>(null);
  const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latenciesRef  = useRef<number[]>([]);
  const tradesSeenRef = useRef<number>(0);
  const prevMidRef    = useRef<number>(REFERENCE_TICKS);

  // Load the factory (once across mounts) and instantiate one module.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const factory = await loadFactory();
        if (cancelled) return;
        const mod = await factory({ locateFile: (p) => "/" + p });
        if (cancelled) return;
        moduleRef.current = mod;
        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setErrMsg(err instanceof Error ? err.message : String(err));
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      if (intervalRef.current)   clearInterval(intervalRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (engineRef.current) {
        try { engineRef.current.delete(); } catch { /* already deleted */ }
        engineRef.current = null;
      }
    };
  }, []);

  // Auto-clear price-flash 300ms after each trade.
  useEffect(() => {
    if (ui.flash === null) return;
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => {
      setUi(s => s.flash === null ? s : { ...s, flash: null });
      flashTimerRef.current = null;
    }, 300);
    return () => {
      if (flashTimerRef.current) { clearTimeout(flashTimerRef.current); flashTimerRef.current = null; }
    };
  }, [ui.flash]);

  const renderFromEngine = useCallback((engine: Engine, lastTradePrice: number | null): UiState => {
    const bidsRaw = vectorToArray(engine.bid_levels(DEPTH));
    const asksRaw = vectorToArray(engine.ask_levels(DEPTH));
    const bids = bidsRaw.map((l, i) => ({
      id: `b-${toNum(l.price_ticks)}-${i}`,
      price: toNum(l.price_ticks),
      qty:   toNum(l.total_qty),
    }));
    const asks = asksRaw.map((l, i) => ({
      id: `a-${toNum(l.price_ticks)}-${i}`,
      price: toNum(l.price_ticks),
      qty:   toNum(l.total_qty),
    }));
    const ref = toNum(engine.sim_reference_ticks());
    const newMid = lastTradePrice ?? ref;
    const sorted = [...latenciesRef.current].sort((a, b) => a - b);
    const c = engine.circuit_state();
    const flash: UiState["flash"] = lastTradePrice === null
      ? null
      : lastTradePrice >= prevMidRef.current ? "up" : "down";
    prevMidRef.current = newMid;
    return {
      mid: newMid, bids, asks, trades: [],
      metrics: {
        p50:     +percentile(sorted, 0.50).toFixed(3),
        p95:     +percentile(sorted, 0.95).toFixed(3),
        p99:     +percentile(sorted, 0.99).toFixed(3),
        matched: toNum(engine.telemetry_trades()),
        volume:  Math.floor(toNum(engine.telemetry_trade_volume()) / 1000),
        samples: latenciesRef.current.length,
      },
      circuit: c === 0 ? "NORMAL" : c === 1 ? "WARNING" : "TRIGGERED",
      flash,
    };
  }, []);

  const tick = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    let dt = 0;
    let tradesNow = 0;
    let lastPrice: number | null = null;
    try {
      const t0 = performance.now();
      engine.sim_step();
      dt = performance.now() - t0;

      tradesNow = toNum(engine.telemetry_trades());
      if (tradesNow > tradesSeenRef.current) {
        const bb = toNum(engine.best_bid_ticks());
        const ba = toNum(engine.best_ask_ticks());
        lastPrice = (bb > 0 && ba > 0) ? Math.floor((bb + ba) / 2) : toNum(engine.sim_reference_ticks());
        tradesSeenRef.current = tradesNow;
      }
    } catch (err) {
      // The WASM engine aborted (C++ assert, OOM, etc.). Stop the loop and surface.
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
      setRunning(false);
      setErrMsg(`engine.sim_step() threw: ${err instanceof Error ? err.message : String(err)}`);
      setStatus("error");
      return;
    }

    latenciesRef.current.push(dt);
    if (latenciesRef.current.length > LATENCY_BUFFER_SIZE) latenciesRef.current.shift();

    setUi(prev => {
      let next: UiState;
      try {
        next = renderFromEngine(engine, lastPrice);
      } catch (err) {
        if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
        setRunning(false);
        setErrMsg(`engine read threw: ${err instanceof Error ? err.message : String(err)}`);
        setStatus("error");
        return prev;
      }
      next.trades = lastPrice !== null
        ? [{ price: lastPrice, qty: 0, ts: Date.now() }, ...prev.trades.slice(0, 5)]
        : prev.trades;
      if (next.circuit === "TRIGGERED" && intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setRunning(false);
      }
      return next;
    });
  }, [renderFromEngine]);

  const start = useCallback(() => {
    const mod = moduleRef.current;
    if (!mod) { setErrMsg("WASM module not loaded yet"); setStatus("error"); return; }

    if (intervalRef.current) clearInterval(intervalRef.current);
    if (engineRef.current) {
      try { engineRef.current.delete(); } catch { /* already deleted */ }
      engineRef.current = null;
    }

    const eng = new mod.Engine();
    eng.configure_circuit_breaker(CIRCUIT_WARN_PCT, CIRCUIT_TRIGGER_PCT, REFERENCE_TICKS);
    eng.configure_simulator(seed, REFERENCE_TICKS, 2.0, 0.05, SCENARIOS.indexOf(scenario));
    engineRef.current = eng;

    latenciesRef.current = [];
    tradesSeenRef.current = 0;
    prevMidRef.current = REFERENCE_TICKS;
    setUi(initialUi());

    intervalRef.current = setInterval(tick, TICK_INTERVAL_MS);
    setRunning(true);
  }, [seed, scenario, tick]);

  const stop = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setRunning(false);
  }, []);

  const reseed = useCallback(() => {
    setSeed(((Math.random() * 0xFFFFFFFF) | 0) >>> 0);
  }, []);

  // ─── Render ──────────────────────────────────────────────────────────

  const { mid, bids, asks, trades, metrics, circuit, flash } = ui;
  const spread    = asks[0] && bids[0] ? (asks[0].price - bids[0].price) : 0;
  const lastTrade = trades[0];
  const maxQty    = Math.max(...bids.map(o => o.qty), ...asks.map(o => o.qty), 1);

  if (status === "error") {
    return (
      <div className={styles.root} style={{ padding: 20 }}>
        <div style={{ color: "#f87171", fontWeight: 600, marginBottom: 8 }}>WASM engine failed to load.</div>
        <div style={{ color: "rgba(255,255,255,0.65)", fontFamily: "monospace", fontSize: "0.85rem" }}>
          {errMsg || "Unknown error"}
        </div>
        <div style={{ color: "rgba(255,255,255,0.4)", marginTop: 12, fontSize: "0.8rem" }}>
          Check the browser console for details. Expected files at <code>/rtrade.js</code> and <code>/rtrade.wasm</code>.
        </div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className={styles.root} style={{ padding: 20, color: "rgba(255,255,255,0.55)" }}>
        Loading C++ engine (WASM)…
      </div>
    );
  }

  return (
    <div className={styles.root}>
      {/* Status bar */}
      <div className={styles.statusBar}>
        <div className={styles.statusLeft}>
          <span className={styles.simBadge} title="C++23 engine compiled to WebAssembly, running in your browser tab.">
            ENGINE · C++23 → WASM
          </span>
          <span className={`${styles.circuitBadge} ${styles[`circuit_${circuit}`]}`}>
            <span className={styles.circuitDot} />
            CIRCUIT BREAKER: {circuit}
          </span>
          <span className={styles.simBadge} title="RNG seed. Same seed → bit-for-bit same run.">
            SEED: 0x{seed.toString(16).toUpperCase().padStart(8, "0")}
            <button
              type="button"
              onClick={reseed}
              disabled={running}
              aria-label="Generate a new RNG seed"
              style={{ background: "none", border: "none", color: "inherit", cursor: running ? "not-allowed" : "pointer", marginLeft: 8, fontSize: "inherit", padding: 0, opacity: running ? 0.4 : 1 }}
            >
              ↻
            </button>
          </span>
          <select
            value={scenario}
            disabled={running}
            onChange={(e) => setScenario(e.target.value as Scenario)}
            aria-label="Simulator scenario"
            style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 0, padding: "4px 8px", fontSize: "0.62rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase" }}
          >
            {SCENARIOS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className={styles.statusRight}>
          <span className={styles.stat}>
            <span className={styles.statLabel}>MATCHED</span>
            <span className={styles.statVal}>{metrics.matched.toLocaleString()} trades</span>
          </span>
          <span className={styles.stat}>
            <span className={styles.statLabel}>VOLUME</span>
            <span className={styles.statVal}>{(metrics.volume / 1000).toFixed(1)}M ticks</span>
          </span>
          <button
            className={`${styles.runBtn} ${running ? styles.runBtnStop : ""}`}
            onClick={running ? stop : start}
            aria-label={running ? "Stop engine" : "Start engine"}
          >
            {running ? "■ Stop" : "▶ Start Engine"}
          </button>
        </div>
      </div>

      {/* Order book */}
      <div className={styles.bookWrap}>
        <div className={styles.side}>
          <div className={styles.sideHeader}>
            <span>Price (ticks)</span><span>Qty</span>
          </div>
          {bids.map((o, i) => (
            <div key={o.id} className={`${styles.row} ${styles.rowBid} ${i === 0 ? styles.rowTop : ""}`}>
              <div className={styles.depthBar} style={{ width: `${(o.qty / maxQty) * 100}%`, background: "rgba(74,222,128,0.12)" }} />
              <span className={styles.bidPrice}>{o.price}</span>
              <span className={styles.qty}>{o.qty}</span>
            </div>
          ))}
        </div>

        <div className={styles.midPanel}>
          <div className={`${styles.lastPrice} ${flash ? styles[`flash_${flash}`] : ""}`}>
            {lastTrade ? lastTrade.price : mid}
          </div>
          <div className={styles.spread}>Spread {spread}</div>
          <div className={styles.tradeLog}>
            {trades.map((t, i) => (
              <div key={t.ts} className={styles.tradeRow} style={{ opacity: 1 - i * 0.18 }}>
                <span className={styles.tradePrice}>{t.price}</span>
                <span className={styles.tradeQty}>{t.qty || "·"}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.side}>
          <div className={styles.sideHeader}>
            <span>Price (ticks)</span><span>Qty</span>
          </div>
          {asks.map((o, i) => (
            <div key={o.id} className={`${styles.row} ${styles.rowAsk} ${i === 0 ? styles.rowTop : ""}`}>
              <div className={styles.depthBar} style={{ width: `${(o.qty / maxQty) * 100}%`, background: "rgba(248,113,113,0.12)" }} />
              <span className={styles.askPrice}>{o.price}</span>
              <span className={styles.qty}>{o.qty}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.latencyBar}>
        <span
          className={styles.latLabel}
          title="performance.now() delta around engine.sim_step() — one OU price update plus several order submissions through the C++23 LOB."
        >
          SIM_STEP DT
        </span>
        {[["P50", metrics.p50], ["P95", metrics.p95], ["P99", metrics.p99]].map(([label, val]) => (
          <span key={label as string} className={styles.latStat}>
            <span className={styles.latKey}>{label}</span>
            <span className={`${styles.latVal} ${Number(val) > 0.8 ? styles.latWarn : ""}`}>
              {Number(val).toFixed(3)} ms
            </span>
          </span>
        ))}
        <span className={styles.latStat}>
          <span className={styles.latKey}>N</span>
          <span className={styles.latVal}>{metrics.samples}</span>
        </span>
        {circuit === "TRIGGERED" && (
          <span className={styles.circuitMsg}>
            ⚡ Circuit breaker triggered — engine paused. Reset to resume.
          </span>
        )}
      </div>
    </div>
  );
}
