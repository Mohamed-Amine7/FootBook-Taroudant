"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  List,
  SquaresFour,
  X,
  Lightning,
  House,
  ArrowsDownUp,
  MapPin,
} from "@phosphor-icons/react";
import { FieldCard } from "@/components/ui/FieldCard";
import { PitchPlan } from "@/components/booking/PitchPlan";
import { PitchSkeleton } from "@/components/ui/PitchSkeleton";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getFields, type FieldFilters } from "@/services/fields.service";
import { cn } from "@/lib/utils";
import { ProtectedRoute } from "@/context/AuthContext";

const FORMAT_OPTIONS = [
  { value: "", label: "Tous" },
  { value: "5v5", label: "5 vs 5" },
  { value: "7v7", label: "7 vs 7" },
  { value: "11v11", label: "11 vs 11" },
];

const PRICE_OPTIONS = [
  { value: 0, label: "Tous prix" },
  { value: 300, label: "≤ 300 MAD/h" },
  { value: 450, label: "≤ 450 MAD/h" },
  { value: 600, label: "≤ 600 MAD/h" },
];

function TerrainsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [format, setFormat] = useState(searchParams.get("fieldType") ?? "");
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [indoorOnly, setIndoorOnly] = useState<boolean>(false);
  const [lightsOnly, setLightsOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"price-asc" | "price-desc" | "name">("price-asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const queryFilters: FieldFilters = useMemo(
    () => ({
      fieldType: format || undefined,
      maxPrice: maxPrice > 0 ? maxPrice : undefined,
      indoor: indoorOnly ? true : undefined,
      hasLights: lightsOnly ? true : undefined,
    }),
    [format, maxPrice, indoorOnly, lightsOnly]
  );

  const { data: allFields = [] } = useQuery({
    queryKey: ["fields-all"],
    queryFn: () => getFields(),
  });

  const { data: rawFields = [], isLoading } = useQuery({
    queryKey: ["fields", queryFilters],
    queryFn: () => getFields(queryFilters),
  });

  const sortedFields = useMemo(() => {
    const list = [...rawFields];
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.pricePerHour - b.pricePerHour);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.pricePerHour - a.pricePerHour);
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [rawFields, sortBy]);

  const activeFiltersCount =
    (format ? 1 : 0) +
    (maxPrice > 0 ? 1 : 0) +
    (indoorOnly ? 1 : 0) +
    (lightsOnly ? 1 : 0);

  const resetAllFilters = () => {
    setFormat("");
    setMaxPrice(0);
    setIndoorOnly(false);
    setLightsOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#0B1F14] stadium-grain text-[#F4F1E8] pb-24">
      {/* ── En-tête Stade ────────────────────────────────────────── */}
      <div className="border-b border-[#F4F1E8]/15 bg-[#07140D] py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <Chip variant="hot" icon={<MapPin size={12} weight="fill" />}>
              Taroudant · En nocturne
            </Chip>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[#F4F1E8] tracking-tight leading-none">
              Terrains du <span className="text-[#C6FF3D]">complexe</span>
            </h1>
            <p className="text-sm text-[#F4F1E8]/70 max-w-xl">
              Tape sur la zone du plan ou filtre par format pour trouver ta pelouse ce soir.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="min-h-[44px] flex items-center rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] px-4 text-xs font-bold tabular-nums text-[#F4F1E8]/80">
              <strong className="text-[#C6FF3D] text-base mr-1.5">{sortedFields.length}</strong> terrain(s)
            </div>

            <div className="rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] p-1 flex items-center">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "min-h-[36px] min-w-[36px] flex items-center justify-center rounded-sm transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-[#C6FF3D] text-[#0B1F14]"
                    : "text-[#F4F1E8]/60 hover:text-[#F4F1E8]"
                )}
                title="Vue grille"
                aria-label="Vue grille"
              >
                <SquaresFour size={18} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "min-h-[36px] min-w-[36px] flex items-center justify-center rounded-sm transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-[#C6FF3D] text-[#0B1F14]"
                    : "text-[#F4F1E8]/60 hover:text-[#F4F1E8]"
                )}
                title="Vue liste"
                aria-label="Vue liste"
              >
                <List size={18} weight="bold" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* ── Plan du complexe interactif ─────────────────────────── */}
        <PitchPlan
          fields={allFields}
          selectedFormat={format}
          onSelectFormat={setFormat}
          onSelectField={(fieldId) => router.push(`/terrains/${fieldId}`)}
        />

        {/* ── Barre de filtres tactiles ───────────────────────────── */}
        <div className="border border-[#F4F1E8]/15 bg-[#07140D] p-4 rounded-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={cn(
                      "min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer",
                      active
                        ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14]"
                        : "border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8]/70 hover:border-[#C6FF3D]"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}

              {PRICE_OPTIONS.map((opt) => {
                const active = maxPrice === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMaxPrice(opt.value)}
                    className={cn(
                      "min-h-[44px] px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer tabular-nums",
                      active
                        ? "border-[#F4F1E8] bg-[#F4F1E8] text-[#0B1F14]"
                        : "border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8]/70 hover:border-[#F4F1E8]"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIndoorOnly(!indoorOnly)}
                className={cn(
                  "min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer",
                  indoorOnly
                    ? "border-[#FF4B2B] bg-[#FF4B2B] text-[#F4F1E8]"
                    : "border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8]/70 hover:border-[#FF4B2B]"
                )}
              >
                <House size={14} weight="bold" />
                Couvert
              </button>

              <button
                type="button"
                onClick={() => setLightsOnly(!lightsOnly)}
                className={cn(
                  "min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer",
                  lightsOnly
                    ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14]"
                    : "border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8]/70 hover:border-[#C6FF3D]"
                )}
              >
                <Lightning size={14} weight="fill" />
                Nocturne
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="min-h-[44px] flex items-center rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] px-3">
                <ArrowsDownUp size={16} weight="bold" className="text-[#C6FF3D] mr-2 shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-transparent text-[#F4F1E8] text-xs font-bold uppercase tracking-wider outline-none cursor-pointer"
                  aria-label="Trier par"
                >
                  <option value="price-asc" className="bg-[#07140D]">Prix croissant</option>
                  <option value="price-desc" className="bg-[#07140D]">Prix décroissant</option>
                  <option value="name" className="bg-[#07140D]">Nom A-Z</option>
                </select>
              </div>

              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 text-xs font-bold text-[#FF4B2B] hover:underline uppercase tracking-wider cursor-pointer"
                >
                  <X size={14} weight="bold" />
                  Effacer ({activeFiltersCount})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Résultats ───────────────────────────────────────────── */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <PitchSkeleton label="Chargement des terrains" />
            <PitchSkeleton />
            <PitchSkeleton />
          </div>
        ) : sortedFields.length === 0 ? (
          <div className="border-2 border-dashed border-[#F4F1E8]/20 p-12 text-center max-w-md mx-auto space-y-4 rounded-sm">
            <h3 className="font-display text-3xl font-black uppercase text-[#F4F1E8]">
              Aucun terrain trouvé
            </h3>
            <p className="text-[#F4F1E8]/65 text-sm">
              Ajuste tes critères pour voir les autres pelouses disponibles.
            </p>
            <Button variant="primary" size="sm" onClick={resetAllFilters}>
              Tout afficher
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "flex flex-col gap-4"
            )}
          >
            {sortedFields.map((field, i) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
              >
                <FieldCard
                  field={field}
                  index={i}
                  isHot={i === 0}
                  onClick={() => router.push(`/terrains/${field.id}`)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default function TerrainsPage() {
  return (
    <ProtectedRoute>
      <Suspense>
        <TerrainsContent />
      </Suspense>
    </ProtectedRoute>
  );
}
