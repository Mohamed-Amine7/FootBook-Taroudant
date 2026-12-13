"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ChipVariant = "default" | "hot" | "alert" | "active" | "chalk";

interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  icon?: React.ReactNode;
}

const chipStyles: Record<ChipVariant, string> = {
  default: "bg-[#0B1F14] text-[#F4F1E8]/80 border-[#F4F1E8]/20",
  hot: "bg-[#C6FF3D] text-[#0B1F14] border-[#C6FF3D] font-bold",
  active: "bg-[#C6FF3D]/15 text-[#C6FF3D] border-[#C6FF3D]/50 font-bold",
  alert: "bg-[#FF4B2B] text-[#F4F1E8] border-[#FF4B2B] font-bold",
  chalk: "bg-[#F4F1E8] text-[#0B1F14] border-[#F4F1E8] font-bold",
};

export function Chip({
  variant = "default",
  icon,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[11px] uppercase tracking-wider leading-none whitespace-nowrap",
        chipStyles[variant],
        className
      )}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}
