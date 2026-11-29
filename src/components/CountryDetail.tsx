import { useState } from "react";
import { dataset } from "../lib/dataset";
import type { CareProfile, Country, ScenarioLevel } from "../types/data";
import { Button } from "./ui/button";
import { CountryTrendCharts } from "./CountryTrendCharts";
import { CountryCalculations } from "./CountryCalculations";
import { ImpactEstimator } from "./ImpactEstimator";
const fmt = (n: number, d = 1) =>
  n.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: d });

export function CountryDetail({ c }: { c: Country }) {
  const [profile, setProfile] = useState<CareProfile>("primary_care");
  const presets = dataset.estimator.presets.filter(
    (p) => p.iso3 === c.iso3 && p.profile === profile,
  );
  const levels: ScenarioLevel[] = ["low", "central", "high"];

  return (
    <section aria-labelledby="detail-h" className="min-w-0 space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {c.iso3} · {c.who_region} · {c.income_group}
          </p>
          <h1 id="detail-h" className="mt-2 text-3xl font-semibold">
            {c.country_name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Need score / 100</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{c.need_score_0_100}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Need rank</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              #{c.need_rank}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                of {dataset.countries.length}
              </span>
            </p>
          </div>
          <Tag tone="neutral">{c.quadrant}</Tag>
          {c.low_workforce_flag && <Tag tone="bad">Low workforce</Tag>}
        </div>
        <div>
          <h2 className="text-sm font-semibold">Main drivers</h2>
          <p className="mt-1 text-sm text-muted-foreground">{c.main_drivers}</p>
        </div>
      </header>
      <section aria-labelledby="recovery-heading" className="space-y-4 border-y border-border py-6">
        <h2 id="recovery-heading" className="text-xs font-medium uppercase text-muted-foreground">
          Recovery
        </h2>
        <p className="max-w-4xl text-xl font-medium leading-relaxed">{c.recovery_headline}.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <dl className="flex flex-wrap gap-6">
            <div>
              <dt className="text-xs text-muted-foreground">ED gap (pts)</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">{c.ed_gap_pts}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Recovery progress</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {c.recovery_progress_pct}%
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Tag tone={c.recovery_tag === "Still strained" ? "bad" : "ok"}>{c.recovery_tag}</Tag>
            <Tag tone="neutral">{c.efficiency_tag}</Tag>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label="Doctors / 1,000" value={fmt(c.doctors_per_1000, 2)} />
        <Metric label="Nurses / 1,000" value={fmt(c.nurses_per_1000, 2)} />
        <Metric label="Vacancy rate" value={`${fmt(c.vacancy_rate_pct)}%`} />
        <Metric label="Burnout index" value={fmt(c.burnout_index)} />
        <Metric label="ED within 4h" value={`${fmt(c.ed_4hr_pct)}%`} />
        <Metric label="Elective wait" value={`${fmt(c.elective_wait_weeks)} wks`} />
      </dl>

      <CountryTrendCharts country={c} />

      <div>
        <h3 className="font-semibold">
          Capacity freed by diverting doctor-delivered consultations
        </h3>
        <fieldset className="mt-2 flex gap-2">
          <legend className="sr-only">Care profile</legend>
          {(["primary_care", "emergency_care"] as const).map((p) => (
            <Button
              key={p}
              type="button"
              variant={profile === p ? "default" : "outline"}
              aria-pressed={profile === p}
              onClick={() => setProfile(p)}
            >
              {p === "primary_care" ? "Primary care" : "Emergency care"}
            </Button>
          ))}
        </fieldset>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {levels.map((l) => {
            const p = presets.find((x) => x.level === l);
            if (!p) return null;
            return (
              <div key={l} className="rounded-lg border border-border p-3">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{l}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {fmt(p.pct_doctor_capacity_freed, 2)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(p.doctor_hours_freed).toLocaleString("en-GB")} doctor hours/yr
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {dataset.estimator.config.scenario_note}. Assumptions are placeholders pending citation.
        </p>
      </div>
      <ImpactEstimator key={profile} country={c} profile={profile} onProfileChange={setProfile} />
      <CountryCalculations country={c} />
    </section>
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
  const cls =
    tone === "bad"
      ? "bg-destructive/10 text-destructive"
      : tone === "ok"
        ? "bg-secondary text-secondary-foreground"
        : "bg-muted text-muted-foreground";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {children}
    </span>
  );
}
