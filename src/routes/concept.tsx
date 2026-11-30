import { createFileRoute } from "@tanstack/react-router";
import { useState, useId } from "react";
import {
  Leaf,
  Recycle,
  AlertTriangle,
  TrendingDown,
  ShieldCheck,
  Building2,
  DollarSign,
  PackageCheck,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/concept")({
  head: () => ({
    meta: [
      { title: "Essential Supplies & Eco-Impact · Ward12" },
      {
        name: "description",
        content:
          "Concept preview: FEFO redistribution of near-expiry essential medicines to reduce procurement waste and carbon emissions.",
      },
      { property: "og:title", content: "Essential Supplies & Eco-Impact · Ward12" },
      {
        property: "og:description",
        content:
          "Concept preview: FEFO redistribution of near-expiry essential medicines to reduce procurement waste and carbon emissions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConceptPage,
});

// Fictional sample batch data
interface StockBatch {
  id: string;
  name: string;
  category: "Antibiotic" | "Maternal & Child" | "Chronic NCD" | "Analgesic";
  facility: string;
  region: string;
  units: number;
  monthsLeft: number;
  discountPct: number;
  avgWeightGrams: number; // weight of active drug & blister pack
  replacementCostUsd: number;
}

const SAMPLE_BATCHES: StockBatch[] = [
  {
    id: "b1",
    name: "Amoxicillin 500 mg capsules",
    category: "Antibiotic",
    facility: "Riverbend Community Pharmacy",
    region: "Lakeside District",
    units: 12000,
    monthsLeft: 7,
    discountPct: 40,
    avgWeightGrams: 35,
    replacementCostUsd: 1.8,
  },
  {
    id: "b2",
    name: "Oral Rehydration Salts (ORS + Zinc)",
    category: "Maternal & Child",
    facility: "Market Lane Dispensary",
    region: "Riverside District",
    units: 25000,
    monthsLeft: 9,
    discountPct: 30,
    avgWeightGrams: 50,
    replacementCostUsd: 0.6,
  },
  {
    id: "b3",
    name: "Metformin 500 mg tablets",
    category: "Chronic NCD",
    facility: "Bayview Medicine Point",
    region: "Coastal District",
    units: 18000,
    monthsLeft: 10,
    discountPct: 35,
    avgWeightGrams: 40,
    replacementCostUsd: 1.2,
  },
  {
    id: "b4",
    name: "Paracetamol 500 mg tablets",
    category: "Analgesic",
    facility: "Sunrise Health Chemist",
    region: "Eastern Highlands",
    units: 30000,
    monthsLeft: 11,
    discountPct: 55,
    avgWeightGrams: 30,
    replacementCostUsd: 0.45,
  },
  {
    id: "b5",
    name: "Ibuprofen 200 mg tablets",
    category: "Analgesic",
    facility: "Hilltop Care Pharmacy",
    region: "Southern Valley",
    units: 14000,
    monthsLeft: 6,
    discountPct: 45,
    avgWeightGrams: 28,
    replacementCostUsd: 0.8,
  },
];

function ConceptPage() {
  const unitsSliderId = useId();
  const efficiencySliderId = useId();

  // Interactive scenario controls
  const [targetBatchVolume, setTargetBatchVolume] = useState<number>(50000); // units/month
  const [redistributionEfficiency, setRedistributionEfficiency] = useState<number>(85); // 85% absorbed before expiry

  // Environmental & Economic impact formulas (synthetic baseline indicators)
  // - 1 unit diverted avoids ~38g of pharmaceutical incinerator waste
  // - Lifecycle emissions of manufacturing + overseas air-freight replacement = ~0.082 kg CO2e per unit
  // - Average replacement cost saved per unit = ~$0.95
  const unitsAbsorbed = Math.round(targetBatchVolume * (redistributionEfficiency / 100));
  const wasteAvertedKg = Math.round((unitsAbsorbed * 38) / 1000);
  const co2AvoidedTons = ((unitsAbsorbed * 0.082) / 1000).toFixed(1);
  const procurementBudgetSavedUsd = Math.round(unitsAbsorbed * 0.95);
  const stockoutRiskMitigationPct = Math.min(92, Math.round(redistributionEfficiency * 0.9));

  return (
    <article className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      {/* Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-xs font-semibold text-warning-foreground">
          <AlertTriangle className="h-3.5 w-3.5" />
          Concept preview: not a working feature
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Essential Medical Supplies & Eco-Impact Model
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          A closed-loop FEFO (First-Expired, First-Out) exchange mechanism that redirects
          surplus, near-expiry medications to high-demand community pharmacies. Eliminates
          stockouts, prevents hazardous incinerator emissions, and avoids duplicate overseas
          procurement.
        </p>
      </header>

      {/* Live Interactive Impact Simulator */}
      <section
        aria-labelledby="simulator-heading"
        className="rounded-xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="simulator-heading" className="text-xl font-semibold tracking-tight text-foreground">
              Redistribution & Environmental Impact Simulator
            </h2>
            <p className="text-sm text-muted-foreground">
              Simulate health district inventory pooling across secondary clinics and community
              dispensaries.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
            <Recycle className="h-3.5 w-3.5" /> FEFO Model
          </span>
        </div>

        {/* Sliders */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-4">
            <div className="flex justify-between text-sm">
              <label htmlFor={unitsSliderId} className="font-medium text-foreground">
                Monthly Pooled Inventory
              </label>
              <span className="font-semibold tabular-nums text-primary">
                {targetBatchVolume.toLocaleString()} units
              </span>
            </div>
            <input
              id={unitsSliderId}
              type="range"
              min={10000}
              max={150000}
              step={5000}
              value={targetBatchVolume}
              onChange={(e) => setTargetBatchVolume(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <p className="text-xs text-muted-foreground">
              Total volume of verified, near-expiry essential medicines across the regional cluster.
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-border/60 bg-muted/30 p-4">
            <div className="flex justify-between text-sm">
              <label htmlFor={efficiencySliderId} className="font-medium text-foreground">
                Redistribution Absorption Rate
              </label>
              <span className="font-semibold tabular-nums text-primary">
                {redistributionEfficiency}%
              </span>
            </div>
            <input
              id={efficiencySliderId}
              type="range"
              min={50}
              max={98}
              step={1}
              value={redistributionEfficiency}
              onChange={(e) => setRedistributionEfficiency(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <p className="text-xs text-muted-foreground">
              Percentage of redirected stock dispensed to patients prior to batch expiry date.
            </p>
          </div>
        </div>

        {/* Output Metrics Grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <PackageCheck className="h-4 w-4 text-primary" /> Units Rescued
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
              {unitsAbsorbed.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Dispensed before expiry</p>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Recycle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Waste Diverted
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {wasteAvertedKg.toLocaleString()} kg
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Zero incineration / runoff</p>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Leaf className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Avoided CO₂e
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
              {co2AvoidedTons} t
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Avoided air freight & production</p>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <DollarSign className="h-4 w-4 text-amber-600 dark:text-amber-400" /> Capital Saved
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
              ${procurementBudgetSavedUsd.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Averted duplicate orders</p>
          </div>
        </div>
      </section>

      {/* Three Pillars Strategy */}
      <section aria-labelledby="pillars-heading" className="space-y-4">
        <h2 id="pillars-heading" className="text-xl font-semibold text-foreground">
          Three Mechanisms for System Efficiency & Decarbonization
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <div className="inline-flex rounded-md bg-primary/10 p-2 text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="font-medium text-foreground">1. Zero Stockouts</h3>
            <p className="text-sm text-muted-foreground">
              Connecting primary triage directly to decentralized pharmacy inventory ensures patients
              are routed only to dispensaries with guaranteed active stock.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <div className="inline-flex rounded-md bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
              <TrendingDown className="h-5 w-5" />
            </div>
            <h3 className="font-medium text-foreground">2. Curbing Bullwhip Procurement</h3>
            <p className="text-sm text-muted-foreground">
              Lack of inter-clinic visibility causes central agencies to panic-buy surplus stock.
              Digital ledger pooling eliminates duplicate national emergency orders.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <div className="inline-flex rounded-md bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
              <Leaf className="h-5 w-5" />
            </div>
            <h3 className="font-medium text-foreground">3. Environmental Protection</h3>
            <p className="text-sm text-muted-foreground">
              Prevents the open burning of expired pharmaceuticals that release dioxins, and keeps
              active antibiotics out of groundwater to curb antimicrobial resistance (AMR).
            </p>
          </div>
        </div>
      </section>

      {/* Illustrative Batch Inventory Table */}
      <section aria-labelledby="listings-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="listings-heading" className="text-xl font-semibold text-foreground">
            Fictional Sample Listings (FEFO Active Queue)
          </h2>
          <span className="text-xs text-muted-foreground">Simulated health-district stock</span>
        </div>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Invented near-expiry stock listings for a concept preview
            </caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-3.5 py-2.5 font-semibold text-foreground">
                  Sample Facility
                </th>
                <th scope="col" className="px-3.5 py-2.5 font-semibold text-foreground">
                  Generic Item
                </th>
                <th scope="col" className="px-3.5 py-2.5 font-semibold text-foreground">
                  Category
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-right font-semibold text-foreground">
                  Available Units
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-right font-semibold text-foreground">
                  Discount
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-right font-semibold text-foreground">
                  Shelf Life
                </th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_BATCHES.map((batch) => (
                <tr key={batch.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                  <td className="px-3.5 py-2.5">
                    <p className="font-medium text-foreground">{batch.facility}</p>
                    <p className="text-xs text-muted-foreground">{batch.region}</p>
                  </td>
                  <td className="px-3.5 py-2.5 font-medium text-foreground">{batch.name}</td>
                  <td className="px-3.5 py-2.5">
                    <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground font-medium">
                      {batch.category}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-foreground">
                    {batch.units.toLocaleString()}
                  </td>
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                    {batch.discountPct}% off
                  </td>
                  <td className="px-3.5 py-2.5 text-right tabular-nums text-foreground">
                    {batch.monthsLeft} months left
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Safety & Compliance Protocols */}
      <section aria-labelledby="conditions-heading" className="space-y-3">
        <h2 id="conditions-heading" className="text-xl font-semibold text-foreground flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          Mandatory Safety & Dispensing Guardrails
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong>Complete treatment course guarantee:</strong> Batches must have sufficient shelf
              life to complete the full patient course plus a 30-day buffer.
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong>Cold-chain exclusion:</strong> Thermolabile products (e.g. vaccines, insulin)
              are excluded to prevent compromise from transit temperature spikes.
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong>Pharmacist physical batch release:</strong> Sealed packaging and batch serials
              verified by a licensed health professional prior to redistribution.
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card p-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong>Regulatory alignment:</strong> Full compliance with national essential medicines
              formularies and WHO FEFO distribution guidelines.
            </span>
          </div>
        </div>
      </section>

      {/* Static Disclaimer Banner */}
      <footer className="rounded-lg border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
        This is an illustrative concept preview for the Ward12 hackathon prototype. All facility
        names, batches, and prices are synthetic placeholders. No actual pharmaceutical stock is
        traded or dispensed from this model.
      </footer>
    </article>
  );
}
