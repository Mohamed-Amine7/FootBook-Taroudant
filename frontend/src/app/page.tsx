"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowClockwise,
  CalendarCheck,
  Clock,
  Flame,
  Lightning,
  MapPin,
  Repeat,
  Timer,
} from "@phosphor-icons/react";
import { useAuth } from "@/context/AuthContext";
import { getFields } from "@/services/fields.service";
import { getMyBookings } from "@/services/bookings.service";
import { FieldCard } from "@/components/ui/FieldCard";
import { PitchSkeleton } from "@/components/ui/PitchSkeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Footer } from "@/components/ui/Footer";
import { cn } from "@/lib/utils";
import type { Booking } from "@/lib/types";

const FORMAT_FILTERS = [
  { value: "", label: "Tous" },
  { value: "5v5", label: "5 vs 5" },
  { value: "7v7", label: "7 vs 7" },
  { value: "11v11", label: "11 vs 11" },
];

function formatCountdown(targetIso: string, nowMs: number | null): string {
  if (nowMs === null) return "—";
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return "Coup d'envoi imminent";
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `J-${days} · ${String(hours).padStart(2, "0")}h${String(mins).padStart(2, "0")}`;
  return `${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m`;
}

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, loading } = useAuth();
  const [selectedFormat, setSelectedFormat] = useState("");
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && isAuthenticated && isAdmin) {
      router.replace("/admin");
    }
  }, [loading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setNowMs(Date.now()));
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  const {
    data: fields = [],
    isLoading: fieldsLoading,
    isError: fieldsError,
    refetch: refetchFields,
  } = useQuery({
    queryKey: ["public-fields"],
    queryFn: () => getFields(undefined, { skipAuthRedirect: true }),
    enabled: !loading && !isAdmin,
  });

  const { data: myBookings = [] } = useQuery({
    queryKey: ["my-bookings-home"],
    queryFn: getMyBookings,
    enabled: !loading && isAuthenticated && !isAdmin,
  });

  const nextMatchBooking = useMemo(() => {
    return myBookings
      .filter(
        (b: Booking) =>
          (b.status === "CONFIRMED" || b.status === "PENDING") &&
          b.startAt &&
          (nowMs === null || new Date(b.startAt).getTime() > nowMs)
      )
      .sort(
        (a: Booking, b: Booking) =>
          new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      )[0];
  }, [myBookings, nowMs]);

  const replayFields = useMemo(() => {
    const seen = new Set<string>();
    const list: { fieldId: string; fieldName: string }[] = [];
    for (const b of myBookings as Booking[]) {
      if (b.fieldId && b.fieldName && !seen.has(b.fieldId)) {
        seen.add(b.fieldId);
        list.push({ fieldId: b.fieldId, fieldName: b.fieldName });
      }
      if (list.length >= 3) break;
    }
    return list;
  }, [myBookings]);

  const displayedFields = useMemo(() => {
    if (!selectedFormat) return fields;
    return fields.filter(
      (f) => f.fieldType?.toLowerCase() === selectedFormat.toLowerCase()
    );
  }, [fields, selectedFormat]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1F14] stadium-grain px-4 py-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <PitchSkeleton label="Chargement du stade" />
          <PitchSkeleton />
          <PitchSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1F14] stadium-grain pitch-stripes text-[#F4F1E8] flex flex-col justify-between relative overflow-hidden">
      {/* Lignes de terrain décoratives en arrière-plan */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[520px] h-[520px] opacity-[0.06]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="360" cy="40" r="140" stroke="#F4F1E8" strokeWidth="2" />
        <path d="M 0 0 H 400 V 400" stroke="#F4F1E8" strokeWidth="2" />
        <rect x="220" y="120" width="180" height="220" stroke="#C6FF3D" strokeWidth="2" />
      </svg>

      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 sm:pt-16 relative z-10 space-y-20">
          {/* ── ÉCRAN D'ACCUEIL PERSONNALISÉ (Connecté) OU HERO STADE (Visiteur) ── */}
          {isAuthenticated && user ? (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Prochain match en grand avec compte à rebours */}
              <Card variant="pitch" watermark="10" className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Chip variant="hot" icon={<Timer size={12} weight="bold" />}>
                      {nextMatchBooking ? "Prochain coup d'envoi" : `Salut ${user.firstName}`}
                    </Chip>
                    {nextMatchBooking?.startAt && (
                      <span
                        className="font-display font-black text-xl sm:text-2xl text-[#C6FF3D] tabular-nums uppercase"
                      >
                        {formatCountdown(nextMatchBooking.startAt, nowMs)}
                      </span>
                    )}
                  </div>

                  {nextMatchBooking ? (
                    <div className="space-y-2">
                      <h1 className="font-display font-black text-4xl sm:text-6xl uppercase leading-[0.95] text-[#F4F1E8]">
                        {nextMatchBooking.fieldName}
                      </h1>
                      <p className="text-sm sm:text-base text-[#F4F1E8]/75 flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock size={16} weight="bold" className="text-[#C6FF3D]" />
                          {new Date(nextMatchBooking.startAt).toLocaleString("fr-FR", {
                            weekday: "short",
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={16} weight="bold" className="text-[#C6FF3D]" />
                          Taroudant
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <h1 className="font-display font-black text-4xl sm:text-6xl uppercase leading-[0.95] text-[#F4F1E8]">
                        Aucun match calé.{" "}
                        <span className="text-[#C6FF3D]">On joue ce soir ?</span>
                      </h1>
                      <p className="text-sm sm:text-base text-[#F4F1E8]/70 max-w-lg">
                        Ton équipe t&apos;attend. Choisis ton terrain à Taroudant et bloque ton créneau en nocturne.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/terrains">
                    <Button variant="booking" size="md">
                      {nextMatchBooking ? "Réserver un autre match" : "Choisir un terrain"}
                    </Button>
                  </Link>
                  {nextMatchBooking && (
                    <Link href="/mes-reservations">
                      <Button variant="outline" size="md">
                        Voir mon ticket
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>

              {/* Raccourcis Rejouer au même terrain */}
              <Card variant="solid" className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C6FF3D]">
                      Vestiaire rapide
                    </span>
                    <Repeat size={18} weight="bold" className="text-[#C6FF3D]" />
                  </div>
                  <h2 className="font-display font-black text-3xl uppercase text-[#F4F1E8] leading-none">
                    Rejouer au même terrain
                  </h2>

                  {replayFields.length > 0 ? (
                    <div className="space-y-2.5 pt-2">
                      {replayFields.map((rf) => (
                        <Link
                          key={rf.fieldId}
                          href={`/terrains/${rf.fieldId}`}
                          className="min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 border border-[#F4F1E8]/15 bg-[#0B1F14] hover:border-[#C6FF3D] rounded-sm transition-colors"
                        >
                          <span className="font-display font-bold text-lg uppercase text-[#F4F1E8] truncate">
                            {rf.fieldName}
                          </span>
                          <ArrowRight size={18} weight="bold" className="text-[#C6FF3D] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#F4F1E8]/60 pt-2">
                      Tes terrains favoris apparaîtront ici dès ton premier match réservé.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#F4F1E8]/10">
                  <Link
                    href="/matches"
                    className="min-h-[44px] flex items-center justify-center border border-[#F4F1E8]/20 hover:border-[#C6FF3D] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors"
                  >
                    Mes Matchs
                  </Link>
                  <Link
                    href="/equipes"
                    className="min-h-[44px] flex items-center justify-center border border-[#F4F1E8]/20 hover:border-[#C6FF3D] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors"
                  >
                    Mon Équipe
                  </Link>
                </div>
              </Card>
            </section>
          ) : (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Colonne gauche asymétrique */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Chip variant="hot" icon={<Lightning size={12} weight="fill" />}>
                    Taroudant · Nocturne
                  </Chip>
                  <Chip variant="default">5v5 · 7v7 · 11v11</Chip>
                </div>

                <h1 className="font-display font-black text-5xl sm:text-7xl lg:text-8xl uppercase text-[#F4F1E8] leading-[0.9] tracking-tight">
                  Réserve ton terrain.{" "}
                  <span className="text-[#C6FF3D] block">Coup d&apos;envoi ce soir.</span>
                </h1>

                <p className="max-w-xl text-[#F4F1E8]/75 text-base sm:text-lg leading-relaxed">
                  Pelouses synthétiques éclairées à Taroudant. Choisis ton format, bloque ton créneau en direct et retrouve ton équipe sur le terrain.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a href="#terrains">
                    <Button variant="booking" size="lg">
                      Voir les terrains
                    </Button>
                  </a>
                  <Link href="/register">
                    <Button variant="secondary" size="lg">
                      Créer mon compte
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="outline" size="lg">
                      Se connecter
                    </Button>
                  </Link>
                </div>
              </motion.div>

              {/* Colonne droite : Panneau Tableau d'affichage qui déborde */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="lg:col-span-5"
              >
                <Card variant="pitch" watermark="09" className="p-6 sm:p-7 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#F4F1E8]/15 pb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C6FF3D]">
                      Tableau de match · Ce soir
                    </span>
                    <Chip variant="alert" icon={<Flame size={11} weight="fill" />}>
                      En direct
                    </Chip>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-[#F4F1E8]/15 bg-[#0B1F14] p-4 rounded-sm">
                      <div className="text-[11px] uppercase tracking-wider text-[#F4F1E8]/55">
                        Prochain créneau
                      </div>
                      <div className="font-display font-black text-4xl text-[#C6FF3D] tabular-nums mt-1">
                        20:00
                      </div>
                    </div>
                    <div className="border border-[#F4F1E8]/15 bg-[#0B1F14] p-4 rounded-sm">
                      <div className="text-[11px] uppercase tracking-wider text-[#F4F1E8]/55">
                        Terrains ouverts
                      </div>
                      <div className="font-display font-black text-4xl text-[#F4F1E8] tabular-nums mt-1">
                        {fieldsLoading ? "—" : String(fields.length).padStart(2, "0")}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-[#F4F1E8]/75">
                    <div className="flex items-center justify-between py-1.5 border-b border-[#F4F1E8]/10">
                      <span>Formats dispos</span>
                      <span className="font-bold text-[#F4F1E8]">5v5 · 7v7 · 11v11</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-[#F4F1E8]/10">
                      <span>Éclairage nocturne</span>
                      <span className="font-bold text-[#C6FF3D]">Jusqu&apos;à 23h00</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <span>Partage d&apos;équipe</span>
                      <span className="font-bold text-[#F4F1E8]">Lien &amp; jauge joueurs</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </section>
          )}

          {/* ── TERRAINS EN BASE DE DONNÉES ──────────────────────────── */}
          <section id="terrains" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#F4F1E8]/15 pb-6">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6FF3D]">
                  Pelouses de Taroudant
                </span>
                <h2 className="font-display font-black text-4xl sm:text-5xl uppercase text-[#F4F1E8] leading-none">
                  Choisis ton <span className="text-[#C6FF3D]">terrain</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {FORMAT_FILTERS.map((opt) => {
                  const active = selectedFormat === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedFormat(opt.value)}
                      className={cn(
                        "min-h-[44px] px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer",
                        active
                          ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14]"
                          : "border-[#F4F1E8]/20 bg-[#07140D] text-[#F4F1E8]/70 hover:border-[#C6FF3D] hover:text-[#F4F1E8]"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                {!fieldsLoading && !fieldsError && (
                  <span className="min-h-[44px] inline-flex items-center px-3.5 border border-[#F4F1E8]/15 bg-[#07140D] text-xs font-bold tabular-nums text-[#F4F1E8]/80 rounded-sm">
                    <strong className="text-[#C6FF3D] mr-1.5">{displayedFields.length}</strong> terrain(s)
                  </span>
                )}
              </div>
            </div>

            {fieldsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <PitchSkeleton label="Chargement des terrains" />
                <PitchSkeleton />
                <PitchSkeleton />
              </div>
            ) : fieldsError ? (
              <Card variant="solid" className="p-10 text-center space-y-4">
                <p className="text-sm font-medium text-[#F4F1E8]/80">
                  Impossible de charger les terrains pour le moment.
                </p>
                <Button variant="outline" size="sm" onClick={() => refetchFields()}>
                  <ArrowClockwise size={16} weight="bold" />
                  Réessayer
                </Button>
              </Card>
            ) : displayedFields.length === 0 ? (
              <Card variant="outline" className="p-12 text-center space-y-4">
                <h3 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                  Aucun terrain sur ce format
                </h3>
                <p className="text-[#F4F1E8]/65 text-sm">
                  {selectedFormat
                    ? "Change de format pour voir les autres pelouses disponibles."
                    : "Aucun terrain enregistré pour le moment."}
                </p>
                {selectedFormat && (
                  <Button variant="outline" size="sm" onClick={() => setSelectedFormat("")}>
                    Voir tous les terrains
                  </Button>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedFields.map((field, i) => (
                  <FieldCard
                    key={field.id}
                    field={field}
                    index={i}
                    isHot={i === 0}
                    onClick={() =>
                      isAuthenticated
                        ? router.push(`/terrains/${field.id}`)
                        : router.push(`/login?redirect=${encodeURIComponent(`/terrains/${field.id}`)}`)
                    }
                  />
                ))}
              </div>
            )}

            {isAuthenticated && (
              <div className="flex justify-end">
                <Link href="/terrains">
                  <Button variant="outline" size="md">
                    <CalendarCheck size={18} weight="bold" />
                    Ouvrir le plan du complexe
                  </Button>
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}
