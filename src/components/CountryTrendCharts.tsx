import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dataset } from "../lib/dataset";
import { phaseBands, phaseColors, quarterPosition } from "../lib/country-trends";
import type { Country, QuarterlyPoint, WorkforcePoint } from "../types/data";

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };
const tooltipStyle = {
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: 6,
};
const series = [
  { key: "ed_4hr_pct", title: "ED 4-hour performance", unit: "%", color: "var(--chart-ed)" },
  {
    key: "elective_wait_weeks",
    title: "Elective waiting time",
    unit: " weeks",
    color: "var(--chart-wait)",
  },
  { key: "icu_occupancy_pct", title: "ICU occupancy", unit: "%", color: "var(--chart-icu)" },
] as const;

function QuarterlyChart({
  country,
  points,
  metric,
}: {
  country: Country;
  points: QuarterlyPoint[];
  metric: (typeof series)[number];
}) {
  const data = points.map((point) => ({
    ...point,
    quarterPosition: quarterPosition(point.year_quarter),
  }));
  const first = data[0];
  const last = data.at(-1);
  if (!first || !last)
    return <p className="text-sm text-muted-foreground">No quarterly history available.</p>;
  const ticks = data.filter((point) => point.quarter === 1).map((point) => point.quarterPosition);
  return (
    <section
      className="min-w-0 border-t border-border pt-5"
      aria-labelledby={`${metric.key}-heading`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`${metric.key}-heading`} className="font-semibold">
          {metric.title}
        </h3>
        <span className="text-xs text-muted-foreground">
          {metric.unit === "%" ? "Percent" : "Weeks"}
        </span>
      </div>
      {metric.key === "ed_4hr_pct" && (
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <svg width="24" height="8" aria-hidden="true">
            <line
              x1="0"
              x2="24"
              y1="4"
              y2="4"
              stroke="var(--muted-foreground)"
              strokeDasharray="4 3"
            />
          </svg>
          Pre-pandemic baseline: {country.ed_baseline}%
        </p>
      )}
      <figure
        className="mt-3 h-72"
        aria-label={`${metric.title} for ${country.country_name}, ${first.year_quarter} to ${last.year_quarter}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="quarterPosition"
              type="number"
              domain={[first.quarterPosition - 0.5, last.quarterPosition + 0.5]}
              ticks={ticks}
              tick={tick}
              tickFormatter={(value: number) => String(Math.floor(value / 4))}
            />
            <YAxis
              tick={tick}
              width={46}
              domain={metric.key === "ed_4hr_pct" ? ["auto", "auto"] : [0, "auto"]}
            />
            {phaseBands(dataset.phases).map((phase) => (
              <ReferenceArea
                key={phase.phase}
                x1={phase.x1}
                x2={phase.x2}
                fill={phaseColors[phase.phase]}
                fillOpacity={0.12}
                strokeOpacity={0}
                ifOverflow="hidden"
              />
            ))}
            {metric.key === "ed_4hr_pct" && (
              <ReferenceLine
                y={country.ed_baseline}
                stroke="var(--muted-foreground)"
                strokeDasharray="6 4"
                ifOverflow="extendDomain"
              />
            )}
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(value) => {
                const position = Number(value);
                return `${Math.floor(position / 4)} Q${(position % 4) + 1}`;
              }}
              formatter={(value) => [`${value}${metric.unit}`, metric.title]}
            />
            <Line
              type="monotone"
              dataKey={metric.key}
              name={metric.title}
              stroke={metric.color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </figure>
    </section>
  );
}

function WorkforceChart({ points, country }: { points: WorkforcePoint[]; country: Country }) {
  return (
    <section className="min-w-0 border-t border-border pt-5" aria-labelledby="workforce-heading">
      <h3 id="workforce-heading" className="font-semibold">
        Workforce density &amp; vacancies
      </h3>
      <ul
        className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"
        aria-label="Workforce series"
      >
        <li className="flex items-center gap-2">
          <SeriesKey color="var(--chart-staff)" />
          Staff / 1,000 · left axis
        </li>
        <li className="flex items-center gap-2">
          <SeriesKey color="var(--chart-vacancy)" dashed />
          Vacancy rate (%) · right axis
        </li>
      </ul>
      {points.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No workforce history available.</p>
      ) : (
        <figure
          className="mt-3 h-72"
          aria-label={`Staff per 1,000 and vacancy rate by year for ${country.country_name}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 12, right: 0, bottom: 8, left: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" tick={tick} />
              <YAxis yAxisId="staff" tick={tick} width={40} domain={[0, "auto"]} />
              <YAxis
                yAxisId="vacancy"
                orientation="right"
                tick={tick}
                width={40}
                domain={[0, "auto"]}
                unit="%"
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                yAxisId="staff"
                type="monotone"
                dataKey="staff"
                name="Staff / 1,000"
                stroke="var(--chart-staff)"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="vacancy"
                type="monotone"
                dataKey="vacancy_rate_pct"
                name="Vacancy rate (%)"
                stroke="var(--chart-vacancy)"
                strokeDasharray="6 4"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </figure>
      )}
    </section>
  );
}
function SeriesKey({ color, dashed = false }: { color: string; dashed?: boolean }) {
  return (
    <svg width="22" height="8" aria-hidden="true">
      <line
        x1="0"
        x2="22"
        y1="4"
        y2="4"
        stroke={color}
        strokeWidth="2"
        strokeDasharray={dashed ? "5 3" : undefined}
      />
    </svg>
  );
}
export function CountryTrendCharts({ country }: { country: Country }) {
  const trends = dataset.trends[country.iso3];
  if (!trends)
    return <p className="text-muted-foreground">No trend history available for this country.</p>;
  return (
    <section aria-labelledby="trends-heading" className="space-y-5">
      <h2 id="trends-heading" className="text-xl font-semibold">
        Performance &amp; workforce history
      </h2>
      <ul
        className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"
        aria-label="Pandemic phases"
      >
        {dataset.phases.map((phase) => (
          <li key={phase.phase} className="flex items-center gap-2">
            <svg width="12" height="12" aria-hidden="true">
              <rect
                width="12"
                height="12"
                rx="2"
                fill={phaseColors[phase.phase]}
                fillOpacity={0.5}
              />
            </svg>
            {phase.phase}
          </li>
        ))}
      </ul>
      <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
        {series.map((metric) => (
          <QuarterlyChart
            key={metric.key}
            country={country}
            points={trends.quarterly}
            metric={metric}
          />
        ))}
        <WorkforceChart points={trends.workforce} country={country} />
      </div>
    </section>
  );
}
