import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Filter,
  Globe2,
  RotateCcw,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { dataset } from "../lib/dataset";
import { filterPlannerCountries, quadrantColors } from "../lib/planner";
import { WorkforceScatter } from "../components/WorkforceScatter";
import { Switch } from "../components/ui/switch";
import { Badge } from "../components/ui/badge";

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
  const [searchQuery, setSearchQuery] = useState("");

  const filteredByRules = useMemo(
    () => filterPlannerCountries(countries, { region, income, lowWorkforceOnly }),
    [countries, region, income, lowWorkforceOnly]
  );

  const displayedRows = useMemo(() => {
    if (!searchQuery.trim()) return filteredByRules;
    const q = searchQuery.toLowerCase().trim();
    return filteredByRules.filter(
      (c) =>
        c.country_name.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q)
    );
  }, [filteredByRules, searchQuery]);

  const summary = estimator.config.recovery_summary;
  const topPriorityCount = useMemo(
    () => countries.filter((c) => c.quadrant.includes("top priority")).length,
    [countries]
  );

  const hasActiveFilters = region !== "All" || income !== "All" || lowWorkforceOnly || searchQuery !== "";

  const resetFilters = () => {
    setRegion("All");
    setIncome("All");
    setLowWorkforceOnly(false);
    setSearchQuery("");
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 md:px-8">
      {/* Header section */}
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <Globe2 className="h-3.5 w-3.5" />
          Health Workforce &amp; Capacity Intelligence
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Planner Dashboard
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {meta.note} Compare macro workforce pressure against health-system strain to prioritize community-first diversion pathways.
        </p>
      </header>

      {/* KPI Cards */}
      <section aria-label="System Metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-xl border border-border/70 bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Evaluated</span>
            <Globe2 className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-foreground">{countries.length}</span>
            <span className="text-xs text-muted-foreground">Countries</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">Global cross-sectional sample</div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-destructive/20 bg-destructive/5 p-5 shadow-xs transition-all hover:border-destructive/40 hover:shadow-sm">
          <div className="flex items-center justify-between text-destructive">
            <span className="text-xs font-semibold uppercase tracking-wider">Top-Priority Quadrant</span>
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-destructive">{topPriorityCount}</span>
            <span className="text-xs font-medium text-destructive/80">Systems</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">High workforce pressure &amp; high strain</div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 shadow-xs transition-all hover:border-amber-500/40 hover:shadow-sm">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Post-COVID Strained</span>
            <AlertCircle className="h-4 w-4" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-foreground">{summary.countries_still_strained}</span>
            <span className="text-xs text-muted-foreground">Lagging recovery</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">Significant capacity gap remaining</div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-border/70 bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">ED Gap Range</span>
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-foreground">
              {summary.ed_gap_pts_min}–{summary.ed_gap_pts_max}
            </span>
            <span className="text-xs font-medium text-muted-foreground">pts</span>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">Baseline acute performance gap</div>
        </div>
      </section>

      {/* Headline Insight Banner */}
      <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">
        <Activity className="h-5 w-5 shrink-0 text-primary" />
        <span className="font-medium text-muted-foreground">
          <strong className="text-foreground">Key Finding:</strong> {summary.headline}.
        </span>
      </div>

      {/* Interactive Filter Toolbar */}
      <div className="rounded-xl border border-border/80 bg-card p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Filter className="h-3.5 w-3.5 text-primary" />
              <span>Filters</span>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="filter-income" className="sr-only">Income group</label>
              <select
                id="filter-income"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50 focus:border-primary focus:outline-hidden"
              >
                <option value="All">All Income Groups</option>
                <option value="High income">High income</option>
                <option value="Upper middle income">Upper middle income</option>
                <option value="Lower middle income">Lower middle income</option>
                <option value="Low income">Low income</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="filter-region" className="sr-only">WHO Region</label>
              <select
                id="filter-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50 focus:border-primary focus:outline-hidden"
              >
                <option value="All">All WHO Regions</option>
                {Array.from(new Set(countries.map((c) => c.who_region)))
                  .sort()
                  .map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5">
              <Switch
                id="lowest-workforce"
                checked={lowWorkforceOnly}
                onCheckedChange={setLowWorkforceOnly}
              />
              <label
                htmlFor="lowest-workforce"
                className="cursor-pointer text-xs font-medium text-foreground select-none"
              >
                Lowest workforce quartile only
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-44 rounded-lg border border-input bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-all focus:w-56 focus:border-primary focus:outline-hidden"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            <div className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {displayedRows.length} of {countries.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Analytics Layout */}
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Left Column: Scatter Plot */}
        <section
          aria-labelledby="scatter-heading"
          className="flex flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="scatter-heading" className="text-xl font-bold tracking-tight text-foreground">
                Workforce Pressure &amp; System Strain
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                X-axis: workforce pressure · Y-axis: post-acute system strain
              </p>
            </div>
            <Badge variant="outline" className="text-xs font-normal">
              Click node to inspect
            </Badge>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl bg-background/50 p-2">
            <WorkforceScatter countries={displayedRows} />
          </div>

          {/* Quadrant Legend */}
          <div className="mt-5 border-t border-border/60 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quadrant Classifications
            </span>
            <ul aria-label="Quadrant legend" className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs">
              {Object.entries(quadrantColors).map(([quadrant, color]) => (
                <li key={quadrant} className="flex items-center gap-2.5 rounded-lg bg-muted/40 p-2 text-foreground">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full shadow-xs"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{quadrant}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right Column: Ranked Need Table */}
        <section
          aria-labelledby="rank-heading"
          className="flex flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="rank-heading" className="text-xl font-bold tracking-tight text-foreground">
                Need Priority Ranking
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Ranked by multi-factor deficit score (0 = lowest, 100 = highest need)
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {displayedRows.length} displayed
            </span>
          </div>

          <div className="mt-4 max-h-[620px] overflow-auto rounded-xl border border-border/70">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-muted/90 backdrop-blur-xs text-xs font-semibold text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">Rank</th>
                  <th scope="col" className="px-4 py-3">Country</th>
                  <th scope="col" className="px-4 py-3 text-right">Need Score</th>
                  <th scope="col" className="px-4 py-3">Quadrant</th>
                  <th scope="col" className="px-4 py-3 text-right">Staff / 1k</th>
                  <th scope="col" className="px-2 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {displayedRows.map((c) => {
                  const isTop3 = c.need_rank <= 3;
                  return (
                    <tr
                      key={c.iso3}
                      className="group transition-colors hover:bg-muted/50 focus-within:bg-muted/50"
                    >
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                            c.need_rank === 1
                              ? "bg-amber-500 text-white"
                              : c.need_rank === 2
                              ? "bg-slate-400 text-white"
                              : c.need_rank === 3
                              ? "bg-amber-700 text-white"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {c.need_rank}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          to="/country/$iso3"
                          params={{ iso3: c.iso3 }}
                          className="font-medium text-foreground hover:text-primary focus:outline-hidden"
                        >
                          <span className="flex items-center gap-1.5">
                            {c.country_name}
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                              {c.iso3}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-foreground">
                        {c.need_score_0_100}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 font-medium text-foreground">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: quadrantColors[c.quadrant] }}
                            aria-hidden="true"
                          />
                          <span className="truncate max-w-[130px]">{c.quadrant}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {c.staff}
                      </td>
                      <td className="px-2 py-3.5 text-right">
                        <Link
                          to="/country/$iso3"
                          params={{ iso3: c.iso3 }}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {displayedRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                      <p className="font-medium">No countries match your search or filter criteria.</p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-2 text-xs font-semibold text-primary underline"
                      >
                        Reset all filters
                      </button>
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