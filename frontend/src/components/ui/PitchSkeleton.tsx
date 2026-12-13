"use client";

import { cn } from "@/lib/utils";

interface PitchSkeletonProps {
  className?: string;
  label?: string;
}

export function PitchSkeleton({ className, label }: PitchSkeletonProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-sm border border-[#F4F1E8]/15 bg-[#07140D] p-5 flex flex-col justify-between min-h-[260px]",
        className
      )}
      aria-busy="true"
      aria-label={label ?? "Chargement du terrain"}
    >
      {/* Tracé terrain en chargement */}
      <svg
        className="w-full h-36 opacity-30 animate-pulse"
        viewBox="0 0 320 140"
        fill="none"
        aria-hidden="true"
      >
        <rect x="4" y="4" width="312" height="132" stroke="#F4F1E8" strokeWidth="1.5" strokeDasharray="6 4" />
        <line x1="160" y1="4" x2="160" y2="136" stroke="#F4F1E8" strokeWidth="1.2" />
        <circle cx="160" cy="70" r="24" stroke="#C6FF3D" strokeWidth="1.5" />
        <rect x="4" y="40" width="36" height="60" stroke="#F4F1E8" strokeWidth="1.2" />
        <rect x="280" y="40" width="36" height="60" stroke="#F4F1E8" strokeWidth="1.2" />
      </svg>

      <div className="space-y-2.5 pt-4">
        <div className="h-5 w-2/3 bg-[#F4F1E8]/10 animate-pulse rounded-sm" />
        <div className="h-3.5 w-1/2 bg-[#F4F1E8]/10 animate-pulse rounded-sm" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-4 w-20 bg-[#C6FF3D]/20 animate-pulse rounded-sm" />
          <div className="h-4 w-16 bg-[#F4F1E8]/10 animate-pulse rounded-sm" />
        </div>
      </div>

      {label && (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
