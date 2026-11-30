import { createFileRoute, redirect } from "@tanstack/react-router";

// Old placeholder path; the care tool now lives at /find-care.
export const Route = createFileRoute("/check")({
  beforeLoad: () => {
    throw redirect({ to: "/find-care", statusCode: 301 });
  },
});