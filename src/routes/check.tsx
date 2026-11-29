import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/check")({
  head: () => ({
    meta: [
      { title: "Check · Care Planner" },
      { name: "description", content: "Symptom routing tool, coming soon." },
      { property: "og:title", content: "Check · Care Planner" },
      { property: "og:description", content: "Symptom routing tool, coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Symptom routing tool, coming soon</h1>
      <p className="mt-3 text-muted-foreground">This tool is in development.</p>
    </section>
  );
}
