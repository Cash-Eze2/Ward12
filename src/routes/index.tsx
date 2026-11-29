import { createFileRoute, redirect } from "@tanstack/react-router";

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
  beforeLoad: () => {
    throw redirect({ to: "/planner" });
  },
});
