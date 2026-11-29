import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/concept")({
  head: () => ({
    meta: [
      { title: "Concept · Care Planner" },
      { name: "description", content: "Concept overview, coming soon." },
      { property: "og:title", content: "Concept · Care Planner" },
      { property: "og:description", content: "Concept overview, coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Concept</h1>
      <p className="mt-3 text-muted-foreground">Coming soon.</p>
    </section>
  );
}
