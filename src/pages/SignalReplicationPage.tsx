import { useEffect, useState } from "react";
import { Contact } from "../components";
import { DecayChart, SignalExplorer, TStatChart } from "../components/SignalReplication";
import { loadResults, percent, plusMinus } from "../lib/signalReplication";
import type { Results } from "../lib/signalReplication";
import styles from "./ProjectPage.module.css";
import own from "./SignalReplicationPage.module.css";

/** Predictions were written down before the data was opened. See the
 *  design document in the project's repository. */
function Verdict({ right, close = false }: { right: boolean; close?: boolean }) {
  const words = close ? "close" : right ? "as predicted" : "predicted wrong";
  return <span className={`${own.verdict} ${right ? own.right : own.wrong}`}>{words}</span>;
}

export function SignalReplicationPage() {
  const [results, setResults] = useState<Results | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    loadResults().then(setResults, (error: Error) => setFailed(error.message));
  }, []);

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
              <span aria-current="page">Trading Signal Replication</span>
            </nav>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Quant research</span>
              <span className={styles.tag}>Statistics</span>
              <span className={styles.tag}>212 signals</span>
            </div>
            <h1 className={styles.title}>Do published trading<br />signals last?</h1>
            <p className={styles.subtitle}>
              Finance journals have published hundreds of signals said to predict stock returns. I rebuilt the tests for
              212 of them on daily data through 2024. Each one asks whether it clears the usual bar, whether it clears a
              stricter one, and what happened to it after the paper came out. Every prediction on this page was written
              down before the data was opened.
            </p>
          </div>
        </header>

        {failed && <p className={`${styles.section} ${own.state}`}>The results could not be loaded: {failed}.</p>}
        {!results && !failed && <p className={`${styles.section} ${own.state}`}>Loading 212 signals…</p>}
        {results && <Body results={results} />}
      </main>
      <Contact />
    </>
  );
}

function Body({ results }: { results: Results }) {
  const { headline, groups, gap_t3_minus_t2_only: gap } = results;
  const all = groups.past_t2;
  const strict = groups.past_t3;
  const loose = groups.past_t2_only;

  return (
    <>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>The answer</h2>
        </div>
        <dl className={own.stats}>
          <div className={own.stat}>
            <dt>Past t = 2 in the paper's own years</dt>
            <dd>{headline.past_t2} <small>of {headline.signals}</small></dd>
            <p className={own.predicted}>predicted: 85% or more · {percent(headline.past_t2 / headline.signals)} <Verdict right close /></p>
          </div>
          <div className={own.stat}>
            <dt>Of those, past the stricter t = 3</dt>
            <dd>{headline.past_t3}</dd>
            <p className={own.predicted}>predicted: about two thirds · {percent(headline.past_t3 / headline.past_t2)} <Verdict right /></p>
          </div>
          <div className={own.stat}>
            <dt>Return kept before publication</dt>
            <dd>{percent(all.kept_before.value)}</dd>
            <p className={own.predicted}>predicted: about 75% · {plusMinus(all.kept_before)} <Verdict right /></p>
          </div>
          <div className={own.stat}>
            <dt>Return kept after publication</dt>
            <dd>{percent(all.kept_after.value)}</dd>
            <p className={own.predicted}>predicted: under half · {plusMinus(all.kept_after)} <Verdict right /></p>
          </div>
        </dl>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>How strong the signals were</h2>
          <p className={styles.sectionSub}>
            Each signal's t-statistic in the years its paper studied, rebuilt from daily returns. The usual bar is t = 2.
            Because researchers tried far more ideas than they published, a stricter bar of t = 3 allows for how many were
            tried: the multiple-testing hurdle of Harvey, Liu and Zhu (2016). The dotted curve shows where the t-statistics
            would sit if every signal were noise.
          </p>
        </div>
        <TStatChart rows={results.signals} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>What they kept</h2>
          <p className={styles.sectionSub}>
            Each signal's history splits into three windows. In sample: the years its paper studied. Before publication:
            the paper is written but not out, so nobody is trading on it, and any fall is luck or over-fitting in the
            original. After publication: anyone can trade on it. Returns are shown as a share of each signal's own
            in-sample return, so 100% means it held up fully.
          </p>
        </div>
        <DecayChart strict={strict} loose={loose} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>What I found</h2>
        </div>
        <ol className={own.findings}>
          <li><b>The known result holds on data through 2024.</b> Signals lose about a third of their return before the paper is out ({percent(all.kept_before.value)} kept) and about half once it is ({percent(all.kept_after.value)} kept). That matches McLean and Pontiff (2016).</li>
          <li><b>The stricter t = 3 bar did not pick the signals that last.</b> Before publication the two groups kept {percent(strict.kept_before.value)} and {percent(loose.kept_before.value)}. After it, the stricter group kept {percent(strict.kept_after.value)} against {percent(loose.kept_after.value)}: no better, and if anything worse, though that gap is within the noise ({gap.after.value === null ? "" : `${(gap.after.value * 100).toFixed(0)} points, ${plusMinus(gap.after)}`}). I predicted the opposite.</li>
          <li><b>Why, most likely.</b> A signal that looked very strong in its own years was partly lucky in those years too, and the strongest published signals are the ones traders chase hardest. McLean and Pontiff report the same: higher in-sample t-statistics, bigger falls.</li>
          <li><b>There is no slow fade.</b> The fall comes within about a year of publication, then returns hold at a lower level, with large swings from year to year.</li>
          <li><b>Much of the fall is the era, not the paper.</b> Compared only with signals not yet published on the same days, the stricter group keeps {percent(strict.trend_free_after?.value)} after publication and the other {percent(loose.trend_free_after?.value)}. Returns from these strategies fell across the board in later decades.</li>
        </ol>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Predicted, then measured</h2>
          <p className={styles.sectionSub}>Written before the data was opened. Four of the predictions were wrong, and they are left here as written.</p>
        </div>
        <div className={own.tableWrap}>
          <table className={own.predictions}>
            <thead><tr><th>Question</th><th>Predicted</th><th>Measured</th></tr></thead>
            <tbody>
              <tr><td>Signals past t = 2 in their own years</td><td>85% or more</td><td>{headline.past_t2} of {headline.signals} ({percent(headline.past_t2 / headline.signals)}) <Verdict right close /></td></tr>
              <tr><td>Of those, past t = 3</td><td>about two thirds</td><td>{percent(headline.past_t3 / headline.past_t2)} <Verdict right /></td></tr>
              <tr><td>Kept before publication, all</td><td>about 75%</td><td>{percent(all.kept_before.value)} ({plusMinus(all.kept_before)}) <Verdict right /></td></tr>
              <tr><td>Kept after publication, all</td><td>under 50%</td><td>{percent(all.kept_after.value)} ({plusMinus(all.kept_after)}) <Verdict right /></td></tr>
              <tr><td>Kept before: past t = 3 vs t = 2 only</td><td>90% vs 65%</td><td>{percent(strict.kept_before.value)} vs {percent(loose.kept_before.value)} <Verdict right={false} /></td></tr>
              <tr><td>Kept after: past t = 3 vs t = 2 only</td><td>60% vs 35%</td><td>{percent(strict.kept_after.value)} vs {percent(loose.kept_after.value)} <Verdict right={false} /></td></tr>
              <tr><td>Speed of decay after publication</td><td>a half-life of a few years</td><td>within about a year, then flat <Verdict right={false} /></td></tr>
              <tr><td>Share of the fall from the market-wide trend</td><td>a small part</td><td>a large part: trend-free, {percent(strict.trend_free_after?.value)} and {percent(loose.trend_free_after?.value)} kept <Verdict right={false} /></td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Every signal</h2>
          <p className={styles.sectionSub}>Search, sort, and click a row to see that signal's growth over time. A signal's own kept shares are noisy; the group results above are the ones to trust.</p>
        </div>
        <SignalExplorer rows={results.signals} growth={results.growth} />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Method and credit</h2>
        </div>
        <div className={styles.prose}>
          <p>The data is Chen and Zimmermann's Open Source Asset Pricing set (release 2.0.0, October 2025): daily long-short returns for 212 published predictors. It is theirs; this page shows only results computed from it.</p>
          <p>t-statistics use Newey-West standard errors with 63 trading days of lags. A shorter window left daily t-statistics 8% above monthly ones over the same years; three months brings them into line. Group results are averages of each signal's returns divided by its own in-sample return, with standard errors clustered by day (Driscoll and Kraay, 1998). Publication dates are known to the year only, so "after publication" starts on 1 January of the year after.</p>
          <p>The check on finding 2: grouping by the t-statistic each paper reported, instead of ours, gives the same answer (a gap of −4 points, ± 11).</p>
          <ul className={styles.refs}>
            <li>Chen and Zimmermann (2022), Open Source Cross-Sectional Asset Pricing, Critical Finance Review</li>
            <li>McLean and Pontiff (2016), Does Academic Research Destroy Stock Return Predictability?, Journal of Finance</li>
            <li>Harvey, Liu and Zhu (2016), … and the Cross-Section of Expected Returns, Review of Financial Studies</li>
          </ul>
        </div>
      </section>
    </>
  );
}
