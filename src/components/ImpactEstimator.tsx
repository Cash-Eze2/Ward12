import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { dataset } from "../lib/dataset";
import { calculateCapacity } from "../lib/estimator";
import type { CareProfile, Country } from "../types/data";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";

const profiles: CareProfile[] = ["primary_care", "emergency_care"];
const profileLabel: Record<CareProfile, string> = {
  primary_care: "Primary care",
  emergency_care: "Emergency care",
};

export function ImpactEstimator({
  country,
  profile,
  onProfileChange,
}: {
  country: Country;
  profile: CareProfile;
  onProfileChange: (profile: CareProfile) => void;
}) {
  const input = dataset.estimator.inputs.find((i) => i.iso3 === country.iso3);
  const central = dataset.estimator.presets.find(
    (p) => p.iso3 === country.iso3 && p.profile === profile && p.level === "central",
  );
  const [diversion, setDiversion] = useState(central?.diversion ?? 0);
  const [uptake, setUptake] = useState(central?.uptake ?? 0);

  if (!input || !central) {
    return <p className="text-sm text-muted-foreground">No estimator inputs available.</p>;
  }

  const estimate = calculateCapacity(input, dataset.estimator.config, diversion, uptake);
  const sensitivity = dataset.estimator.sensitivity.filter((s) => s.iso3 === country.iso3);

  return (
    <section aria-labelledby="estimator-heading" className="space-y-4 border-t border-border pt-6">
      <h3 id="estimator-heading" className="font-semibold">
        Impact estimator
      </h3>
      <fieldset className="flex gap-2">
        <legend className="sr-only">Estimator care profile</legend>
        {profiles.map((p) => (
          <Button
            key={p}
            type="button"
            variant={profile === p ? "default" : "outline"}
            aria-pressed={profile === p}
            onClick={() => onProfileChange(p)}
          >
            {profileLabel[p]}
          </Button>
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p id="diversion-label" className="text-sm font-medium">
              Diversion
            </p>
            <span className="text-sm tabular-nums">{Math.round(diversion * 100)}%</span>
          </div>
          <Slider
            aria-labelledby="diversion-label"
            min={0}
            max={30}
            step={1}
            value={[Math.round(diversion * 100)]}
            onValueChange={(values) => setDiversion((values[0] ?? 0) / 100)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p id="uptake-label" className="text-sm font-medium">
              Uptake
            </p>
            <span className="text-sm tabular-nums">{Math.round(uptake * 100)}%</span>
          </div>
          <Slider
            aria-labelledby="uptake-label"
            min={0}
            max={100}
            step={1}
            value={[Math.round(uptake * 100)]}
            onValueChange={(values) => setUptake((values[0] ?? 0) / 100)}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <dl className="grid flex-1 gap-3 sm:grid-cols-3">
          <Estimate
            label="Doctor hours freed per year"
            value={Math.round(estimate.doctor_hours_freed).toLocaleString("en-GB")}
          />
          <Estimate
            label="Extra effective doctors per 1,000"
            value={estimate.extra_doctors_per_1000.toFixed(3)}
          />
          <Estimate
            label="Percent of doctor capacity freed"
            value={`${estimate.pct_doctor_capacity_freed.toFixed(2)}%`}
          />
        </dl>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setDiversion(central.diversion);
            setUptake(central.uptake);
          }}
        >
          Reset
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Scenario on synthetic data using placeholder assumptions.
      </p>
      <section aria-labelledby="sensitivity-heading" className="space-y-2">
        <h4 id="sensitivity-heading" className="text-sm font-semibold">
          Central primary-care scenario
        </h4>
        <figure
          className="h-64"
          aria-label={`Consult multiplier sensitivity for ${country.country_name}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sensitivity} margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="consult_multiplier"
                type="number"
                domain={["dataMin", "dataMax"]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickFormatter={(value: number) => `${value}×`}
              />
              <YAxis
                width={52}
                domain={[0, "auto"]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickFormatter={(value: number) => `${value}%`}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                }}
                labelFormatter={(value) => `Consult multiplier: ${value}×`}
                formatter={(value) => [`${value}%`, "Doctor capacity freed"]}
              />
              <Line
                type="monotone"
                dataKey="pct_doctor_capacity_freed"
                name="Doctor capacity freed"
                stroke="var(--chart-staff)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </figure>
      </section>
    </section>
  );
}

function Estimate({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
