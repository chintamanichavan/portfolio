import { useMemo, useState } from "react";
import { percent, search, sortRows, tText } from "../../lib/signalReplication";
import type { Cleared, Growth, SignalRow, SortKey } from "../../lib/signalReplication";
import { GrowthChart } from "./GrowthChart";
import styles from "./SignalReplication.module.css";

const COLUMNS: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Signal", numeric: false },
  { key: "published", label: "Paper", numeric: false },
  { key: "t_in_sample", label: "t, ours", numeric: true },
  { key: "paper_t", label: "t, paper", numeric: true },
  { key: "kept_before", label: "Kept before", numeric: true },
  { key: "kept_after", label: "Kept after", numeric: true },
];

const FILTERS: { value: Cleared | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "t3", label: "Past t = 3" },
  { value: "t2", label: "t = 2 only" },
  { value: "neither", label: "Below 2" },
];

const PILL: Record<Cleared, [string, string]> = {
  t3: [styles.pillT3!, "t = 3"],
  t2: [styles.pillT2!, "t = 2"],
  neither: [styles.pillNeither!, "neither"],
};

/** All 212 signals: search, sort, filter by the bar cleared, and open one to
 *  see its growth over time. */
export function SignalExplorer({ rows, growth }: { rows: SignalRow[]; growth: Record<string, Growth> }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Cleared | "all">("all");
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({ key: "t_in_sample", descending: true });
  const [open, setOpen] = useState<string | null>(null);

  const shown = useMemo(() => {
    const matching = search(rows, query).filter((row) => filter === "all" || row.cleared === filter);
    return sortRows(matching, sort.key, sort.descending);
  }, [rows, query, filter, sort]);
  const opened = rows.find((row) => row.name === open) ?? null;

  return (
    <div>
      <div className={styles.tools}>
        <input className={styles.searchBox} type="search" id="signal-search" placeholder="Search by signal, author, journal or year" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search signals" />
        <div className={styles.filter} role="group" aria-label="Show signals">
          {FILTERS.map((f) => (
            <button key={f.value} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</button>
          ))}
        </div>
        <span className={styles.count}>{shown.length} of {rows.length}</span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c.key} className={c.numeric ? styles.num : undefined} aria-sort={sort.key === c.key ? (sort.descending ? "descending" : "ascending") : "none"}>
                  <button onClick={() => setSort({ key: c.key, descending: sort.key === c.key ? !sort.descending : c.numeric })}>
                    {c.label}{sort.key === c.key ? (sort.descending ? " ↓" : " ↑") : ""}
                  </button>
                </th>
              ))}
              <th>Cleared</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.name} className={row.name === open ? styles.open : undefined} onClick={() => setOpen(row.name === open ? null : row.name)}
                tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(row.name === open ? null : row.name); } }}
                aria-expanded={row.name === open}>
                <td>{row.description}<span className={styles.sub}>{row.name}</span></td>
                <td>{row.authors} ({row.published})<span className={styles.sub}>{row.journal}</span></td>
                <td className={styles.num}>{tText(row.t_in_sample)}</td>
                <td className={styles.num}>{tText(row.paper_t)}</td>
                <td className={styles.num}>{row.cleared === "neither" ? "—" : percent(row.kept_before)}</td>
                <td className={styles.num}>{row.cleared === "neither" ? "—" : percent(row.kept_after)}</td>
                <td><span className={`${styles.pill} ${PILL[row.cleared][0]}`}>{PILL[row.cleared][1]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {opened && growth[opened.name] && (
        <section className={styles.detail} aria-label={`${opened.description}, in detail`}>
          <div>
            <p className={styles.detailTitle}>{opened.description}</p>
            <p className={styles.sub} style={{ marginBottom: 12 }}>Growth of $1. Slate dashes: the sample ends. Orange dashes: the paper is out.</p>
            <GrowthChart row={opened} growth={growth[opened.name]!} />
          </div>
          <dl className={styles.facts}>
            <div><dt>Paper</dt><dd>{opened.authors}, {opened.journal} {opened.published}</dd></div>
            <div><dt>Sample in the paper</dt><dd>{opened.sample[0]}–{opened.sample[1]}</dd></div>
            <div><dt>t, ours / paper</dt><dd>{tText(opened.t_in_sample)} / {tText(opened.paper_t)}</dd></div>
            <div><dt>Return in sample</dt><dd>{opened.yearly_in_sample === null ? "—" : `${opened.yearly_in_sample.toFixed(1)}% a year`}</dd></div>
            <div><dt>Kept before publication</dt><dd>{opened.cleared === "neither" ? "—" : percent(opened.kept_before)}</dd></div>
            <div><dt>Kept after publication</dt><dd>{opened.cleared === "neither" ? "—" : percent(opened.kept_after)}</dd></div>
          </dl>
        </section>
      )}
    </div>
  );
}
