import { describe, expect, it } from "vitest";
import { dataset } from "../lib/dataset";
import { filterPlannerCountries } from "../lib/planner";
const all = { income: "All", region: "All", lowWorkforceOnly: false };

describe("Planner uses supplied country values", () => {
  it("orders by need_rank without changing scores or staff", () => {
    const rows = filterPlannerCountries([...dataset.countries].reverse(), all);
    expect(rows.map((c) => c.need_rank)).toEqual(
      dataset.countries.map((c) => c.need_rank).sort((a, b) => a - b),
    );
    for (const row of rows) expect(row).toBe(dataset.countries.find((c) => c.iso3 === row.iso3));
  });
  it("filters income_group", () => {
    expect(
      filterPlannerCountries(dataset.countries, { ...all, income: "Low income" }).map(
        (c) => c.iso3,
      ),
    ).toEqual(dataset.countries.filter((c) => c.income_group === "Low income").map((c) => c.iso3));
  });
  it("filters who_region", () => {
    const region = dataset.countries.find((c) => c.iso3 === "GBR")?.who_region;
    if (!region) throw new Error("GBR missing");
    expect(
      filterPlannerCountries(dataset.countries, { ...all, region }).map((c) => c.iso3),
    ).toEqual(dataset.countries.filter((c) => c.who_region === region).map((c) => c.iso3));
  });
  it("uses low_workforce_flag for the lowest-quarter toggle", () => {
    const rows = filterPlannerCountries(dataset.countries, { ...all, lowWorkforceOnly: true });
    expect(rows.map((c) => c.iso3)).toEqual([
      "UGA",
      "MWI",
      "ETH",
      "IND",
      "RWA",
      "KEN",
      "EGY",
      "NGA",
    ]);
  });
  it("combines all three filters", () => {
    const region = dataset.countries.find((c) => c.iso3 === "UGA")?.who_region;
    if (!region) throw new Error("UGA missing");
    const rows = filterPlannerCountries(dataset.countries, {
      income: "Low income",
      region,
      lowWorkforceOnly: true,
    });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.map((c) => c.iso3)).toEqual(
      dataset.countries
        .filter(
          (c) => c.income_group === "Low income" && c.who_region === region && c.low_workforce_flag,
        )
        .map((c) => c.iso3),
    );
  });
});
