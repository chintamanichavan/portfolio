import { useEffect } from "react";
import { Contact } from "../components";
import { LatencyChart, RecoveryChart } from "../components/LatencyStudy";
import { FEED_STUDY, STUDY, feedStagesOf, firstOf, firstRun, formatNs, formatRange, spread, stagesOf, timesFaster } from "../lib/latencyStudy";
import type { FeedKind, FeedStage, Op, Stage, Stat } from "../lib/latencyStudy";
import styles from "./ProjectPage.module.css";
import own from "./SignalReplicationPage.module.css";

/** Predictions were written down before the first measurement, in
 *  docs/LATENCY.md in the engine's repository. */
function Verdict({ right, words }: { right: boolean; words?: string }) {
  return <span className={`${own.verdict} ${right ? own.right : own.wrong}`}>{words ?? (right ? "as predicted" : "predicted wrong")}</span>;
}

const CHANGES = ["", "fixed-ring logs", "event buffer", "memory pool", "direct cancel"];
const STATS: { stat: Stat; label: string }[] = [
  { stat: "p50", label: "Median" },
  { stat: "p99", label: "p99" },
  { stat: "p99_9", label: "p99.9" },
  { stat: "p99_99", label: "p99.99" },
  { stat: "max", label: "Worst" },
];
const OPS: Op[] = ["add", "cross", "cancel", "modify"];

const all = (stage: Stage, stat: Stat) => spread(stage.runs, (r) => r.all[stat]);
const share = (n: number, of: number) => `${((100 * n) / of).toFixed(1)}%`;

export function LatencyStudyPage() {
  // A link to one part (#engine, #feed-handler) arrives before the page is
  // drawn, so the browser cannot scroll to it on its own. Wait for the web
  // fonts too: they change the height of everything above the part.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    void document.fonts.ready.then(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const [before, fix1, fix2, fix3, fix4] = stagesOf(STUDY);
  const slowBefore = firstRun(before).slowest;
  const slowAfter = spread(fix4.runs, (r) => r.slowest.cross);
  const callsAfter = spread(fix4.runs, (r) => r.slowest.calls);
  const noise = spread(fix4.runs, (r) => r.busy_loop?.max ?? 0);
  const engineOver = fix4.runs.map((r) => r.calls_over_5us?.engine ?? 0).sort((a, b) => a - b);
  const loopOver = fix4.runs.map((r) => r.calls_over_5us?.busy_loop ?? 0).sort((a, b) => a - b);
  const narrow = STUDY.spread_test.ticks_10.cancel;
  const wide = STUDY.spread_test.ticks_100.cancel;
  const addBefore = spread(fix3.runs, (r) => r.by_op.add.p50).mid;
  const addAfter = spread(fix4.runs, (r) => r.by_op.add.p50).mid;

  return (
    <>
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/projects">Projects</a>
              <span aria-hidden="true">/</span>
              <a href="/projects/order-matching-engine">Order Matching Engine</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Latency study</span>
            </nav>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Systems</span>
              <span className={styles.tag}>C++23</span>
              <span className={styles.tag}>Latency</span>
            </div>
            <h1 className={styles.title}>Where does my worst-case<br />latency come from?</h1>
            <p className={styles.subtitle}>
              A trading system's typical call is easy to make fast. What costs a trading firm is the slow tail: the one
              call in a thousand that takes far longer than the rest. I asked this of two systems I built, the order
              matching engine and the market data feed handler. For each, I timed every call on a long synthetic stream,
              found what the slowest calls had in common, and removed the causes one at a time, measuring after each.
              The predictions on this page were written down before the first measurement.
            </p>
            <div className={styles.heroCtas}>
              <a href="#engine" className={styles.ctaOutline}>Part 1: the matching engine ↓</a>
              <a href="#feed-handler" className={styles.ctaOutline}>Part 2: the feed handler ↓</a>
            </div>
          </div>
        </header>

        <PartHeader id="engine" part="Part 1" title="The order matching engine" repo="order-matching-engine" live="/projects/order-matching-engine" />

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>The answer</h2>
          </div>
          <dl className={own.stats}>
            <div className={own.stat}>
              <dt>The slowest 0.1% of calls, before</dt>
              <dd>{share(slowBefore.with_trim, slowBefore.calls)} <small>were log trims</small></dd>
              <p className={own.predicted}>predicted: mostly log trims <Verdict right /></p>
            </div>
            <div className={own.stat}>
              <dt>p99.9, all calls</dt>
              <dd>{formatNs(all(fix4, "p99_9").mid)} <small>from {formatNs(all(before, "p99_9").mid)}</small></dd>
              <p className={own.predicted}>{timesFaster(all(before, "p99_9").mid, all(fix4, "p99_9").mid)} times faster, after four fixes</p>
            </div>
            <div className={own.stat}>
              <dt>Heap allocations per call</dt>
              <dd>0 <small>from {firstRun(before).allocations_per_call.toFixed(1)}</small></dd>
              <p className={own.predicted}>predicted to speed up the tail <Verdict right={false} words="it did not" /></p>
            </div>
            <div className={own.stat}>
              <dt>The worst single call, now</dt>
              <dd>{formatRange(all(fix4, "max"))}</dd>
              <p className={own.predicted}>the same as a loop with no engine in it: machine noise</p>
            </div>
          </dl>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Each fix, measured</h2>
            <p className={styles.sectionSub}>
              Every call's latency at five percentiles, after each fix. Each point is the middle of three runs of{" "}
              {(STUDY.calls_per_run / 1e6).toFixed(0)} million calls; its whisker spans all three. The scale is
              logarithmic: each grid line is ten times the one below. Hover a fix for its numbers.
            </p>
          </div>
          <LatencyChart stages={STUDY.stages} changes={CHANGES} />
          <div className={own.tableWrap} style={{ marginTop: 24 }}>
            <table className={own.predictions}>
              <thead>
                <tr><th>Stage</th>{STATS.map((s) => <th key={s.stat}>{s.label}</th>)}<th>Allocations</th></tr>
              </thead>
              <tbody>
                {STUDY.stages.map((stage) => (
                  <tr key={stage.key}>
                    <td><b>{stage.label}</b><br />{stage.change}</td>
                    {STATS.map((s) => <td key={s.stat}>{formatRange(all(stage, s.stat))}</td>)}
                    <td>{firstRun(stage).allocations_per_call.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={own.tableWrap} style={{ marginTop: 16 }}>
            <table className={own.predictions}>
              <thead>
                <tr><th>Median by operation</th>{OPS.map((op) => <th key={op}>{op}</th>)}</tr>
              </thead>
              <tbody>
                {[before, fix3, fix4].map((stage) => (
                  <tr key={stage.key}>
                    <td>{stage === before ? "Before" : `After ${stage.label.toLowerCase()}`}</td>
                    {OPS.map((op) => <td key={op}>{formatRange(spread(stage.runs, (r) => r.by_op[op].p50))}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Predicted against measured</h2>
          </div>
          <div className={own.tableWrap}>
            <table className={own.predictions}>
              <thead><tr><th>Question</th><th>Predicted</th><th>Measured</th></tr></thead>
              <tbody>
                <tr><td>Median add / cancel</td><td>150–300 / 200–400 ns</td><td>{formatNs(firstRun(before).by_op.add.p50)} / {formatNs(firstRun(before).by_op.cancel.p50)} <Verdict right={false} words="faster" /></td></tr>
                <tr><td>p99.9, all calls</td><td>2–5 µs</td><td>{formatRange(all(before, "p99_9"))} <Verdict right={false} words="slower" /></td></tr>
                <tr><td>The worst call and its cause</td><td>30–100 µs, a log trim</td><td>{formatRange(all(before, "max"))}, a log trim <Verdict right words="right cause" /></td></tr>
                <tr><td>Allocations per call</td><td>2 to 5</td><td>{firstRun(before).allocations_per_call.toFixed(1)} <Verdict right={false} words="fewer" /></td></tr>
                <tr><td>What the slowest 0.1% share</td><td>Mostly log trims</td><td>{slowBefore.with_trim.toLocaleString()} of {slowBefore.calls.toLocaleString()} had a trim <Verdict right /></td></tr>
                <tr><td>Fix 1: logs become fixed rings</td><td>Trims leave the tail; worst call falls to a few µs</td><td>p99.9 {formatNs(all(before, "p99_9").mid)} → {formatNs(all(fix1, "p99_9").mid)}; worst {formatRange(all(fix1, "max"))} <Verdict right words="tail right, worst wrong" /></td></tr>
                <tr><td>Fix 2: a reusable event buffer</td><td>1 or 2 fewer allocations; median 30–60 ns faster</td><td>{(firstRun(before).allocations_per_call - firstRun(fix2).allocations_per_call).toFixed(1)} fewer; median unchanged at {formatNs(all(fix2, "p50").mid)} <Verdict right={false} words="speed wrong" /></td></tr>
                <tr><td>Fix 3: pooled memory</td><td>No allocations; p99 and p99.9 fall</td><td>No allocations; p99.9 {formatRange(all(fix3, "p99_9"))}, unchanged <Verdict right={false} words="speed wrong" /></td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>What I found</h2>
          </div>
          <ol className={own.findings}>
            <li>
              <b>The predicted cause was the real one.</b> Both of the engine's logs were capped by erasing their oldest
              2,000 entries from the front of a vector, which moves every entry behind them. Before any fix, a trim took
              7.7 µs at the median and the slowest call of every run was a trim. Fix 1 made each log a ring of fixed size,
              allocated once: p99.9 fell from {formatNs(all(before, "p99_9").mid)} to {formatNs(all(fix1, "p99_9").mid)}.
            </li>
            <li>
              <b>Removing every allocation changed no latency number.</b> Fixes 2 and 3 took allocations per call from{" "}
              {firstRun(before).allocations_per_call.toFixed(1)} to zero, as predicted, but p99 and p99.9 did not move. The
              allocator served each small request from a per-thread cache in a few nanoseconds. On this machine,
              allocation was not where the time went.
            </li>
            <li>
              <b>The next cause had to be found by measuring.</b> Half of the slowest calls now allocated nothing, and
              most were cancels and modifies, which searched their price level's queue from the front. To test that
              before changing code, I ran the same stream with orders spread over ten times as many prices, so the
              queues were ten times shorter. Cancel p99 fell from {formatNs(narrow.p99)} to {formatNs(wide.p99)}. Fix 4
              keeps each order's place in its queue, so cancel and modify go straight to it. p99.9 fell to{" "}
              {formatNs(all(fix4, "p99_9").mid)}.
            </li>
            <li>
              <b>Fix 4 has a price.</b> Each order is now its own list node instead of a slot in a shared block, so a
              new order is slower: {formatNs(addAfter)} at the median, up from {formatNs(addBefore)}. Cancels and
              modifies, a third of the stream, got about twice as fast. The slowest 0.1% are now mostly orders that
              trade ({slowAfter.low.toLocaleString()} to {slowAfter.high.toLocaleString()} of about{" "}
              {callsAfter.mid.toLocaleString()} calls),
              which is the work a trade has to do.
            </li>
            <li>
              <b>The worst single call is the machine, not the engine.</b> After fix 1 the worst call stayed between 5 and
              25 µs whatever I changed, on any kind of call. A loop with no engine in it, timed the same way and taking
              the same 90 ns, had a worst call of {formatRange(noise)}. Calls over 5 µs: engine {engineOver.join(", ")};
              empty loop {loopOver.join(", ")}. That is the operating system interrupting the core. Removing it needs an
              isolated core and a fixed clock speed, which need root on this machine.
            </li>
            <li>
              <b>A bug found on the way.</b> With fix 4 in, a throughput benchmark that copied a book crashed with heap
              corruption: the copy's order index still pointed into the original's queues. The engine can no longer be
              copied. Tests now run under AddressSanitizer and UndefinedBehaviorSanitizer too.
            </li>
          </ol>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>How it was measured</h2>
          </div>
          <ol className={own.findings}>
            <li>
              A seeded stream of {(STUDY.calls_per_run / 1e6).toFixed(0)} million calls after 200,000 of warm-up: 55% new
              orders that rest, 10% orders that cross the spread and trade, 30% cancels, 5% modifies. The book holds
              about 4,400 resting orders throughout.
            </li>
            <li>
              Each call is timed with the processor's time-stamp counter (<code>rdtscp</code>) on one pinned core of an{" "}
              {STUDY.machine.split(",")[0]}. Timing costs 10 to 20 ns. Every stage was run three times.
            </li>
            <li>
              The harness also records, for every call, how many heap allocations it made and whether a log was trimmed
              or regrown, without touching the engine's code: a counting <code>operator new</code>, and the logs'
              public size.
            </li>
            <li>All 80 engine tests pass after every fix. The engine in the browser demo was rebuilt and gives the same book, step for step, as before.</li>
          </ol>
        </section>

        <FeedHandlerPart />
      </main>
      <Contact />
    </>
  );
}

function PartHeader({ id, part, title, repo, live }: { id: string; part: string; title: string; repo: string; live: string }) {
  return (
    <section id={id} className={styles.section} style={{ scrollMarginTop: 80 }}>
      <p className={own.predicted} style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>{part}</p>
      <h2 className={styles.title} style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>{title}</h2>
      <div className={styles.heroCtas}>
        <a href={live} className={styles.ctaOutline}>The project →</a>
        <a href={`https://github.com/chintamanichavan/${repo}`} target="_blank" rel="noopener noreferrer" className={styles.ctaOutline}>Source on GitHub →</a>
      </div>
    </section>
  );
}

const FEED_KINDS: { kind: FeedKind; label: string }[] = [
  { kind: "applied", label: "Update applied to a book" },
  { kind: "duplicate", label: "Duplicate from the other line" },
  { kind: "snapshot_ignored", label: "Snapshot datagram, ignored while in sync" },
  { kind: "recovering", label: "While recovering" },
  { kind: "gap_declared", label: "Gap declared" },
  { kind: "cycle_completed", label: "Snapshot cycle completed (replay)" },
  { kind: "all", label: "All calls" },
];

function FeedHandlerPart() {
  const [before, after] = feedStagesOf(FEED_STUDY);
  const kind = (stage: FeedStage, k: FeedKind, stat: "p50" | "p99" | "p99_9" | "max") => spread(stage.runs, (r) => r.latency_ns[k][stat]);
  const recoveries = (stage: FeedStage) => spread(stage.runs, (r) => r.latency_ns.gap_declared.calls + r.latency_ns.cycle_completed.calls).mid;
  const topAreRecoveries = before.runs.every((r) => {
    const n = r.latency_ns.gap_declared.calls + r.latency_ns.cycle_completed.calls;
    const slowestOther = Math.max(...(["applied", "duplicate", "snapshot_ignored", "recovering"] as const).map((k) => r.latency_ns[k].max));
    const recoveryMin = Math.min(...r.slowest_10.filter((c) => c.kind === "gap_declared" || c.kind === "cycle_completed").map((c) => c.ns));
    return n > 0 && recoveryMin > slowestOther;
  });
  const tail = firstOf(after.runs).slowest_0_1_percent;
  const { table_test: table, warm_test: warm, call_before: callBefore } = FEED_STUDY;
  const coldAfterSnapshot = callBefore.cold.snapshot_ignored;
  const coldAfterDuplicate = callBefore.cold.duplicate;
  const warmAfterSnapshot = callBefore.warm.snapshot_ignored;
  const datagrams = firstOf(before.runs).datagrams;

  return (
    <>
      <PartHeader id="feed-handler" part="Part 2" title="The market data feed handler" repo="market-data-feed-handler" live="/projects/market-data-feed-handler" />

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <p className={styles.sectionSub}>
            The feed handler reads an exchange's price feed: binary packets sent twice, on an A line and a B line, a
            snapshot loop to recover from, and a book per instrument to keep. The stream here is a synthetic channel of{" "}
            {FEED_STUDY.instruments} instruments and {(FEED_STUDY.incremental_packets / 1e6).toFixed(0)} million packets.
            One packet in a thousand is lost on one line, which the other line covers, and one in a hundred thousand is
            lost on both, which forces a recovery. That is {datagrams.toLocaleString()} timed datagrams per run.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>The answer</h2>
        </div>
        <dl className={own.stats}>
          <div className={own.stat}>
            <dt>The slowest calls of every run</dt>
            <dd>{recoveries(before)} <small>all recoveries</small></dd>
            <p className={own.predicted}>predicted: recovery <Verdict right={topAreRecoveries} /></p>
          </div>
          <div className={own.stat}>
            <dt>Declaring a gap</dt>
            <dd>{formatNs(kind(after, "gap_declared", "p50").mid)} <small>from {formatNs(kind(before, "gap_declared", "p50").mid)}</small></dd>
            <p className={own.predicted}>{timesFaster(kind(before, "gap_declared", "p50").mid, kind(after, "gap_declared", "p50").mid)} times faster, after one fix</p>
          </div>
          <div className={own.stat}>
            <dt>The worst call, before</dt>
            <dd>{formatRange(kind(before, "all", "max"))}</dd>
            <p className={own.predicted}>predicted: 0.5 to 2 ms <Verdict right={false} words="too pessimistic" /></p>
          </div>
          <div className={own.stat}>
            <dt>Everyday p99.9</dt>
            <dd>{formatNs(kind(after, "all", "p99_9").mid)}</dd>
            <p className={own.predicted}>{formatNs(warm.all.p99_9)} with the packet already in cache: the cost is the first read of a packet</p>
          </div>
        </dl>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>The recovery calls, before and after</h2>
          <p className={styles.sectionSub}>
            The median time of each kind of recovery call. Declaring a gap walked the whole instrument table; completing
            a snapshot cycle walks it too, and then replays every packet buffered since the gap.
          </p>
        </div>
        <RecoveryChart stages={FEED_STUDY.stages} />
        <div className={own.tableWrap} style={{ marginTop: 24 }}>
          <table className={own.predictions}>
            <thead>
              <tr><th>Kind of call, before any fix</th><th>Calls per run</th><th>Median</th><th>p99</th><th>p99.9</th><th>Worst</th></tr>
            </thead>
            <tbody>
              {FEED_KINDS.map(({ kind: k, label }) => {
                const calls = firstOf(before.runs).latency_ns[k].calls;
                const few = calls < 1000;
                return (
                  <tr key={k}>
                    <td>{k === "all" ? <b>{label}</b> : label}</td>
                    <td>{calls.toLocaleString()}</td>
                    <td>{formatRange(kind(before, k, "p50"))}</td>
                    <td>{few ? "" : formatRange(kind(before, k, "p99"))}</td>
                    <td>{few ? "" : formatRange(kind(before, k, "p99_9"))}</td>
                    <td>{formatRange(kind(before, k, "max"))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Predicted against measured</h2>
        </div>
        <div className={own.tableWrap}>
          <table className={own.predictions}>
            <thead><tr><th>Question</th><th>Predicted</th><th>Measured</th></tr></thead>
            <tbody>
              <tr><td>Median, duplicate</td><td>20–60 ns</td><td>{formatRange(kind(before, "duplicate", "p50"))} <Verdict right /></td></tr>
              <tr><td>Median, update applied</td><td>100–250 ns</td><td>{formatRange(kind(before, "applied", "p50"))} <Verdict right={false} words="faster" /></td></tr>
              <tr><td>p99.9, all calls</td><td>1–3 µs</td><td>{formatRange(kind(before, "all", "p99_9"))} <Verdict right={false} words="faster" /></td></tr>
              <tr><td>The worst call and its cause</td><td>0.5–2 ms, recovery walking the table</td><td>{formatRange(kind(before, "all", "max"))}, recovery walking the table <Verdict right words="right cause" /></td></tr>
              <tr><td>Allocations per call</td><td>0</td><td>{firstOf(before.runs).allocations_per_call} <Verdict right /></td></tr>
              <tr><td>What the slowest 0.1% share</td><td>Recovery</td><td>{(100 * tail.applied / tail.calls).toFixed(0)}% were ordinary updates <Verdict right={false} /></td></tr>
              <tr><td>Fix 1: walk only the occupied slots</td><td>Recovery calls at least ten times faster</td><td>Gap {timesFaster(kind(before, "gap_declared", "p50").mid, kind(after, "gap_declared", "p50").mid)} times faster; cycle completion {timesFaster(kind(before, "cycle_completed", "p50").mid, kind(after, "cycle_completed", "p50").mid)} times <Verdict right={false} words="half right" /></td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>What I found</h2>
        </div>
        <ol className={own.findings}>
          <li>
            <b>The worst calls were recoveries, as predicted, but far cheaper.</b> In every run the slowest calls were
            the gap declarations and the snapshot-cycle completions, and nothing else came close. I had predicted
            milliseconds, reasoning that walking 8,192 table slots of 3 KB each would miss the cache on every slot. It
            took about 27 µs: the walk goes through memory in order, and the processor's prefetcher keeps up with an even
            stride, however wide.
          </li>
          <li>
            <b>The cause was tested before it was fixed.</b> The table is sized for 4,096 instruments and the channel has
            200, so almost every slot is empty. With the table sized for 256 instead, a gap declaration fell from{" "}
            {formatNs(table["4096"].gap_declared)} to {formatNs(table["256"].gap_declared)}: the walk was the cost.
          </li>
          <li>
            <b>Fix 1 keeps a list of the occupied slots.</b> Every walk goes through it, so it costs the number of
            instruments, not the size of the table. Declaring a gap fell to {formatNs(kind(after, "gap_declared", "p50").mid)}.
            The books are unchanged: a checksum of every best bid the consumer saw is identical before and after.
          </li>
          <li>
            <b>What is left at the top is the replay, and it has to happen.</b> Completing a snapshot cycle still takes
            about {formatNs(kind(after, "cycle_completed", "p50").mid)}, because every packet buffered since the gap is
            replayed in that call, about 33 ns each. The books cannot be called correct until it is done. Shrinking it
            means a faster snapshot loop or a TCP replay, which are the exchange's side.
          </li>
          <li>
            <b>The everyday tail is the first read of a packet.</b> An update that follows a duplicate took{" "}
            {formatNs(coldAfterDuplicate?.p50 ?? 0)} at the median; one that follows a snapshot datagram took{" "}
            {formatNs(coldAfterSnapshot?.p50 ?? 0)}, with p99 {formatNs(coldAfterSnapshot?.p99 ?? 0)}. A snapshot datagram is
            about 800 bytes and is ignored in 20 ns, so the next packet's bytes have not been fetched into cache yet. With
            each packet read once before timing, p99.9 for all calls fell from {formatNs(kind(after, "all", "p99_9").mid)} to{" "}
            {formatNs(warm.all.p99_9)}, and updates after a snapshot became as fast as any other ({formatNs(warmAfterSnapshot?.p50 ?? 0)}).
            In production this is likely worse, not better: a network card writes each packet into memory, so the first
            read of almost every packet misses the cache. The fix belongs in the receive path (receive in batches and
            fetch packet n+1 while working on packet n), which is the next step.
          </li>
          <li>
            <b>As with the engine, the single worst ordinary call is the machine.</b> A loop with no handler in it, timed
            the same way, had a worst call of {formatRange(spread(before.runs, (r) => r.busy_loop_max))}. In two runs after
            the fix, the slowest call of all was an ordinary update caught by an interrupt, not a recovery.
          </li>
        </ol>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>How it was measured</h2>
        </div>
        <ol className={own.findings}>
          <li>The test suite's synthetic feed generator writes the channel once, with an independent price-keyed model of every book that the snapshots are built from. The whole capture is loaded into memory, so no file or network reading is timed.</li>
          <li>One call is one datagram through the handler, from either line and any channel, to the events it publishes. The consumer counts events and reads each book's best bid. Timing as in part 1: <code>rdtscp</code>, one pinned core, three runs.</li>
          <li>All 193 tests pass, also under AddressSanitizer and UndefinedBehaviorSanitizer, and the harness runs clean under AddressSanitizer through seven recoveries.</li>
        </ol>
      </section>
    </>
  );
}
