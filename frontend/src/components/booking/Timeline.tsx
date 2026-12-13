"use client";

import { Flame, Lock, Check } from "@phosphor-icons/react";
import { cn, formatPrice } from "@/lib/utils";
import type { SlotStatus } from "@/lib/types";

interface TimelineProps {
  slots: SlotStatus[];
  selectedTime?: string;
  basePrice: number;
  currency?: string;
  onSelect: (time: string) => void;
}

function isPeakHour(time: string): boolean {
  const hour = parseInt(time.slice(0, 2), 10);
  return hour >= 19 && hour <= 22;
}

export function Timeline({
  slots,
  selectedTime,
  basePrice,
  currency = "MAD",
  onSelect,
}: TimelineProps) {
  const availableCount = slots.filter(
    (s) => s.status === "available" || s.available === true
  ).length;
  const isLastSlots = availableCount > 0 && availableCount <= 2;

  if (slots.length === 0) {
    return (
      <div className="border border-dashed border-[#F4F1E8]/20 p-6 text-center rounded-sm">
        <p className="text-sm text-[#F4F1E8]/65">
          Aucun créneau publié pour cette date. Essaie un autre jour.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Légende */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#F4F1E8]/80">
            <span className="w-3 h-3 border border-[#F4F1E8]/40 bg-[#0B1F14] inline-block" />
            Libre
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#C6FF3D] font-bold">
            <span className="w-3 h-3 bg-[#C6FF3D] inline-block" />
            Sélectionné
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#FF4B2B] font-bold">
            <Flame size={13} weight="fill" />
            Heure chaude
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#F4F1E8]/40">
            <span className="w-3 h-3 bg-[#F4F1E8]/10 inline-block" />
            Pris
          </span>
        </div>
        <span className="text-xs font-bold tabular-nums text-[#C6FF3D]">
          {availableCount} créneau(x) libre(s)
        </span>
      </div>

      {/* Frise horizontale balayable au pouce */}
      <div
        className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory"
        role="listbox"
        aria-label="Créneaux horaires"
      >
        {slots.map((slot) => {
          const isAvailable = slot.status === "available" || slot.available === true;
          const isSelected = selectedTime === slot.time;
          const peak = isPeakHour(slot.time);

          return (
            <button
              key={slot.time}
              type="button"
              role="option"
              aria-selected={isSelected}
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelect(slot.time)}
              className={cn(
                "snap-start shrink-0 min-w-[116px] min-h-[112px] p-3.5 rounded-sm border-2 flex flex-col justify-between text-left transition-all",
                !isAvailable &&
                  "border-[#F4F1E8]/10 bg-[#0B1F14]/50 text-[#F4F1E8]/30 cursor-not-allowed",
                isAvailable &&
                  !isSelected &&
                  "border-[#F4F1E8]/25 bg-[#0B1F14] text-[#F4F1E8] hover:border-[#C6FF3D] cursor-pointer",
                isSelected &&
                  "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14] shadow-[4px_4px_0_#07140D] cursor-pointer"
              )}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-wider",
                    isSelected
                      ? "text-[#0B1F14]"
                      : !isAvailable
                        ? "text-[#F4F1E8]/35"
                        : peak
                          ? "text-[#FF4B2B]"
                          : "text-[#C6FF3D]"
                  )}
                >
                  {!isAvailable
                    ? "Pris"
                    : isLastSlots
                      ? "Dernier"
                      : peak
                        ? "Chaud"
                        : "Libre"}
                </span>

                {!isAvailable ? (
                  <Lock size={13} weight="bold" />
                ) : isSelected ? (
                  <Check size={14} weight="bold" />
                ) : peak ? (
                  <Flame size={13} weight="fill" className="text-[#FF4B2B]" />
                ) : null}
              </div>

              <div
                className={cn(
                  "font-display font-black text-3xl leading-none tabular-nums",
                  !isAvailable && "line-through"
                )}
              >
                {slot.time.slice(0, 5)}
              </div>

              <div
                className={cn(
                  "text-xs font-bold tabular-nums",
                  isSelected
                    ? "text-[#0B1F14]/85"
                    : !isAvailable
                      ? "text-[#F4F1E8]/30"
                      : "text-[#F4F1E8]/75"
                )}
              >
                {formatPrice(basePrice, currency)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
