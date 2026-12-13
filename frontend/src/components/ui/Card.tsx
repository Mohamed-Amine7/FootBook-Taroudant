"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "glass" | "solid" | "glow" | "outline" | "pitch" | "ticket";
  hoverEffect?: boolean;
  watermark?: string;
}

export function Card({
  variant = "solid",
  hoverEffect = false,
  watermark,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-sm transition-all duration-200",
        (variant === "glass" || variant === "solid") &&
          "bg-[#07140D] border border-[#F4F1E8]/15",
        (variant === "glow" || variant === "pitch") &&
          "bg-[#07140D] border-2 border-[#C6FF3D]/60 shadow-[4px_4px_0_#C6FF3D]",
        variant === "outline" &&
          "bg-transparent border border-[#F4F1E8]/25",
        variant === "ticket" &&
          "bg-[#F4F1E8] text-[#0B1F14] border-2 border-[#07140D] shadow-[6px_6px_0_#07140D]",
        hoverEffect &&
          "hover:-translate-y-0.5 hover:border-[#C6FF3D] hover:shadow-[4px_4px_0_#C6FF3D]",
        className
      )}
      {...props}
    >
      {watermark && (
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-2 -bottom-5 font-display font-black text-[7rem] leading-none text-[#F4F1E8]/[0.04]"
        >
          {watermark}
        </span>
      )}
      {children}
    </div>
  );
}
