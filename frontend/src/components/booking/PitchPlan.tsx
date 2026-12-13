"use client";

import { cn } from "@/lib/utils";
import type { Field } from "@/lib/types";

interface PitchPlanProps {
  fields: Field[];
  selectedFormat: string;
  onSelectFormat: (format: string) => void;
  onSelectField?: (fieldId: string) => void;
}

const ZONES = [
  {
    format: "5v5",
    label: "Zone 5 vs 5",
    sub: "Synthétique rapide",
    colSpan: "md:col-span-4",
  },
  {
    format: "7v7",
    label: "Zone 7 vs 7",
    sub: "Grand jeu nocturne",
    colSpan: "md:col-span-4",
  },
  {
    format: "11v11",
    label: "Stade 11 vs 11",
    sub: "Pleine grandeur",
    colSpan: "md:col-span-4",
  },
];

export function PitchPlan({
  fields,
  selectedFormat,
  onSelectFormat,
  onSelectField,
}: PitchPlanProps) {
  return (
    <div className="border-2 border-[#F4F1E8]/20 bg-[#07140D] p-4 sm:p-6 rounded-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6FF3D]">
            Plan du complexe · Taroudant
          </span>
          <h2 className="font-display font-black text-2xl sm:text-3xl uppercase text-[#F4F1E8] leading-none">
            Tape directement sur un terrain
          </h2>
        </div>
        {selectedFormat && (
          <button
            type="button"
            onClick={() => onSelectFormat("")}
            className="min-h-[44px] px-4 border border-[#F4F1E8]/25 text-xs font-bold uppercase tracking-wider text-[#F4F1E8] hover:border-[#C6FF3D] hover:text-[#C6FF3D] rounded-sm transition-colors cursor-pointer"
          >
            Voir tout le complexe
          </button>
        )}
      </div>

      {/* Plan interactif SVG + zones tactiles */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {ZONES.map((zone) => {
          const matching = fields.filter(
            (f) => f.fieldType?.toLowerCase() === zone.format.toLowerCase()
          );
          const isSelected = selectedFormat.toLowerCase() === zone.format.toLowerCase();

          return (
            <div
              key={zone.format}
              className={cn(
                zone.colSpan,
                "relative border-2 rounded-sm p-4 transition-all flex flex-col justify-between min-h-[180px] overflow-hidden",
                isSelected
                  ? "border-[#C6FF3D] bg-[#0B1F14] shadow-[4px_4px_0_#C6FF3D]"
                  : "border-[#F4F1E8]/20 bg-[#0B1F14]/70 hover:border-[#C6FF3D]/70"
              )}
            >
              {/* Tracé terrain en fond */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
                viewBox="0 0 240 160"
                fill="none"
                preserveAspectRatio="none"
              >
                <rect x="8" y="8" width="224" height="144" stroke={isSelected ? "#C6FF3D" : "#F4F1E8"} strokeWidth="1.5" />
                <line x1="120" y1="8" x2="120" y2="152" stroke={isSelected ? "#C6FF3D" : "#F4F1E8"} strokeWidth="1.2" />
                <circle cx="120" cy="80" r="22" stroke={isSelected ? "#C6FF3D" : "#F4F1E8"} strokeWidth="1.2" />
                <rect x="8" y="45" width="26" height="70" stroke={isSelected ? "#C6FF3D" : "#F4F1E8"} strokeWidth="1.2" />
                <rect x="206" y="45" width="26" height="70" stroke={isSelected ? "#C6FF3D" : "#F4F1E8"} strokeWidth="1.2" />
              </svg>

              <button
                type="button"
                onClick={() => onSelectFormat(isSelected ? "" : zone.format)}
                className="relative z-10 text-left w-full cursor-pointer space-y-1 min-h-[44px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "font-display font-black text-3xl uppercase leading-none",
                      isSelected ? "text-[#C6FF3D]" : "text-[#F4F1E8]"
                    )}
                  >
                    {zone.label}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-bold uppercase tabular-nums bg-[#07140D] border border-[#F4F1E8]/20 text-[#C6FF3D] rounded-sm">
                    {matching.length} disp.
                  </span>
                </div>
                <p className="text-xs text-[#F4F1E8]/65">{zone.sub}</p>
              </button>

              {/* Accès direct aux terrains de la zone */}
              {matching.length > 0 && (
                <div className="relative z-10 flex flex-wrap gap-1.5 pt-3">
                  {matching.slice(0, 3).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onSelectField?.(f.id)}
                      className="min-h-[36px] px-2.5 py-1 text-xs font-bold bg-[#07140D] border border-[#F4F1E8]/25 hover:border-[#C6FF3D] hover:text-[#C6FF3D] text-[#F4F1E8] rounded-sm transition-colors cursor-pointer truncate max-w-[160px]"
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
