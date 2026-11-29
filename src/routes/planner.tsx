import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dataset } from "../lib/dataset";
import type { CareProfile, Country, ScenarioLevel } from "../types/data";

export const Route = createFileRoute("/planner")({
  validateSearch: (search: Record<string, unknown>): { country?: string } => {
    const c = search["country"];
    return typeof c === "string" ? { country: c } : {};
  },
  head: () => ({
    meta: [
      { title: "Planner · Ward12" },
      { name: "description", content: "Planner dashboard ranking health-system need on a synthetic dataset." },
      { property: "og:title", content: "Planner · Ward12" },
      { property: "og:description", content: "Planner dashboard ranking health-system need on a synthetic dataset." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Planner,
});

const fmt = (n: number, d = 1) => n.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: d });
const ALL = "All";

function Planner() {
  const { countries, estimator, meta } = dataset;
  const { country: iso } = Route.useSearch();
  const [region, setRegion] = useState(ALL);
  const [income, setIncome] = useState(ALL);

  const ranked = useMemo(() => [...countries].sort((a, b) => a.need_rank - b.need_rank), [countries]);
  const regions = [ALL, ...new Set(countries.map((c) => c.who_region))].sort();
  const incomes = [ALL, "High income", "Upper middle income", "Lower middle income", "Low income"];
  const rows = ranked.filter((c) => (region === ALL || c.who_region === region) && (income === ALL || c.income_group === income));
  const selected = countries.find((c) => c.iso3 === iso) ?? ranked[0]!;
  const summary = estimator.config.recovery_summary;
  const topPriority = countries.filter((c) => c.quadrant.includes("top priority")).length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Planner dashboard</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{meta.note}</p>
      </header>

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Countries" value={String(countries.length)} />
        <Stat label="Top-priority quadrant" value={String(topPriority)} />
        <Stat label="Still strained" value={String(summary.countries_still_strained)} />
        <Stat label="ED gap range (pts)" value={`${fmt(summary.ed_gap_pts_min)}–${fmt(summary.ed_gap_pts_max)}`} />
      </section>
      <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm">{summary.headline}.</p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="rank-h" className="min-w-0">
          <h2 id="rank-h" className="text-xl font-semibold">Need ranking</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <Filter label="WHO region" value={region} options={regions} onChange={setRegion} />
            <Filter label="Income group" value={income} options={incomes} onChange={setIncome} />
          </div>
          <div className="mt-3 max-h-[560px] overflow-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <caption className="sr-only">Countries ranked by need score, highest first</caption>
              <thead className="sticky top-0 bg-card text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2">#</th>
                  <th scope="col" className="px-3 py-2">Country</th>
                  <th scope="col" className="px-3 py-2 text-right">Need</th>
                  <th scope="col" className="px-3 py-2">Recovery</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.iso3} className={`border-t border-border ${c.iso3 === selected.iso3 ? "bg-secondary" : ""}`}>
                    <td className="px-3 py-2 tabular-nums">{c.need_rank}</td>
                    <td className="px-3 py-2">
                      <Link
                        to="/planner"
                        search={{ country: c.iso3 }}
                        aria-current={c.iso3 === selected.iso3 ? "true" : undefined}
                        className="font-medium text-foreground underline-offset-2 hover:underline"
                      >
                        {c.country_name}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{fmt(c.need_score_0_100, 0)}</td>
                    <td className="px-3 py-2"><Tag tone={c.recovery_tag === "Still strained" ? "bad" : "ok"}>{c.recovery_tag}</Tag></td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">No countries match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <CountryDetail key={selected.iso3} c={selected} />
      </div>
    </div>
  );
}

function CountryDetail({ c }: { c: Country }) {
  const trend = dataset.trends[c.iso3];
  const [profile, setProfile] = useState<CareProfile>("primary_care");
  const presets = dataset.estimator.presets.filter((p) => p.iso3 === c.iso3 && p.profile === profile);
  const levels: ScenarioLevel[] = ["low", "central", "high"];

  return (
    <section aria-labelledby="detail-h" className="min-w-0 space-y-6">
      <div>
        <h2 id="detail-h" className="text-xl font-semibold">{c.country_name}</h2>
        <p className="text-sm text-muted-foreground">{c.who_region} · {c.income_group} · {fmt(c.population_millions)}m people</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Tag tone="neutral">{c.quadrant}</Tag>
          <Tag tone="neutral">{c.efficiency_tag}</Tag>
          {c.low_workforce_flag && <Tag tone="bad">Low workforce</Tag>}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label="Doctors / 1,000" value={fmt(c.doctors_per_1000, 2)} />
        <Metric label="Nurses / 1,000" value={fmt(c.nurses_per_1000, 2)} />
        <Metric label="Vacancy rate" value={`${fmt(c.vacancy_rate_pct)}%`} />
        <Metric label="Burnout index" value={fmt(c.burnout_index)} />
        <Metric label="ED within 4h" value={`${fmt(c.ed_4hr_pct)}%`} />
        <Metric label="Elective wait" value={`${fmt(c.elective_wait_weeks)} wks`} />
      </dl>

      <div>
        <h3 className="font-semibold">Main drivers</h3>
        <p className="mt-1 text-sm text-muted-foreground">{c.main_drivers}</p>
      </div>

      <div>
        <h3 className="font-semibold">ED 4-hour performance over time</h3>
        <p className="mt-1 text-sm text-muted-foreground">{c.recovery_headline}.</p>
        {trend && (
          <figure className="mt-3 h-56" aria-label={`Line chart of ED 4-hour performance for ${c.country_name}, from ${fmt(c.ed_baseline)}% baseline to ${fmt(c.ed_recent)}% recently`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend.quarterly} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="year_quarter" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} interval={3} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} domain={["auto", "auto"]} unit="%" />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="ed_4hr_pct" name="ED within 4h (%)" stroke="var(--primary)" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </figure>
        )}
      </div>

      <div>
        <h3 className="font-semibold">Capacity freed by diverting consults</h3>
        <fieldset className="mt-2 flex gap-2">
          <legend className="sr-only">Care profile</legend>
          {(["primary_care", "emergency_care"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={profile === p}
              onClick={() => setProfile(p)}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium ${profile === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"}`}
            >
              {p === "primary_care" ? "Primary care" : "Emergency care"}
            </button>
          ))}
        </fieldset>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {levels.map((l) => {
            const p = presets.find((x) => x.level === l);
            if (!p) return null;
            return (
              <div key={l} className="rounded-lg border border-border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{l}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{fmt(p.pct_doctor_capacity_freed, 2)}%</p>
                <p className="text-xs text-muted-foreground">{Math.round(p.doctor_hours_freed).toLocaleString("en-GB")} doctor hours/yr</p>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{dataset.estimator.config.scenario_note}. Assumptions are placeholders pending citation.</p>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function Tag({ tone, children }: { tone: "ok" | "bad" | "neutral"; children: string }) {
  const cls = tone === "bad" ? "bg-destructive/10 text-destructive" : tone === "ok" ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground";
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
