// Types mirroring the structure of src/data/data.json.

export type IncomeGroup = "High income" | "Upper middle income" | "Lower middle income" | "Low income";
export type Quadrant =
  | "High workforce pressure, high strain (top priority)"
  | "High workforce pressure, lower strain"
  | "Lower workforce pressure, high strain"
  | "Lower pressure, lower strain";
export type RecoveryTag = "Recovered" | "Recovering" | "Still strained";
export type EfficiencyTag =
  | "More efficient than income peers"
  | "In line with income peers"
  | "Less efficient than income peers";
export type PandemicPhase = "Pre-Pandemic" | "Acute Pandemic" | "Recovery" | "Post-Pandemic";

export interface Meta {
  synthetic: boolean;
  note: string;
  latest_year: number;
}

export interface Phase {
  phase: PandemicPhase;
  start: string;
  end: string;
}

export interface Country {
  country_id: number;
  country_name: string;
  iso3: string;
  who_region: string;
  income_group: IncomeGroup;
  population_millions: number;
  staff: number;
  doctors_per_1000: number;
  nurses_per_1000: number;
  vacancy_rate_pct: number;
  burnout_index: number;
  ed_4hr_pct: number;
  elective_wait_weeks: number;
  icu_occupancy_pct: number;
  health_spend_per_capita_usd: number;
  c_staff: number;
  c_vacancy_rate_pct: number;
  c_burnout_index: number;
  c_ed_4hr_pct: number;
  c_elective_wait_weeks: number;
  c_icu_occupancy_pct: number;
  workforce_axis: number;
  strain_axis: number;
  need_raw: number;
  need_score_0_100: number;
  need_rank: number;
  quadrant: Quadrant;
  main_drivers: string;
  staff_rank_lowest_first: number;
  doctors_rank_lowest_first: number;
  low_workforce_flag: boolean;
  ed_baseline: number;
  ed_trough: number;
  ed_recent: number;
  ed_gap_pts: number;
  recovery_progress_pct: number;
  recovery_headline: string;
  recovery_tag: RecoveryTag;
  efficiency_tag: EfficiencyTag;
}

export interface QuarterlyPoint {
  year_quarter: string;
  year: number;
  quarter: number;
  pandemic_phase: PandemicPhase;
  ed_4hr_pct: number;
  elective_wait_weeks: number;
  icu_occupancy_pct: number;
  health_spend_per_capita_usd: number;
}

export interface WorkforcePoint {
  year: number;
  doctors_per_1000: number;
  nurses_per_1000: number;
  staff: number;
  vacancy_rate_pct: number;
  burnout_index: number;
}

export interface CountryTrends {
  quarterly: QuarterlyPoint[];
  workforce: WorkforcePoint[];
}

export type CareProfile = "primary_care" | "emergency_care";
export type ScenarioLevel = "low" | "central" | "high";

export interface EstimatorInput {
  country_id: number;
  country_name: string;
  iso3: string;
  income_group: IncomeGroup;
  doctors_per_1000: number;
  population: number;
  doctor_consults_per_person: number;
  doctor_hours_per_year: number;
}

export interface EstimatorPreset {
  country_id: number;
  country_name: string;
  iso3: string;
  profile: CareProfile;
  level: ScenarioLevel;
  diversion: number;
  uptake: number;
  doctor_hours_freed: number;
  extra_effective_doctors_per_1000: number;
  pct_doctor_capacity_freed: number;
  exceeds_current_doctor_capacity: boolean;
}

export interface EstimatorSensitivity {
  country_id: number;
  country_name: string;
  iso3: string;
  consult_multiplier: number;
  doctor_consults_per_person: number;
  doctor_hours_freed: number;
  pct_doctor_capacity_freed: number;
}

export interface EstimatorConfig {
  formula: Record<string, string>;
  assumptions_PLACEHOLDER_verify_and_cite: {
    doctor_delivered_consults_per_person_by_income_group: Record<IncomeGroup, number>;
    minutes_per_consult: number;
    hours_per_doctor_year: number;
    diversion_presets: Record<CareProfile, Record<ScenarioLevel, number>>;
    uptake_presets: Record<ScenarioLevel, number>;
  };
  scenario_note: string;
  sensitivity_multipliers_on_doctor_consults: number[];
  recovery_summary: {
    countries_recovered: number;
    countries_recovering: number;
    countries_still_strained: number;
    ed_gap_pts_min: number;
    ed_gap_pts_max: number;
    progress_pct_min: number;
    progress_pct_max: number;
    headline: string;
  };
  tag_thresholds: {
    recovered_if_ed_gap_pts_lte: number;
    recovering_if_improving_and_progress_pct_gte: number;
    efficiency_band_sd: number;
  };
}

export interface Estimator {
  inputs: EstimatorInput[];
  presets: EstimatorPreset[];
  sensitivity: EstimatorSensitivity[];
  config: EstimatorConfig;
}

export interface Dataset {
  meta: Meta;
  phases: Phase[];
  countries: Country[];
  trends: Record<string, CountryTrends>;
  estimator: Estimator;
}
