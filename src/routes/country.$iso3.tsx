import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CountryDetail } from "../components/CountryDetail";
import { Button } from "../components/ui/button";
import { dataset } from "../lib/dataset";

export const Route = createFileRoute("/country/$iso3")({
  loader: ({ params }) => {
    const country = dataset.countries.find((c) => c.iso3 === params.iso3);
    if (!country) throw notFound();
    return country;
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.country_name ?? "Country unavailable"} · Ward12`;
    const description = `Staffing, health-system strain and capacity estimates for ${loaderData?.country_name ?? "a country"} on Ward12's synthetic dataset.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: CountryPage,
});

function CountryPage() {
  const country = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Button asChild variant="outline">
        <Link to="/planner">← Planner dashboard</Link>
      </Button>
      <CountryDetail key={country.iso3} c={country} />
    </div>
  );
}
