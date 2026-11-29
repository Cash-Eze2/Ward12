import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/concept")({
  head: () => ({
    meta: [
      { title: "Concept · Ward12" },
      {
        name: "description",
        content:
          "Concept preview: not a working feature. Affordable near-expiry stock in low-income regions.",
      },
      { property: "og:title", content: "Concept · Ward12" },
      {
        property: "og:description",
        content:
          "Concept preview: not a working feature. Affordable near-expiry stock in low-income regions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-warning-foreground">
          Concept preview: not a working feature
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Affordable near-expiry stock in low-income regions
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          Every pharmacy name, generic item, discount and region below is invented. No stock is
          offered, nothing can be ordered, and no listing reflects a real product or place.
        </p>
      </header>

      <section aria-labelledby="listings-heading" className="space-y-3">
        <h2 id="listings-heading" className="text-xl font-semibold">
          Fictional sample listings
        </h2>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Invented near-expiry stock listings for a concept preview
            </caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Sample pharmacy
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Illustrative region
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Generic item
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Example discount
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Shelf life shown
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-3 py-2">Riverbend Community Pharmacy</td>
                <td className="px-3 py-2">Lakeside District</td>
                <td className="px-3 py-2">Amoxicillin 500 mg capsules</td>
                <td className="px-3 py-2 text-right tabular-nums">40% off</td>
                <td className="px-3 py-2 text-right tabular-nums">7 months left</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2">Sunrise Health Chemist</td>
                <td className="px-3 py-2">Eastern Highlands</td>
                <td className="px-3 py-2">Paracetamol 500 mg tablets</td>
                <td className="px-3 py-2 text-right tabular-nums">55% off</td>
                <td className="px-3 py-2 text-right tabular-nums">11 months left</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2">Market Lane Dispensary</td>
                <td className="px-3 py-2">Riverside District</td>
                <td className="px-3 py-2">Oral rehydration salts</td>
                <td className="px-3 py-2 text-right tabular-nums">30% off</td>
                <td className="px-3 py-2 text-right tabular-nums">9 months left</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2">Hilltop Care Pharmacy</td>
                <td className="px-3 py-2">Southern Valley</td>
                <td className="px-3 py-2">Ibuprofen 200 mg tablets</td>
                <td className="px-3 py-2 text-right tabular-nums">45% off</td>
                <td className="px-3 py-2 text-right tabular-nums">6 months left</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2">Bayview Medicine Point</td>
                <td className="px-3 py-2">Coastal District</td>
                <td className="px-3 py-2">Metformin 500 mg tablets</td>
                <td className="px-3 py-2 text-right tabular-nums">35% off</td>
                <td className="px-3 py-2 text-right tabular-nums">10 months left</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="conditions-heading" className="space-y-3">
        <h2 id="conditions-heading" className="text-xl font-semibold">
          Conditions before any such stock could be used
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Enough shelf life left to complete a full treatment course.</li>
          <li>Pharmacist verification of the product and its remaining shelf life.</li>
          <li>No cold-chain products.</li>
          <li>A check of each country&apos;s rules before any supply is considered.</li>
        </ul>
      </section>

      <p className="rounded-md border border-border bg-muted p-4 text-sm text-muted-foreground">
        This is a static concept preview. Nothing on the page is interactive, and no stock, price or
        availability is real.
      </p>
    </article>
  );
}
