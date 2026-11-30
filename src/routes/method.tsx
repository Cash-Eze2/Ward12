import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Calculator, Gauge, Info, Scale, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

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

const NEED_ROWS: { block: string; indicator: string; weight: number }[] = [
  { block: "Workforce pressure", indicator: "Doctors + nurses per 1,000 (inverted)", weight: 30 },
  { block: "Workforce pressure", indicator: "Vacancy rate", weight: 10 },
  { block: "Workforce pressure", indicator: "Burnout index", weight: 10 },
  { block: "Service strain", indicator: "ED 4-hour performance (inverted)", weight: 20 },
  { block: "Service strain", indicator: "Elective wait", weight: 20 },
  { block: "Service strain", indicator: "ICU occupancy", weight: 10 },
];

const SECTIONS = [
  { id: "need-score", label: "Need score", icon: Gauge },
  { id: "recovery", label: "Recovery tag", icon: TrendingUp },
  { id: "efficiency", label: "Efficiency tag", icon: Scale },
  { id: "estimator", label: "Impact estimator", icon: Calculator },
];

function Formula({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-border bg-muted/40 px-4 py-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-foreground">
      {children}
    </pre>
  );
}

function SectionCard({ id, icon: Icon, title, subtitle, children }: {
  id: string; icon: typeof Gauge; title: string; subtitle: string; children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id={`${id}-heading`} className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-4 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

function MethodPage() {
  return (
    <article className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-xs font-semibold text-warning-foreground">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          All source figures are SYNTHETIC; not real-world evidence
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Method</h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          How the need score, the recovery and efficiency tags, and the impact estimator are defined.
          Scores, ranks and tags are read from the dataset; only the estimator is calculated in the app.
        </p>
      </header>

      <nav aria-label="On this page" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-accent">
            <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>

      <SectionCard id="need-score" icon={Gauge} title="Need score" subtitle="Fixed, per country, 2024">
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            "Region values are population-weighted into country values (quarterly performance averaged over 2024; workforce from the 2024 survey).",
            "Each indicator is standardised across the 32 countries: z = (value - mean) / standard deviation.",
            "Inverted indicators (fewer staff, lower ED performance means more need) have their sign flipped.",
          ].map((t, i) => (
            <li key={i} className="rounded-lg border border-border/60 bg-muted/30 p-4">
              <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
        <div className="grid gap-4 md:grid-cols-2">
          {(["Workforce pressure", "Service strain"] as const).map((block) => (
            <div key={block} className="rounded-lg border border-border p-4">
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="font-semibold">{block}</h3>
                <span className="text-xs font-medium text-muted-foreground">50% of score</span>
              </div>
              <ul className="space-y-3">
                {NEED_ROWS.filter((r) => r.block === block).map((r) => (
                  <li key={r.indicator}>
                    <div className="flex justify-between gap-3">
                      <span className="min-w-0">{r.indicator}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{r.weight}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(r.weight / 30) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Formula>{`Need score   = sum of weight x z   (displayed 0-100 by min-max across countries)
Quadrant axes = each block's weighted sum / 0.5   (split at 0, the 32-country average)
Main drivers  = the three largest positive weighted contributions`}</Formula>
      </SectionCard>

      <SectionCard id="recovery" icon={TrendingUp} title="Recovery tag" subtitle="ED 4-hour performance">
        <p>Baseline = mean over Pre-Pandemic quarters. Recent = mean over 2023-2024. Trough = lowest annual mean.</p>
        <Formula>Progress % = (recent - trough) / (baseline - trough)</Formula>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Recovered", "Recent within 1 point of baseline.", "border-route-self-care"],
            ["Recovering", "ED improved from 2023 to 2024 and progress >= 25%.", "border-route-clinic"],
            ["Still strained", "Otherwise.", "border-route-emergency"],
          ].map(([t, d, c]) => (
            <div key={t} className={`rounded-lg border border-l-4 border-border bg-background p-4 ${c}`}>
              <p className="font-semibold">{t}</p>
              <p className="mt-1 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <p className="flex gap-2 rounded-lg bg-muted/40 p-3 text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          The 25% cut-off is a team choice made after seeing the data (all countries bottomed out in 2022 and progress ranges 19-39%). Show the progress % beside the tag.
        </p>
      </SectionCard>

      <SectionCard id="efficiency" icon={Scale} title="Efficiency tag" subtitle="Compared with income-group peers">
        <p>Regress 2023-24 mean ED performance on log health spend per person with income-group intercepts.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[["below -0.5 SD", "Less efficient than income peers"], ["within +/-0.5 SD", "In line"], ["above +0.5 SD", "More efficient"]].map(([r, l]) => (
            <div key={r} className="rounded-lg border border-border bg-background p-4 text-center">
              <p className="text-xs font-medium text-muted-foreground">Residual {r}</p>
              <p className="mt-1 font-semibold">{l}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard id="estimator" icon={Calculator} title="Impact estimator" subtitle="The only calculation done in the app">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">Tier 1</span>
          <span className="font-semibold">Headline</span>
        </div>
        <Formula>{`Doctor hours freed = population x doctor-delivered consultations per person
                     x diversion x uptake x minutes / 60

Extra effective doctors per 1,000 = hours freed / hours per doctor / population x 1,000

Percent of doctor capacity freed = hours freed /
    (doctors per 1,000 x population / 1,000 x hours per doctor)`}</Formula>
        <div className="grid gap-3 sm:grid-cols-3">
          {[["Low", "low diversion x low uptake"], ["Central", "central x central"], ["High", "high x high"]].map(([t, d]) => (
            <div key={t} className="rounded-lg border border-border/60 bg-muted/30 p-3">
              <p className="font-semibold">{t}</p>
              <p className="text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground">These are joint scenarios, not confidence intervals.</p>
        <p className="rounded-lg bg-warning/40 p-3 text-warning-foreground">
          Doctor-delivered consultations per person (by income group), minutes per doctor-delivered consultation and hours per doctor are PLACEHOLDERS to be sourced.
        </p>
        <div className="border-t border-border pt-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">Tier 2</span>
            <span className="font-semibold">Exploratory only</span>
          </div>
          <p>
            Association between doctors per 1,000 and ED performance / elective wait on a country-year panel, controlling for income group and pandemic phase, with country-bootstrap 95% intervals. The intervals include zero, so this is not a measured or causal effect.
          </p>
        </div>
      </SectionCard>
    </article>
  );
}