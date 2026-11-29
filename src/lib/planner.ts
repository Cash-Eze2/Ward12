import type { Country } from "../types/data";

export interface PlannerFilters {
  income: string;
  region: string;
  lowWorkforceOnly: boolean;
}

export function filterPlannerCountries(
  countries: readonly Country[],
  filters: PlannerFilters,
): Country[] {
  return countries
    .filter(
      (c) =>
        (filters.income === "All" || c.income_group === filters.income) &&
        (filters.region === "All" || c.who_region === filters.region) &&
        (!filters.lowWorkforceOnly || c.low_workforce_flag),
    )
    .sort((a, b) => a.need_rank - b.need_rank);
}

export const quadrantColors = {
  "High workforce pressure, high strain (top priority)": "var(--quadrant-priority)",
  "High workforce pressure, lower strain": "var(--quadrant-workforce)",
  "Lower workforce pressure, high strain": "var(--quadrant-strain)",
  "Lower pressure, lower strain": "var(--quadrant-lower)",
} as const;
