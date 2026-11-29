import { Link } from "@tanstack/react-router";

const links = [
  { to: "/planner", label: "Planner" },
  { to: "/method", label: "Method" },
  { to: "/concept", label: "Concept" },
  { to: "/check", label: "Check a symptom" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-card">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div
        role="note"
        className="bg-warning px-4 py-2 text-center text-sm font-medium text-warning-foreground"
      >
        Prototype on a synthetic dataset. Not medical advice. Figures are not real-world evidence.
      </div>
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <Link to="/planner" className="text-lg font-semibold tracking-tight text-foreground">
          Ward12
        </Link>
        <ul className="flex flex-wrap gap-1">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
                activeProps={{ className: "bg-secondary text-foreground", "aria-current": "page" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
