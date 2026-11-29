import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "Planner · Care Planner" },
      { name: "description", content: "Planner dashboard on a synthetic dataset." },
      { property: "og:title", content: "Planner · Care Planner" },
      { property: "og:description", content: "Planner dashboard on a synthetic dataset." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Planner dashboard</h1>
      <p className="mt-3 text-muted-foreground">Waiting for the dataset (src/data/data.json) to build the dashboard.</p>
    </section>
  );
}
