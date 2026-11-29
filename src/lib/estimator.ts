import type { EstimatorConfig, EstimatorInput } from "../types/data";

export interface CapacityEstimate {
  doctor_hours_freed: number;
  extra_doctors_per_1000: number;
  pct_doctor_capacity_freed: number;
}

export function calculateCapacity(
  input: EstimatorInput,
  config: EstimatorConfig,
  diversion: number,
  uptake: number,
): CapacityEstimate {
  const { minutes_per_consult, hours_per_doctor_year } =
    config.assumptions_PLACEHOLDER_verify_and_cite;
  const doctor_hours_freed =
    (input.population *
      input.doctor_consults_per_person *
      diversion *
      uptake *
      minutes_per_consult) /
    60;
  const extra_doctors_per_1000 =
    (doctor_hours_freed / hours_per_doctor_year / input.population) * 1000;
  const pct_doctor_capacity_freed =
    (100 * doctor_hours_freed) /
    (((input.doctors_per_1000 * input.population) / 1000) * hours_per_doctor_year);

  return { doctor_hours_freed, extra_doctors_per_1000, pct_doctor_capacity_freed };
}
