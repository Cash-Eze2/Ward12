import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/method")({
  head: () => ({
    meta: [
      { title: "Method · Ward12" },
      {
        name: "description",
        content: "How the Ward12 synthetic need score, tags and impact estimator are defined.",
      },
      { property: "og:title", content: "Method · Ward12" },
      {
        property: "og:description",
        content: "How the Ward12 synthetic need score, tags and impact estimator are defined.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MethodPage,
});

function MethodPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-10 text-sm leading-relaxed">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          Method (all source figures are SYNTHETIC; not real-world evidence)
        </h1>
      </header>

      <section aria-labelledby="need-score-heading" className="space-y-3">
        <h2 id="need-score-heading" className="text-xl font-semibold">
          Need score (fixed, per country, 2024)
        </h2>
        <p>
          Region values are population-weighted into country values (quarterly performance averaged
          over 2024; workforce from the 2024 survey).
        </p>
        <p>
          Each indicator is standardised across the 32 countries: z = (value - mean) / standard
          deviation.
        </p>
        <p>
          Inverted indicators (fewer staff, lower ED performance means more need) have their sign
          flipped.
        </p>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Need-score indicators and weights</caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Block
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Indicator
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Weight
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top">Workforce pressure (50%)</td>
                <td className="px-3 py-2 align-top">Doctors + nurses per 1,000 (inverted)</td>
                <td className="px-3 py-2 text-right tabular-nums">30%</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top" />
                <td className="px-3 py-2 align-top">Vacancy rate</td>
                <td className="px-3 py-2 text-right tabular-nums">10%</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top" />
                <td className="px-3 py-2 align-top">Burnout index</td>
                <td className="px-3 py-2 text-right tabular-nums">10%</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top">Service strain (50%)</td>
                <td className="px-3 py-2 align-top">ED 4-hour performance (inverted)</td>
                <td className="px-3 py-2 text-right tabular-nums">20%</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top" />
                <td className="px-3 py-2 align-top">Elective wait</td>
                <td className="px-3 py-2 text-right tabular-nums">20%</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 align-top" />
                <td className="px-3 py-2 align-top">ICU occupancy</td>
                <td className="px-3 py-2 text-right tabular-nums">10%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Need score = sum of weight x z. Displayed 0-100 by min-max across countries.</p>
        <p>
          Quadrant axes = each block&apos;s weighted sum divided by 0.5. Quadrant split at 0 (the
          32-country average).
        </p>
        <p>Main drivers = the three largest positive weighted contributions.</p>
      </section>

      <section aria-labelledby="recovery-heading" className="space-y-3">
        <h2 id="recovery-heading" className="text-xl font-semibold">
          Recovery tag (ED 4-hour performance)
        </h2>
        <p>
          Baseline = mean over Pre-Pandemic quarters. Recent = mean over 2023-2024. Trough = lowest
          annual mean.
        </p>
        <p>Progress % = (recent - trough) / (baseline - trough).</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Recovered: recent within 1 point of baseline.</li>
          <li>Recovering: ED improved from 2023 to 2024 and progress &gt;= 25%.</li>
          <li>Still strained: otherwise.</li>
        </ul>
        <p>
          The 25% cut-off is a team choice made after seeing the data (all countries bottomed out in
          2022 and progress ranges 19-39%). Show the progress % beside the tag.
        </p>
      </section>

      <section aria-labelledby="efficiency-heading" className="space-y-3">
        <h2 id="efficiency-heading" className="text-xl font-semibold">
          Efficiency tag
        </h2>
        <p>
          Regress 2023-24 mean ED performance on log health spend per person with income-group
          intercepts. Residual within +/-0.5 SD = in line; above = more efficient; below = less
          efficient than income peers.
        </p>
      </section>

      <section aria-labelledby="estimator-heading" className="space-y-3">
        <h2 id="estimator-heading" className="text-xl font-semibold">
          Impact estimator
        </h2>
        <p>
          <strong>Tier 1 (headline):</strong> doctor hours freed = population x doctor-delivered
          consultations per person x diversion x uptake x minutes / 60.
        </p>
        <p>
          Extra effective doctors per 1,000 = hours freed / hours per doctor / population x 1,000.
        </p>
        <p>
          Percent of doctor capacity freed = hours freed / (doctors per 1,000 x population / 1,000 x
          hours per doctor).
        </p>
        <p>Low = low diversion x low uptake; central = central x central; high = high x high.</p>
        <p>
          Doctor-delivered consultations per person (by income group), minutes per doctor-delivered
          consultation and hours per doctor are PLACEHOLDERS to be sourced.
        </p>
        <p>
          <strong>Tier 2 (exploratory only):</strong> association between doctors per 1,000 and ED
          performance / elective wait on a country-year panel, controlling for income group and
          pandemic phase, with country-bootstrap 95% intervals. The intervals include zero, so this
          is not a measured or causal effect.
        </p>
      </section>
    </article>
  );
}
