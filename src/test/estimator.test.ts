import { describe, expect, it } from "vitest";

import { dataset } from "../lib/dataset";
import { calculateCapacity } from "../lib/estimator";

function centralPrimaryCare(iso3: string) {
  const input = dataset.estimator.inputs.find((i) => i.iso3 === iso3);
  const preset = dataset.estimator.presets.find(
    (p) => p.iso3 === iso3 && p.profile === "primary_care" && p.level === "central",
  );
  if (!input || !preset) throw new Error(`Missing central primary-care data for ${iso3}`);
  return {
    input,
    preset,
    estimate: calculateCapacity(input, dataset.estimator.config, preset.diversion, preset.uptake),
  };
}

describe("Estimator check numbers", () => {
  it("Nigeria central primary care: about 2.85 million hours and 1.7% of capacity", () => {
    const { estimate, preset } = centralPrimaryCare("NGA");
    expect(estimate.doctor_hours_freed).toBeGreaterThan(2_840_000);
    expect(estimate.doctor_hours_freed).toBeLessThan(2_860_000);
    expect(estimate.pct_doctor_capacity_freed).toBeCloseTo(1.7, 1);
    expect(estimate.doctor_hours_freed).toBeCloseTo(preset.doctor_hours_freed, -2);
    expect(estimate.pct_doctor_capacity_freed).toBeCloseTo(preset.pct_doctor_capacity_freed, 2);
  });

  it("United Kingdom central primary care: about 2.85 million hours and 0.75% of capacity", () => {
    const { estimate, preset } = centralPrimaryCare("GBR");
    expect(estimate.doctor_hours_freed).toBeGreaterThan(2_840_000);
    expect(estimate.doctor_hours_freed).toBeLessThan(2_860_000);
    expect(estimate.pct_doctor_capacity_freed).toBeCloseTo(0.75, 2);
    expect(estimate.doctor_hours_freed).toBeCloseTo(preset.doctor_hours_freed, -2);
    expect(estimate.pct_doctor_capacity_freed).toBeCloseTo(preset.pct_doctor_capacity_freed, 2);
  });

  it("Malawi sensitivity multiplier 1.0: about 6.94% of capacity", () => {
    const sensitivity = dataset.estimator.sensitivity.find(
      (s) => s.iso3 === "MWI" && s.consult_multiplier === 1,
    );
    if (!sensitivity) throw new Error("Missing Malawi multiplier 1.0 sensitivity row");
    expect(sensitivity.pct_doctor_capacity_freed).toBeCloseTo(6.94, 1);
    const { estimate } = centralPrimaryCare("MWI");
    expect(estimate.pct_doctor_capacity_freed).toBeCloseTo(
      sensitivity.pct_doctor_capacity_freed,
      2,
    );
  });

  it("uses the supplied central preset values as slider defaults", () => {
    for (const iso3 of ["NGA", "GBR", "MWI"]) {
      const { preset } = centralPrimaryCare(iso3);
      expect(preset.diversion).toBe(0.1);
      expect(preset.uptake).toBe(0.5);
    }
  });
});
