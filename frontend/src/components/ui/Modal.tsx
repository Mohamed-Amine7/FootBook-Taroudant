"use client";

import { useEffect } from "react";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  className,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#07140D]/85 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          "w-full sm:max-w-lg bg-[#0B1F14] border-t-2 sm:border-2 border-[#F4F1E8]/25 rounded-t-sm sm:rounded-sm shadow-[6px_6px_0_#07140D] max-h-[90dvh] overflow-y-auto",
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F4F1E8]/15 px-5 py-4">
          <div>
            {subtitle && (
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#C6FF3D]">
                {subtitle}
              </p>
            )}
            <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8] tracking-tight">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#F4F1E8]/20 text-[#F4F1E8] hover:border-[#C6FF3D] hover:text-[#C6FF3D] rounded-sm transition-colors cursor-pointer"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
