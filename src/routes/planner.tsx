import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { dataset } from "../lib/dataset";
import { filterPlannerCountries, quadrantColors } from "../lib/planner";
import { WorkforceScatter } from "../components/WorkforceScatter";
import { Switch } from "../components/ui/switch";

export const Route = createFileRoute("/planner")({
  validateSearch: (search: Record<string, unknown>): { country?: string } => {
    const c = search["country"];
    return typeof c === "string" ? { country: c } : {};
  },
  head: () => ({
    meta: [
      { title: "Planner · Ward12" },
      {
        name: "description",
        content:
          "Compare workforce pressure, health-system strain and need rankings on Ward12's synthetic dataset.",
      },
      { property: "og:title", content: "Planner · Ward12" },
      {
        property: "og:description",
        content:
          "Compare workforce pressure, health-system strain and need rankings on Ward12's synthetic dataset.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Planner,
});

function Planner() {
  const { countries, estimator, meta } = dataset;
  const [region, setRegion] = useState("All");
  const [income, setIncome] = useState("All");
  const [lowWorkforceOnly, setLowWorkforceOnly] = useState(false);
  const rows = filterPlannerCountries(countries, { region, income, lowWorkforceOnly });
  const summary = estimator.config.recovery_summary;
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 md:px-6">
      <header>
        <h1 className="text-3xl font-semibold">Planner dashboard</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{meta.note}</p>
      </header>
      <section aria-label="Summary" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Countries" value={String(countries.length)} />
        <Stat
          label="Top-priority quadrant"
          value={String(countries.filter((c) => c.quadrant.includes("top priority")).length)}
        />
        <Stat label="Still strained" value={String(summary.countries_still_strained)} />
        <Stat
          label="ED gap range (pts)"
          value={`${summary.ed_gap_pts_min}–${summary.ed_gap_pts_max}`}
        />
      </section>
      <p className="border-l-2 border-border pl-4 text-sm text-muted-foreground">
        {summary.headline}.
      </p>
      <div className="flex flex-wrap items-end gap-4 border-y border-border py-4">
        <Filter
          label="Income group"
          value={income}
          options={[
            "All",
            "High income",
            "Upper middle income",
            "Lower middle income",
            "Low income",
          ]}
          onChange={setIncome}
        />
        <Filter
          label="WHO region"
          value={region}
          options={["All", ...new Set(countries.map((c) => c.who_region))].sort()}
          onChange={setRegion}
        />
        <div className="flex items-center gap-2 py-1.5">
          <Switch
            id="lowest-workforce"
            checked={lowWorkforceOnly}
            onCheckedChange={setLowWorkforceOnly}
          />
          <label htmlFor="lowest-workforce" className="text-sm">
            Lowest quarter of workforce density only
          </label>
        </div>
        <p role="status" className="py-1.5 text-sm text-muted-foreground">
          {rows.length} of {countries.length} countries
        </p>
      </div>
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="min-w-0" aria-labelledby="scatter-heading">
          <h2 id="scatter-heading" className="text-xl font-semibold">
            Workforce pressure &amp; strain
          </h2>
          <WorkforceScatter countries={rows} />
          <ul aria-label="Quadrant legend" className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
            {Object.entries(quadrantColors).map(([quadrant, color]) => (
              <li key={quadrant} className="flex items-center gap-2">
                <svg width="12" height="12" className="shrink-0" aria-hidden="true">
                  <circle cx="6" cy="6" r="5" fill={color} />
                </svg>
                {quadrant}
              </li>
            ))}
          </ul>
        </section>
        <section className="min-w-0" aria-labelledby="rank-heading">
          <h2 id="rank-heading" className="text-xl font-semibold">
            Need ranking
          </h2>
          <div className="mt-4 max-h-[640px] overflow-auto rounded-md border border-border">
            <table className="w-full text-sm">
              <caption className="sr-only">
                Countries sorted by supplied need rank; staff is doctors plus nurses per 1,000
                people
              </caption>
              <thead className="sticky top-0 bg-card text-left text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-3">
                    Rank
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Country
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Need score
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Quadrant
                  </th>
                  <th scope="col" className="px-3 py-3 text-right">
                    Staff / 1,000
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.iso3} className="border-t border-border hover:bg-muted/50">
                    <td className="px-3 py-3 tabular-nums">{c.need_rank}</td>
                    <td className="px-3 py-3">
                      <Link
                        to="/country/$iso3"
                        params={{ iso3: c.iso3 }}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {c.country_name}
                        <span className="mt-1 block text-xs text-muted-foreground">{c.iso3}</span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{c.need_score_0_100}</td>
                    <td className="min-w-40 px-3 py-3 text-xs">
                      <span className="flex items-start gap-2">
                        <svg width="10" height="10" className="mt-1 shrink-0" aria-hidden="true">
                          <circle cx="5" cy="5" r="4" fill={quadrantColors[c.quadrant]} />
                        </svg>
                        {c.quadrant}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{c.staff}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                      No countries match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
function Filter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
