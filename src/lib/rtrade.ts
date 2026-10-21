/**
 * The order matching engine, compiled from C++ to WebAssembly.
 * `public/rtrade.js` and `public/rtrade.wasm` are built from the
 * order-matching-engine repo; this file loads them and types their interface.
 */

export interface JsLevel {
  price_ticks: bigint;
  total_qty: bigint;
  order_count: number;  // uint32 → still Number
}

export interface VectorJs<T> {
  size(): number;
  get(i: number): T;
  delete(): void;
}

export interface Engine {
  submit_limit(id: number | bigint, side: number, price: number | bigint, qty: number | bigint, ts_ms: number, p: number): { delete(): void };
  submit_market(id: number | bigint, side: number, qty: number | bigint, ts_ms: number, p: number): { delete(): void };
  cancel_order(id: number | bigint, ts_ms: number): { delete(): void };
  configure_circuit_breaker(warn: number, trigger: number, ref: number | bigint): void;
  circuit_state(): number;
  resume_after_halt(): void;
  // int64 / uint64 returns come back as BigInt; size_t maps to bigint too.
  best_bid_ticks(): bigint;
  best_ask_ticks(): bigint;
  bid_levels(n: number): VectorJs<JsLevel>;
  ask_levels(n: number): VectorJs<JsLevel>;
  telemetry_submits_accepted(): bigint;
  telemetry_cancels_ack(): bigint;
  telemetry_trades(): bigint;
  telemetry_trade_volume(): bigint;
  configure_simulator(seed: number | bigint, ref: number | bigint, sigma: number, theta: number, scenario: number): void;
  sim_step(): bigint;
  sim_reference_ticks(): bigint;
  delete(): void;
}

export interface RtradeModule { Engine: new () => Engine; }
export type RtradeFactory = (opts: { locateFile: (p: string) => string }) => Promise<RtradeModule>;

export function vectorToArray<T>(v: VectorJs<T>): T[] {
  const out: T[] = [];
  for (let i = 0; i < v.size(); ++i) out.push(v.get(i));
  v.delete();
  return out;
}

// embind maps int64_t / uint64_t to JS BigInt. The UI treats everything as
// Number; convert at the boundary so arithmetic doesn't throw.
export function toNum(x: number | bigint): number {
  return typeof x === "bigint" ? Number(x) : x;
}

// Module-singleton: cache the factory so we don't double-inject the script.
let factoryPromise: Promise<RtradeFactory> | null = null;

export function loadFactory(): Promise<RtradeFactory> {
  if (factoryPromise) return factoryPromise;
  factoryPromise = new Promise<RtradeFactory>((resolve, reject) => {
    const w = window as unknown as { createRtrade?: RtradeFactory };
    if (w.createRtrade) { resolve(w.createRtrade); return; }

    const existing = document.querySelector<HTMLScriptElement>('script[src="/rtrade.js"]');
    const onReady = () => {
      const w2 = window as unknown as { createRtrade?: RtradeFactory };
      if (w2.createRtrade) resolve(w2.createRtrade);
      else reject(new Error("createRtrade missing on window after /rtrade.js loaded"));
    };
    if (existing) {
      if ((existing as unknown as { readyState?: string }).readyState === "complete") onReady();
      else existing.addEventListener("load", onReady, { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load /rtrade.js")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src   = "/rtrade.js";
    script.async = true;
    script.onload  = onReady;
    script.onerror = () => reject(new Error("Failed to load /rtrade.js"));
    document.head.appendChild(script);
  });
  return factoryPromise;
}

