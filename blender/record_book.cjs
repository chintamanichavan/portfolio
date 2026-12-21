// Runs the real matching engine (public/rtrade.wasm) on its own simulated order
// flow and writes the book after every few steps, for blender/order_book.py.
//   node blender/record_book.cjs > blender/book.json
const path = require("path");
const fs = require("fs");
const vm = require("vm");

const PUBLIC = path.join(__dirname, "..", "public");
const SEED = 7, REFERENCE = 10000, ROWS = 26, STEPS_PER_ROW = 10, TICKS_EACH_SIDE = 10;
// How far the simulated price jumps each step, and how strongly it is pulled back.
const SIGMA = 2, PULL = 0.05;

async function main() {
  const box = { module: { exports: {} }, require, process, console, __dirname: PUBLIC, __filename: path.join(PUBLIC, "rtrade.js"),
                WebAssembly, TextDecoder, TextEncoder, URL, performance, setTimeout, clearTimeout, Buffer, globalThis };
  box.exports = box.module.exports;
  vm.runInNewContext(fs.readFileSync(path.join(PUBLIC, "rtrade.js"), "utf8") + "\n;module.exports = createRtrade;", box);
  const { Engine } = await box.module.exports({ wasmBinary: fs.readFileSync(path.join(PUBLIC, "rtrade.wasm")) });

  const engine = new Engine();
  engine.configure_simulator(BigInt(SEED), BigInt(REFERENCE), SIGMA, PULL, 0);
  for (let i = 0; i < 2000; i++) engine.sim_step();  // let the book fill first

  const levels = (list) => {
    const out = [];
    for (let i = 0; i < list.size(); i++) { const l = list.get(i); out.push([Number(l.price_ticks) - REFERENCE, Number(l.total_qty)]); }
    list.delete();
    return out.filter(([tick]) => Math.abs(tick) <= TICKS_EACH_SIDE);
  };
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    for (let i = 0; i < STEPS_PER_ROW; i++) engine.sim_step();
    rows.push({ bids: levels(engine.bid_levels(40)), asks: levels(engine.ask_levels(40)), trades: Number(engine.telemetry_trades()) });
  }
  console.log(JSON.stringify({ ticksEachSide: TICKS_EACH_SIDE, rows }));
}
main();
