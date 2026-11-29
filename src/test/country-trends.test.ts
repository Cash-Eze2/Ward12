import { describe, expect, it } from "vitest";
import { phaseBands, quarterPosition } from "../lib/country-trends";
import { dataset } from "../lib/dataset";

describe("Country phase boundaries", () => {
  it("maps consecutive quarters without a year-end gap", () => {
    expect(quarterPosition("2021 Q4")).toBe(8087);
    expect(quarterPosition("2022 Q1")).toBe(8088);
  });
  it("uses data.phases as continuous shaded bands", () => {
    const bands = phaseBands(dataset.phases);
    expect(bands.map((p) => [p.phase, p.x1, p.x2])).toEqual([
      ["Pre-Pandemic", 8071.5, 8080.5],
      ["Acute Pandemic", 8080.5, 8086.5],
      ["Recovery", 8086.5, 8091.5],
      ["Post-Pandemic", 8091.5, 8099.5],
    ]);
  });
  it("rejects invalid quarter labels", () => {
    expect(() => quarterPosition("2021 Q5")).toThrow("Invalid quarter");
  });
});
