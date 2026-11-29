import { dataset } from "../lib/dataset";
import type { Country } from "../types/data";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

export function CountryCalculations({ country }: { country: Country }) {
  const {
    tag_thresholds: thresholds,
    formula,
    assumptions_PLACEHOLDER_verify_and_cite: assumptions,
  } = dataset.estimator.config;
  return (
    <Accordion type="single" collapsible className="border-t border-border">
      <AccordionItem value="calculation">
        <AccordionTrigger className="text-base">How this is calculated</AccordionTrigger>
        <AccordionContent className="space-y-6 text-muted-foreground">
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Need score, rank &amp; quadrant</h3>
            <p>
              Need score ({country.need_score_0_100}), rank ({country.need_rank}), quadrant and main
              drivers are supplied by the synthetic dataset, not recalculated on this page. The full
              scoring weights and normalization method are not included in the dataset.
            </p>
            <p>
              Supplied workforce pressure: {country.workforce_axis}; health-system strain:{" "}
              {country.strain_axis}. Zero divides each axis into higher and lower pressure or
              strain. Staff is the supplied combined density of doctors and nurses per 1,000 people.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">ED recovery</h3>
            <p>
              Baseline: {country.ed_baseline}%; low point: {country.ed_trough}%; recent:{" "}
              {country.ed_recent}%. These summary values are supplied separately from the quarterly
              series.
            </p>
            <p>ED gap (percentage points) = baseline − recent.</p>
            <p>Recovery progress (%) = 100 × (recent − low point) / (baseline − low point).</p>
            <p>
              Recovered: ED gap ≤ {thresholds.recovered_if_ed_gap_pts_lte} point(s). Recovering:
              improving and recovery progress ≥{" "}
              {thresholds.recovering_if_improving_and_progress_pct_gte}%. Otherwise, still strained.
              Displayed recovery figures and tags are the supplied values.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Income-peer efficiency</h3>
            <p>
              The efficiency badge is a supplied comparison with income peers. The configured
              comparison band is {thresholds.efficiency_band_sd} standard deviations; the underlying
              efficiency model is not included in the dataset.
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="font-semibold text-foreground">Trend periods</h3>
            <ul className="space-y-1">
              {dataset.phases.map((phase) => (
                <li key={phase.phase}>
                  {phase.phase}: {phase.start}–{phase.end}
                </li>
              ))}
            </ul>
            <p>
              Quarterly performance and annual workforce figures come directly from this country's
              history. The dashed ED reference is the supplied pre-pandemic baseline.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="font-semibold text-foreground">Capacity estimates</h3>
            <dl className="space-y-3">
              {Object.entries(formula).map(([key, value]) => (
                <div key={key}>
                  <dt className="font-medium text-foreground">{key.replaceAll("_", " ")}</dt>
                  <dd className="mt-1 break-words font-mono text-xs">{value}</dd>
                </div>
              ))}
            </dl>
            <p>
              Placeholder assumptions: {assumptions.minutes_per_consult} minutes per
              doctor-delivered consultation;{" "}
              {assumptions.hours_per_doctor_year} hours per doctor per year;{" "}
              {
                assumptions.doctor_delivered_consults_per_person_by_income_group[
                  country.income_group
                ]
              }{" "}
              doctor-delivered consults per person for {country.income_group.toLowerCase()}{" "}
              countries. Estimates use the supplied diversion and uptake presets. These assumptions
              require verification and citation.
            </p>
          </section>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
