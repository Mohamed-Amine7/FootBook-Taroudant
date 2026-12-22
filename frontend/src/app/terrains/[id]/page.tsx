"use client";

import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  Lightning,
  Car,
  Shower,
  Moon,
  Phone,
  ArrowLeft,
  Clock,
  CheckCircle,
  ShieldCheck,
  CalendarBlank,
} from "@phosphor-icons/react";
import { useAuth, ProtectedRoute } from "@/context/AuthContext";
import { getFieldById, getFieldSlots } from "@/services/fields.service";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Timeline } from "@/components/booking/Timeline";
import { FieldPhoto } from "@/components/ui/FieldPhoto";
import { PitchSkeleton } from "@/components/ui/PitchSkeleton";
import { cn, formatPrice, formatFieldType, formatSurface, formatWorkingHours } from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

function getQuickDates() {
  const list: { value: string; label: string; day: string }[] = [];
  const base = new Date();
  for (let i = 0; i < 4; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? "Aujourd'hui"
        : i === 1
          ? "Demain"
          : d.toLocaleDateString("fr-FR", { weekday: "short" });
    const day = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    list.push({ value, label, day });
  }
  return list;
}

export default function TerrainDetailPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const { data: field, isLoading, error } = useQuery({
    queryKey: ["field", id],
    queryFn: () => getFieldById(id),
  });

  const quickDates = useMemo(() => getQuickDates(), []);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [selectedTime, setSelectedTime] = useState<string>("");

  const { data: slots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ["field-slots", id, selectedDate],
    queryFn: () => getFieldSlots(id, selectedDate),
    enabled: !!field,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B1F14] stadium-grain px-4 py-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <PitchSkeleton label="Chargement du terrain" />
          <PitchSkeleton />
        </div>
      </div>
    );
  }

  if (error || !field) {
    return (
      <div className="min-h-screen bg-[#0B1F14] stadium-grain flex flex-col items-center justify-center gap-4 px-4">
        <div className="font-display font-black text-[#F4F1E8]/20 text-8xl leading-none">404</div>
        <p className="text-sm text-[#F4F1E8]/70">Ce terrain est introuvable ou fermé.</p>
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          Retour aux terrains
        </Button>
      </div>
    );
  }

  const equipment = [
    { icon: Lightning, label: "Éclairage nocturne", active: field.hasLights },
    { icon: Car, label: "Parking", active: field.hasParking },
    { icon: Shower, label: "Vestiaires", active: field.hasLockerRoom },
    { icon: Moon, label: "Couvert", active: field.indoor },
  ];

  const handleBookSlot = (time: string) => {
    setSelectedTime(time);
    if (isAuthenticated) {
      router.push(`/reserver?fieldId=${field.id}&date=${selectedDate}&time=${time}`);
    } else {
      router.push(`/login?redirect=${encodeURIComponent(`/reserver?fieldId=${field.id}`)}`);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#0B1F14] stadium-grain pb-24 text-[#F4F1E8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="min-h-[44px] inline-flex items-center gap-2 text-[#F4F1E8]/70 hover:text-[#C6FF3D] text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
            aria-label="Retour"
          >
            <ArrowLeft size={16} weight="bold" />
            <span>Retour au complexe</span>
          </button>

          {/* Hero Terrain */}
          <div className="relative rounded-sm h-64 md:h-80 bg-[#07140D] border-2 border-[#F4F1E8]/20 overflow-hidden">
            {field.photoUrl ? (
              <FieldPhoto photoUrl={field.photoUrl} alt={field.name} className="w-full h-full object-cover" />
            ) : (
              <svg
                className="w-full h-full opacity-25"
                viewBox="0 0 800 300"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="800" height="300" fill="#0B1F14" />
                <rect x="24" y="20" width="752" height="260" fill="none" stroke="#F4F1E8" strokeWidth="2" />
                <line x1="400" y1="20" x2="400" y2="280" stroke="#F4F1E8" strokeWidth="1.5" />
                <circle cx="400" cy="150" r="52" fill="none" stroke="#C6FF3D" strokeWidth="2" />
                <circle cx="400" cy="150" r="6" fill="#C6FF3D" />
              </svg>
            )}

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <Chip variant="chalk">{formatFieldType(field.fieldType)}</Chip>
              {field.hasLights && (
                <Chip variant="hot" icon={<Lightning size={12} weight="fill" />}>
                  Nocturne
                </Chip>
              )}
            </div>

            <div className="absolute bottom-0 right-0 bg-[#C6FF3D] text-[#0B1F14] px-5 py-3 font-display font-black leading-none">
              <div className="text-4xl tabular-nums">{formatPrice(field.pricePerHour, field.currency)}</div>
              <div className="text-xs font-body font-bold uppercase text-right opacity-80">/ heure</div>
            </div>
          </div>

          {/* Grille principale */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-3">
                <h1 className="font-display font-black text-[#F4F1E8] uppercase text-4xl sm:text-6xl leading-[0.95]">
                  {field.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#F4F1E8]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} weight="bold" className="text-[#C6FF3D]" />
                    {field.address || "Taroudant"}
                  </span>
                  {field.phone && (
                    <a href={`tel:${field.phone}`} className="inline-flex items-center gap-1.5 hover:text-[#C6FF3D]">
                      <Phone size={15} weight="bold" className="text-[#C6FF3D]" />
                      <span className="tabular-nums">{field.phone}</span>
                    </a>
                  )}
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock size={15} weight="bold" className="text-[#C6FF3D]" />
                    {formatWorkingHours(field.openTime, field.closeTime)}
                  </span>
                </div>
              </div>

              {field.description && (
                <div className="border-l-4 border-[#C6FF3D] bg-[#07140D] p-4 text-sm text-[#F4F1E8]/80 leading-relaxed">
                  {field.description}
                </div>
              )}

              {/* Timeline de match (Choix du créneau) */}
              <Card variant="pitch" className="p-5 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F4F1E8]/15 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6FF3D]">
                      Timeline du match
                    </span>
                    <h2 className="font-display font-black text-[#F4F1E8] uppercase text-3xl leading-none">
                      Choisis ton coup d&apos;envoi
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarBlank size={16} weight="bold" className="text-[#C6FF3D]" />
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedTime("");
                      }}
                      min={new Date().toISOString().slice(0, 10)}
                      aria-label="Date du match"
                      className="min-h-[44px] rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3 text-xs font-bold tabular-nums outline-none focus:border-[#C6FF3D]"
                    />
                  </div>
                </div>

                {/* Raccourcis jours au pouce */}
                <div className="grid grid-cols-4 gap-2">
                  {quickDates.map((qd) => {
                    const active = selectedDate === qd.value;
                    return (
                      <button
                        key={qd.value}
                        type="button"
                        onClick={() => {
                          setSelectedDate(qd.value);
                          setSelectedTime("");
                        }}
                        className={cn(
                          "min-h-[48px] px-2 py-2 rounded-sm border text-center transition-colors cursor-pointer",
                          active
                            ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14]"
                            : "border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] hover:border-[#C6FF3D]"
                        )}
                      >
                        <div className="text-[11px] font-bold uppercase leading-tight">{qd.label}</div>
                        <div className="text-xs font-bold tabular-nums opacity-80">{qd.day}</div>
                      </button>
                    );
                  })}
                </div>

                {loadingSlots ? (
                  <PitchSkeleton className="min-h-[140px]" label="Chargement des créneaux" />
                ) : (
                  <Timeline
                    slots={slots}
                    selectedTime={selectedTime}
                    basePrice={field.pricePerHour}
                    currency={field.currency}
                    onSelect={handleBookSlot}
                  />
                )}
              </Card>

              {/* Équipements & Fiche */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Horaires", value: formatWorkingHours(field.openTime, field.closeTime) },
                  { label: "Surface", value: formatSurface(field.surfaceType ?? "SYNTHETIC") },
                  { label: "Capacité", value: `${field.capacity ?? "—"} joueurs` },
                  { label: "Format", value: formatFieldType(field.fieldType) },
                ].map(({ label, value }) => (
                  <Card key={label} variant="solid" className="p-3.5 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#F4F1E8]/50">
                      {label}
                    </div>
                    <div className="font-bold text-[#F4F1E8] text-sm tabular-nums">{value}</div>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {equipment.map(({ icon: Icon, label, active }) => (
                  <div
                    key={label}
                    className={cn(
                      "min-h-[48px] flex items-center gap-2.5 rounded-sm border p-3 text-xs font-bold uppercase tracking-wider",
                      active
                        ? "border-[#C6FF3D]/50 bg-[#07140D] text-[#C6FF3D]"
                        : "border-[#F4F1E8]/10 bg-[#07140D]/50 text-[#F4F1E8]/30"
                    )}
                  >
                    <Icon size={16} weight="bold" />
                    <span className="truncate">{label}</span>
                    {active && <CheckCircle size={14} weight="fill" className="ml-auto shrink-0" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Panneau latéral fixe */}
            <div>
              <Card variant="solid" className="sticky top-20 p-6 space-y-6 border-2 border-[#F4F1E8]/20">
                <div>
                  <div className="font-display font-black text-5xl text-[#C6FF3D] leading-none tabular-nums">
                    {formatPrice(field.pricePerHour, field.currency)}
                    <span className="text-base font-body font-bold text-[#F4F1E8]/60"> / h</span>
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/60 mt-1">
                    {formatFieldType(field.fieldType)} · Taroudant
                  </div>
                </div>

                <Button
                  variant="booking"
                  size="lg"
                  className="w-full"
                  onClick={() =>
                    isAuthenticated
                      ? router.push(`/reserver?fieldId=${field.id}`)
                      : router.push(`/login?redirect=${encodeURIComponent(`/reserver?fieldId=${field.id}`)}`)
                  }
                >
                  {isAuthenticated ? "Réserver ce terrain" : "Se connecter pour réserver"}
                </Button>

                <div className="border border-[#F4F1E8]/15 bg-[#0B1F14] p-3.5 space-y-1.5 text-xs text-[#F4F1E8]/75">
                  <div className="flex items-center gap-2 text-[#C6FF3D] font-bold uppercase tracking-wider">
                    <ShieldCheck size={16} weight="bold" />
                    <span>Match garanti</span>
                  </div>
                  <p className="leading-relaxed">
                    Validation rapide par le complexe de Taroudant. Règlement sur place le jour du match.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
