import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Filter,
  Package,
  Pill,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/concept")({
  head: () => ({
    meta: [
      { title: "Concept Preview · Ward12" },
      {
        name: "description",
        content:
          "Interactive mockup illustrating a redistributive supply chain for affordable, near-expiry essential pharmaceuticals.",
      },
      { property: "og:title", content: "Concept Preview · Ward12" },
      {
        property: "og:description",
        content:
          "Interactive mockup illustrating a redistributive supply chain for affordable, near-expiry essential pharmaceuticals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConceptPage,
});

interface StockLot {
  id: string;
  medication: string;
  category: "Antibiotics" | "Chronic Care" | "Primary Relief" | "Respiratory";
  sourceFacility: string;
  facilityType: "Regional Hospital" | "Central Depot" | "Private Distributor";
  unitsAvailable: number;
  daysToExpiry: number;
  discountPct: number;
  unitPriceUsd: number;
  coldChain: boolean;
}

const MOCK_STOCK_LOTS: StockLot[] = [
  {
    id: "LOT-401",
    medication: "Amoxicillin 500mg Capsules (30-pack)",
    category: "Antibiotics",
    sourceFacility: "St. Jude Regional Medical Depot",
    facilityType: "Central Depot",
    unitsAvailable: 1450,
    daysToExpiry: 24,
    discountPct: 72,
    unitPriceUsd: 1.4,
    coldChain: false,
  },
  {
    id: "LOT-402",
    medication: "Salbutamol 100mcg Inhaler (200 doses)",
    category: "Respiratory",
    sourceFacility: "Metro General Hospital Pharmacy",
    facilityType: "Regional Hospital",
    unitsAvailable: 620,
    daysToExpiry: 38,
    discountPct: 60,
    unitPriceUsd: 2.1,
    coldChain: false,
  },
  {
    id: "LOT-403",
    medication: "Metformin HCl 850mg Tablets (60-pack)",
    category: "Chronic Care",
    sourceFacility: "Apex Health Wholesale Hub",
    facilityType: "Private Distributor",
    unitsAvailable: 3100,
    daysToExpiry: 52,
    discountPct: 50,
    unitPriceUsd: 1.85,
    coldChain: false,
  },
  {
    id: "LOT-404",
    medication: "Oral Rehydration Salts (ORS) Sachets (50-box)",
    category: "Primary Relief",
    sourceFacility: "Northern District Supply Warehouse",
    facilityType: "Central Depot",
    unitsAvailable: 4800,
    daysToExpiry: 19,
    discountPct: 80,
    unitPriceUsd: 0.95,
    coldChain: false,
  },
  {
    id: "LOT-405",
    medication: "Insulin Glargine 100U/mL Vials (5-pack)",
    category: "Chronic Care",
    sourceFacility: "University Teaching Hospital Store",
    facilityType: "Regional Hospital",
    unitsAvailable: 280,
    daysToExpiry: 28,
    discountPct: 68,
    unitPriceUsd: 8.5,
    coldChain: true,
  },
  {
    id: "LOT-406",
    medication: "Ibuprofen 400mg Film-Coated Tabs (100-pack)",
    category: "Primary Relief",
    sourceFacility: "Harborview Regional Logistics",
    facilityType: "Private Distributor",
    unitsAvailable: 2200,
    daysToExpiry: 64,
    discountPct: 45,
    unitPriceUsd: 1.6,
    coldChain: false,
  },
];

function ConceptPage() {
  const [category, setCategory] = useState<string>("All");
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [claimedIds, setClaimedIds] = useState<Record<string, boolean>>({});

  const filteredLots = useMemo(() => {
    return MOCK_STOCK_LOTS.filter((lot) => {
      if (category !== "All" && lot.category !== category) return false;
      if (urgentOnly && lot.daysToExpiry > 30) return false;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase().trim();
        const matchesMed = lot.medication.toLowerCase().includes(q);
        const matchesSource = lot.sourceFacility.toLowerCase().includes(q);
        const matchesId = lot.id.toLowerCase().includes(q);
        if (!matchesMed && !matchesSource && !matchesId) return false;
      }
      return true;
    });
  }, [category, urgentOnly, searchQuery]);

  const totalUnitsAvailable = useMemo(
    () => MOCK_STOCK_LOTS.reduce((acc, item) => acc + item.unitsAvailable, 0),
    []
  );

  const urgentCount = useMemo(
    () => MOCK_STOCK_LOTS.filter((item) => item.daysToExpiry <= 30).length,
    []
  );

  const claimedCount = useMemo(
    () => Object.values(claimedIds).filter(Boolean).length,
    [claimedIds]
  );

  const hasActiveFilters =
    category !== "All" || urgentOnly || searchQuery.trim() !== "";

  const resetFilters = () => {
    setCategory("All");
    setUrgentOnly(false);
    setSearchQuery("");
  };

  const toggleClaim = (id: string) => {
    setClaimedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:py-12">
      {/* Hero Header (Matches index.tsx) */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-50/50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Concept Preview · Synthetic Supply-Chain Mockup</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Affordable Access via{" "}
            <span className="bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-cyan-400">
              Near-Expiry Redistribution
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            When patients are safely routed to community pharmacies instead of crowded hospitals, pharmacies need affordable stock. This concept models how short-dated surplus medicines move from central depots to local shelves before expiration.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            to="/find-care"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-teal-500/30 bg-teal-50/50 px-4 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100/60 dark:bg-teal-950/40 dark:text-teal-300"
          >
            Test Symptom Router
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section
        aria-label="Redistribution Metrics"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="border-border/80 transition-all hover:border-teal-500/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider">
              Surplus Stock
            </CardDescription>
            <Package className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
              {totalUnitsAvailable.toLocaleString()}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Quality-verified packs ready
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-500/30 bg-amber-50/30 transition-all hover:border-amber-500/50 dark:bg-amber-950/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Urgent (&le; 30 Days)
            </CardDescription>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
              {urgentCount} Lots
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Priority pharmacy transfer
            </p>
          </CardContent>
        </Card>

        <Card className="border-cyan-500/30 bg-cyan-50/30 transition-all hover:border-cyan-500/50 dark:bg-cyan-950/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
              Avg. Price Drop
            </CardDescription>
            <TrendingDown className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums text-cyan-700 dark:text-cyan-300 sm:text-3xl">
              -62%
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Lower patient out-of-pocket cost
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80 transition-all hover:border-teal-500/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">