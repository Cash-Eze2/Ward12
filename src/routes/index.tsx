import { createFileRoute, Link } from "@tanstack/react-router";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ward12 · Health-system planner" },
      {
        name: "description",
        content: "Ward12 synthetic health-system workforce and strain planner.",
      },
      { property: "og:title", content: "Ward12 · Health-system planner" },
      {
        property: "og:description",
        content: "Ward12 synthetic health-system workforce and strain planner.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/find-care"
          className="block min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Card className="h-full min-h-48 transition-colors hover:bg-accent">
            <CardHeader className="space-y-3 p-6">
              <CardTitle className="text-2xl">I need care</CardTitle>
              <CardDescription className="text-base leading-relaxed">
                Decide whether a minor health problem needs self-care, a pharmacy, a clinic, or
                emergency care.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link
          to="/planner"
          className="block min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Card className="h-full min-h-48 transition-colors hover:bg-accent">
            <CardHeader className="space-y-3 p-6">
              <CardTitle className="text-2xl">I&apos;m a health planner</CardTitle>
              <CardDescription className="text-base leading-relaxed">
                See which countries have the most workforce pressure and how much a pharmacy-first
                pathway could help.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        No sign-in needed. In a real deployment the planner dashboard would sit behind
        authentication.
      </p>
    </section>
  );
}
