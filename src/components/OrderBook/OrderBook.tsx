import { useState, useEffect, useRef, useCallback } from "react";
import styles from "./OrderBook.module.css";

interface Order {
  id: string;
  price: number;
  qty: number;
  age: number;
}

interface Trade {
  price: number;
  qty: number;
  ts: number;
}

interface Metrics {
  p50: number;
  p95: number;
  p99: number;
  throughput: number;
  matched: number;
  volume: number;
}

type CircuitState = "NORMAL" | "WARNING" | "TRIGGERED";

const MID_PRICE = 42_150;
const DEPTH     = 8;
const TICK      = 0.25;

function rand(min: number, max: number) { return min + Math.random() * (max - min); }
function uid() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }

function makeOrder(side: "bid" | "ask", mid: number): Order {
  const offset = Math.floor(rand(0, DEPTH)) * TICK;
  const price  = side === "bid" ? mid - offset : mid + offset;
  return { id: uid(), price: +price.toFixed(2), qty: +rand(0.1, 3.0).toFixed(3), age: 0 };
}

function buildBook(mid: number): { bids: Order[]; asks: Order[] } {
  const bids: Order[] = [];
  const asks: Order[] = [];
  for (let i = 0; i < DEPTH; i++) {
    bids.push({ id: uid(), price: +(mid - i * TICK).toFixed(2), qty: +rand(0.1, 4).toFixed(3), age: 0 });
    asks.push({ id: uid(), price: +(mid + (i + 1) * TICK).toFixed(2), qty: +rand(0.1, 4).toFixed(3), age: 0 });
  }
  return { bids, asks };
}

function simulateLatency() {
  return +(rand(0.04, 0.18) * (1 + Math.random() * 0.5)).toFixed(3);
}

export function OrderBook() {
  const [running, setRunning]             = useState(false);
  const [mid, setMid]                     = useState(MID_PRICE);
  const [bids, setBids]                   = useState<Order[]>([]);
  const [asks, setAsks]                   = useState<Order[]>([]);
  const [recentTrades, setRecentTrades]   = useState<Trade[]>([]);
  const [metrics, setMetrics]             = useState<Metrics>({ p50: 0.09, p95: 0.31, p99: 0.74, throughput: 0, matched: 0, volume: 0 });
  const [circuit, setCircuit]             = useState<CircuitState>("NORMAL");
  const [flash, setFlash]                 = useState<"up" | "down" | null>(null);

  const latencies  = useRef<number[]>([]);
  const priceHist  = useRef<number[]>([MID_PRICE]);
  const matchCount = useRef(0);
  const volRef     = useRef(0);
  const ticks      = useRef(0);
  const interval   = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (interval.current) clearInterval(interval.current);
    interval.current = null;
    setRunning(false);
    setCircuit("NORMAL");
  }, []);

  const start = useCallback(() => {
    const { bids: b, asks: a } = buildBook(MID_PRICE);
    setBids(b); setAsks(a);
    setMid(MID_PRICE);
    setRecentTrades([]);
    setMetrics({ p50: 0, p95: 0, p99: 0, throughput: 0, matched: 0, volume: 0 });
    setCircuit("NORMAL");
    setFlash(null);
    latencies.current  = [];
    priceHist.current  = [MID_PRICE];
    matchCount.current = 0;
    volRef.current     = 0;
    ticks.current      = 0;

    interval.current = setInterval(() => {
      ticks.current += 1;

      setBids(prev => {
        setAsks(askPrev => {
          setMid(midPrev => {
            // ── price walk ──────────────────────────────────
            const drift = rand(-0.5, 0.5);
            const newMid = +(midPrev + drift * TICK).toFixed(2);
            priceHist.current.push(newMid);
            if (priceHist.current.length > 40) priceHist.current.shift();

            // circuit breaker: >0.4% move in last 20 ticks
            const oldest = priceHist.current[0] ?? newMid;
            const pctMove = Math.abs((newMid - oldest) / oldest) * 100;
            const nextCircuit: CircuitState =
              pctMove > 0.6 ? "TRIGGERED" : pctMove > 0.3 ? "WARNING" : "NORMAL";
            setCircuit(nextCircuit);
            if (nextCircuit === "TRIGGERED") { stop(); return newMid; }

            // ── inject new order ────────────────────────────
            const side = Math.random() > 0.5 ? "bid" : "ask";
            const incoming = makeOrder(side, newMid);
            const lat = simulateLatency();
            latencies.current.push(lat);
            if (latencies.current.length > 200) latencies.current.shift();

            // ── attempt match ───────────────────────────────
            let newBids = [...prev];
            let newAsks = [...askPrev];
            newBids.forEach(o => { o.age += 1; });
            newAsks.forEach(o => { o.age += 1; });

            // age out stale orders
            newBids = newBids.filter(o => o.age < 30);
            newAsks = newAsks.filter(o => o.age < 30);

            const topBid = newBids[0];
            const topAsk = newAsks[0];
            let traded = false;

            if (topBid && topAsk && topBid.price >= topAsk.price) {
              const tradeQty = Math.min(topBid.qty, topAsk.qty);
              const tradePrice = +(( topBid.price + topAsk.price) / 2).toFixed(2);
              matchCount.current += 1;
              volRef.current += tradePrice * tradeQty;
              traded = true;
              setFlash(tradePrice >= midPrev ? "up" : "down");
              setTimeout(() => setFlash(null), 300);

              setRecentTrades(t => [
                { price: tradePrice, qty: +tradeQty.toFixed(3), ts: Date.now() },
                ...t.slice(0, 5),
              ]);

              if (topBid.qty > tradeQty) {
                newBids[0] = { ...topBid, qty: +(topBid.qty - tradeQty).toFixed(3) };
              } else {
                newBids.shift();
              }
              if (topAsk.qty > tradeQty) {
                newAsks[0] = { ...topAsk, qty: +(topAsk.qty - tradeQty).toFixed(3) };
              } else {
                newAsks.shift();
              }
            }

            // add incoming order to book
            if (!traded) {
              if (side === "bid") {
                newBids.push(incoming);
                newBids.sort((a, b) => b.price - a.price);
              } else {
                newAsks.push(incoming);
                newAsks.sort((a, b) => a.price - b.price);
              }
            }

            // trim to DEPTH
            newBids = newBids.slice(0, DEPTH);
            newAsks = newAsks.slice(0, DEPTH);

            // ── update metrics ──────────────────────────────
            if (ticks.current % 5 === 0) {
              const sorted = [...latencies.current].sort((a, b) => a - b);
              const p = (pct: number) => sorted[Math.floor(sorted.length * pct)] ?? 0;
              setMetrics({
                p50:        +p(0.50).toFixed(3),
                p95:        +p(0.95).toFixed(3),
                p99:        +p(0.99).toFixed(3),
                throughput: Math.round(latencies.current.length / (ticks.current * 0.25) * 10),
                matched:    matchCount.current,
                volume:     +volRef.current.toFixed(0),
              });
            }

            // update book state
            setBids(newBids);
            setAsks(newAsks);
            return newMid;
          });
          return askPrev; // inner setter — real update done above
        });
        return prev; // outer setter — real update done above
      });
    }, 250);

    setRunning(true);
  }, [stop]);

  useEffect(() => () => { if (interval.current) clearInterval(interval.current); }, []);

  const spread = asks[0] && bids[0] ? (asks[0].price! - bids[0].price!).toFixed(2) : "—";
  const lastTrade = recentTrades[0];
  const maxQty = Math.max(...bids.map(o => o.qty), ...asks.map(o => o.qty), 1);

  return (
    <div className={styles.root}>
      {/* Status bar */}
      <div className={styles.statusBar}>
        <div className={styles.statusLeft}>
          <span className={`${styles.circuitBadge} ${styles[`circuit_${circuit}`]}`}>
            <span className={styles.circuitDot} />
            CIRCUIT BREAKER: {circuit}
          </span>
        </div>
        <div className={styles.statusRight}>
          <span className={styles.stat}>
            <span className={styles.statLabel}>THROUGHPUT</span>
            <span className={styles.statVal}>{metrics.throughput.toLocaleString()} orders/s</span>
          </span>
          <span className={styles.stat}>
            <span className={styles.statLabel}>MATCHED</span>
            <span className={styles.statVal}>{metrics.matched.toLocaleString()} trades</span>
          </span>
          <span className={styles.stat}>
            <span className={styles.statLabel}>VOLUME</span>
            <span className={styles.statVal}>${(metrics.volume / 1000).toFixed(1)}k</span>
          </span>
          <button
            className={`${styles.runBtn} ${running ? styles.runBtnStop : ""}`}
            onClick={running ? stop : start}
          >
            {running ? "■ Stop" : "▶ Start Engine"}
          </button>
        </div>
      </div>

      {/* Order book */}
      <div className={styles.bookWrap}>
        {/* Bids */}
        <div className={styles.side}>
          <div className={styles.sideHeader}>
            <span>Price</span><span>Qty (BTC)</span>
          </div>
          {bids.map((o, i) => (
            <div key={o.id} className={`${styles.row} ${styles.rowBid} ${i === 0 ? styles.rowTop : ""}`}>
              <div className={styles.depthBar} style={{ width: `${(o.qty / maxQty) * 100}%`, background: "rgba(74,222,128,0.12)" }} />
              <span className={styles.bidPrice}>{o.price.toFixed(2)}</span>
              <span className={styles.qty}>{o.qty.toFixed(3)}</span>
            </div>
          ))}
        </div>

        {/* Mid price */}
        <div className={styles.midPanel}>
          <div className={`${styles.lastPrice} ${flash ? styles[`flash_${flash}`] : ""}`}>
            {lastTrade ? lastTrade.price.toFixed(2) : mid.toFixed(2)}
          </div>
          <div className={styles.spread}>Spread ${spread}</div>
          <div className={styles.tradeLog}>
            {recentTrades.map((t, i) => (
              <div key={t.ts} className={styles.tradeRow} style={{ opacity: 1 - i * 0.18 }}>
                <span className={styles.tradePrice}>{t.price.toFixed(2)}</span>
                <span className={styles.tradeQty}>{t.qty}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Asks */}
        <div className={styles.side}>
          <div className={styles.sideHeader}>
            <span>Price</span><span>Qty (BTC)</span>
          </div>
          {asks.map((o, i) => (
            <div key={o.id} className={`${styles.row} ${styles.rowAsk} ${i === 0 ? styles.rowTop : ""}`}>
              <div className={styles.depthBar} style={{ width: `${(o.qty / maxQty) * 100}%`, background: "rgba(248,113,113,0.12)" }} />
              <span className={styles.askPrice}>{o.price.toFixed(2)}</span>
              <span className={styles.qty}>{o.qty.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Latency metrics */}
      <div className={styles.latencyBar}>
        <span className={styles.latLabel}>LATENCY</span>
        {[["P50", metrics.p50], ["P95", metrics.p95], ["P99", metrics.p99]].map(([label, val]) => (
          <span key={label} className={styles.latStat}>
            <span className={styles.latKey}>{label}</span>
            <span className={`${styles.latVal} ${Number(val) > 0.8 ? styles.latWarn : ""}`}>
              {Number(val).toFixed(3)} ms
            </span>
          </span>
        ))}
        {circuit === "TRIGGERED" && (
          <span className={styles.circuitMsg}>
            ⚡ Circuit breaker triggered — engine paused. Reset to resume.
          </span>
        )}
      </div>
    </div>
  );
}
