"use client";

import { motion } from "framer-motion";
import { MapPin, Lightning, Clock, ArrowUpRight, Flame } from "@phosphor-icons/react";
import { cn, formatPrice, formatFieldType, formatWorkingHours } from "@/lib/utils";
import { FieldPhoto } from "@/components/ui/FieldPhoto";
import { Chip } from "@/components/ui/Chip";
import type { Field } from "@/lib/types";

interface FieldCardProps {
  field: Field;
  onClick?: () => void;
  className?: string;
  isHot?: boolean;
  index?: number;
}

export function FieldCard({ field, onClick, className, isHot, index }: FieldCardProps) {
  const jerseyNum = index !== undefined ? String(index + 1).padStart(2, "0") : undefined;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className={cn(
        "group relative cursor-pointer rounded-sm border border-[#F4F1E8]/20 bg-[#07140D] overflow-hidden",
        "hover:border-[#C6FF3D] hover:shadow-[5px_5px_0_#C6FF3D] transition-all duration-200",
        className
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      aria-label={`Voir le terrain ${field.name}`}
    >
      {/* Visuel terrain ou Photo */}
      <div className="relative h-44 w-full bg-[#0B1F14] overflow-hidden border-b border-[#F4F1E8]/15">
        {field.photoUrl ? (
          <FieldPhoto
            photoUrl={field.photoUrl}
            alt={field.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <svg
            className="absolute inset-0 w-full h-full opacity-30"
            viewBox="0 0 320 140"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <rect x="8" y="8" width="304" height="124" stroke="#F4F1E8" strokeWidth="1.5" />
            <line x1="160" y1="8" x2="160" y2="132" stroke="#F4F1E8" strokeWidth="1.2" />
            <circle cx="160" cy="70" r="24" stroke="#C6FF3D" strokeWidth="1.5" />
            <circle cx="160" cy="70" r="3" fill="#C6FF3D" />
            <rect x="8" y="40" width="34" height="60" stroke="#F4F1E8" strokeWidth="1.2" />
            <rect x="278" y="40" width="34" height="60" stroke="#F4F1E8" strokeWidth="1.2" />
          </svg>
        )}

        {/* Badges haut gauche */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Chip variant="chalk">{formatFieldType(field.fieldType)}</Chip>
          {isHot && (
            <Chip variant="alert" icon={<Flame size={12} weight="fill" />}>
              Terrain chaud
            </Chip>
          )}
        </div>

        {/* Badge Indoor haut droite */}
        {field.indoor && (
          <div className="absolute top-3 right-3">
            <Chip variant="hot">Couvert</Chip>
          </div>
        )}

        {/* Prix monumental bas droite */}
        <div className="absolute bottom-0 right-0 bg-[#C6FF3D] text-[#0B1F14] px-3.5 py-1.5 font-display font-black leading-none flex items-baseline gap-1">
          <span className="text-2xl tabular-nums">{formatPrice(field.pricePerHour, field.currency)}</span>
          <span className="text-xs font-body font-bold uppercase opacity-80">/h</span>
        </div>
      </div>

      {/* Corps */}
      <div className="relative p-5 space-y-3">
        {jerseyNum && (
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-3 bottom-1 font-display font-black text-6xl leading-none text-[#F4F1E8]/[0.04]"
          >
            {jerseyNum}
          </span>
        )}

        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-black text-[#F4F1E8] uppercase text-2xl leading-none tracking-tight group-hover:text-[#C6FF3D] transition-colors">
            {field.name}
          </h3>
          <ArrowUpRight
            size={20}
            weight="bold"
            className="text-[#F4F1E8]/50 group-hover:text-[#C6FF3D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
          />
        </div>

        <div className="flex items-center gap-2 text-[#F4F1E8]/70 text-xs font-medium">
          <MapPin size={14} weight="bold" className="text-[#C6FF3D] shrink-0" />
          <span className="truncate">{field.address || "Taroudant"}</span>
        </div>

        {(field.openTime || field.closeTime) && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#F4F1E8]/75 tabular-nums">
            <Clock size={14} weight="bold" className="text-[#C6FF3D] shrink-0" />
            <span>{formatWorkingHours(field.openTime, field.closeTime)}</span>
          </div>
        )}

        {/* Équipements */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#F4F1E8]/10">
          {field.surfaceType && <Chip variant="default">{field.surfaceType}</Chip>}
          {field.hasLights && (
            <Chip variant="active" icon={<Lightning size={11} weight="fill" />}>
              Nocturne
            </Chip>
          )}
          {field.hasLockerRoom && <Chip variant="default">Vestiaires</Chip>}
          {field.hasParking && <Chip variant="default">Parking</Chip>}
        </div>
      </div>
    </motion.article>
  );
}
