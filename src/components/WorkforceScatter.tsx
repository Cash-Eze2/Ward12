import { Link } from "@tanstack/react-router";
import {
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Country } from "../types/data";
import { dataset } from "../lib/dataset";
import { quadrantColors } from "../lib/planner";

const xLimit = Math.max(...dataset.countries.map((c) => Math.abs(c.workforce_axis))) + 0.35;
const yLimit = Math.max(...dataset.countries.map((c) => Math.abs(c.strain_axis))) + 0.35;

// Label offsets affect presentation only; points retain the supplied coordinates.
const labelOffsets: Record<string, [number, number]> = {
  RWA: [-30, 10],
  GBR: [9, -10],
  MEX: [9, 14],
  DNK: [-30, -10],
  IRL: [-30, 14],
  DEU: [9, 14],
  CAN: [9, -8],
  NZL: [9, 14],
  ITA: [9, 14],
};

function CountryPoint({ cx, cy, payload }: { cx?: number; cy?: number; payload?: Country }) {
  if (cx === undefined || cy === undefined || !payload) return <g />;
  const [dx, dy] = labelOffsets[payload.iso3] ?? [9, -8];
  return (
    <Link
      to="/country/$iso3"
      params={{ iso3: payload.iso3 }}
      aria-label={`View ${payload.country_name} (${payload.iso3})`}
      className="country-point"
    >
      <title>
        {payload.country_name} · Need {payload.need_score_0_100} · {payload.quadrant}
      </title>
      <circle cx={cx} cy={cy} r={9} fill="transparent" />
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill={quadrantColors[payload.quadrant]}
        stroke="var(--background)"
        strokeWidth={1.5}
      />
      <text x={cx + dx} y={cy + dy} fontSize={11} fill="var(--foreground)">
        {payload.iso3}
      </text>
    </Link>
  );
}

export function WorkforceScatter({ countries }: { countries: Country[] }) {
  return (
    <div className="overflow-x-auto">
      <figure
        className="h-[560px] min-w-[560px]"
        aria-label="Countries by workforce pressure and health-system strain"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 30, bottom: 32, left: 10 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="workforce_axis"
              name="Workforce pressure"
              domain={[-xLimit, xLimit]}
              ticks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              label={{
                value: "Workforce pressure",
                position: "bottom",
                offset: 16,
                fill: "var(--foreground)",
              }}
            />
            <YAxis
              type="number"
              dataKey="strain_axis"
              name="Health-system strain"
              domain={[-yLimit, yLimit]}
              ticks={[-1, -0.5, 0, 0.5, 1]}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              label={{
                value: "Health-system strain",
                angle: -90,
                position: "insideLeft",
                fill: "var(--foreground)",
              }}
            />
            <ReferenceArea
              x1={-xLimit}
              x2={0}
              y1={0}
              y2={yLimit}
              fill={quadrantColors["Lower workforce pressure, high strain"]}
              fillOpacity={0.045}
              label={{
                value: "Lower pressure · High strain",
                position: "insideTop",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <ReferenceArea
              x1={0}
              x2={xLimit}
              y1={0}
              y2={yLimit}
              fill={quadrantColors["High workforce pressure, high strain (top priority)"]}
              fillOpacity={0.045}
              label={{
                value: "High pressure · High strain (top priority)",
                position: "insideTop",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <ReferenceArea
              x1={-xLimit}
              x2={0}
              y1={-yLimit}
              y2={0}
              fill={quadrantColors["Lower pressure, lower strain"]}
              fillOpacity={0.045}
              label={{
                value: "Lower pressure · Lower strain",
                position: "insideBottom",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <ReferenceArea
              x1={0}
              x2={xLimit}
              y1={-yLimit}
              y2={0}
              fill={quadrantColors["High workforce pressure, lower strain"]}
              fillOpacity={0.045}
              label={{
                value: "High pressure · Lower strain",
                position: "insideBottom",
                fill: "var(--muted-foreground)",
                fontSize: 11,
              }}
            />
            <ReferenceLine x={0} stroke="var(--muted-foreground)" strokeWidth={1.5} />
            <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeWidth={1.5} />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                const c = payload?.[0]?.payload as Country | undefined;
                if (!active || !c) return null;
                return (
                  <div className="max-w-64 rounded-md border border-border bg-popover p-3 text-xs text-popover-foreground">
                    <p className="font-semibold">
                      {c.country_name} ({c.iso3})
                    </p>
                    <p className="mt-1">{c.quadrant}</p>
                    <p className="mt-1">
                      Workforce: {c.workforce_axis} · Strain: {c.strain_axis}
                    </p>
                    <p>Need score: {c.need_score_0_100}</p>
                  </div>
                );
              }}
            />
            <Scatter data={countries} shape={<CountryPoint />} isAnimationActive={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </figure>
    </div>
  );
}
