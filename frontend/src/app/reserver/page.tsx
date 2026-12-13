"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  SoccerBall,
  Calendar,
  MapPin,
  CheckCircle,
  WarningCircle,
  Trophy,
  ArrowRight,
  Wallet,
} from "@phosphor-icons/react";
import { ProtectedRoute } from "@/context/AuthContext";
import { getFields, getFieldById } from "@/services/fields.service";
import { getMyMatches, getMatchById } from "@/services/matches.service";
import { createBooking } from "@/services/bookings.service";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Ticket } from "@/components/booking/Ticket";
import { PitchSkeleton } from "@/components/ui/PitchSkeleton";
import { formatDateTime, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Field, Match } from "@/lib/types";

const CONFETTI_PARTICLES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${5 + ((i * 19) % 90)}%`,
  delay: (i % 5) * 0.08,
  color: i % 3 === 0 ? "#F4F1E8" : "#C6FF3D",
}));

function ReserverContent() {
  const searchParams = useSearchParams();
  const paramMatchId = searchParams.get("matchId") ?? "";
  const paramFieldId = searchParams.get("fieldId") ?? "";

  const [selectedMatchId, setSelectedMatchId] = useState(paramMatchId);
  const [selectedFieldId, setSelectedFieldId] = useState(paramFieldId);
  const [paymentMode, setPaymentMode] = useState<"onsite" | "split">("split");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  const { data: myMatches = [], isLoading: loadingMatches } = useQuery({
    queryKey: ["my-matches"],
    queryFn: getMyMatches,
  });

  const plannedMatches = myMatches.filter((m: Match) => m.status === "PLANNED");

  const { data: selectedMatch } = useQuery({
    queryKey: ["match", selectedMatchId],
    queryFn: () => getMatchById(selectedMatchId),
    enabled: !!selectedMatchId,
  });

  const { data: fields = [], isLoading: loadingFields } = useQuery({
    queryKey: ["fields"],
    queryFn: () => getFields(),
  });

  const { data: selectedField } = useQuery({
    queryKey: ["field", selectedFieldId],
    queryFn: () => getFieldById(selectedFieldId),
    enabled: !!selectedFieldId,
  });

  const bookMut = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      setSuccessBookingId(booking.id);
      setErrorMsg(null);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur lors de la réservation.";
      setErrorMsg(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedMatchId || !selectedFieldId) return;

    bookMut.mutate({
      matchId: selectedMatchId,
      fieldId: selectedFieldId,
      notes: notes.trim() || undefined,
    });
  };

  /* ── ÉCRAN DE CONFIRMATION (But + Confettis sobres + Ticket) ─── */
  if (successBookingId && selectedMatch && selectedField) {
    const total = (selectedField.pricePerHour * selectedMatch.durationMinutes) / 60;
    return (
      <div className="min-h-screen bg-[#0B1F14] stadium-grain py-10 px-4 relative overflow-hidden">
        {/* Confettis sobres respectant prefers-reduced-motion via CSS */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
          {CONFETTI_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ y: -20, opacity: 1, rotate: 0 }}
              animate={{ y: "100vh", opacity: 0, rotate: 240 }}
              transition={{ duration: 2.2, delay: p.delay, ease: "easeOut" }}
              style={{ left: p.left, backgroundColor: p.color }}
              className="absolute top-0 w-2.5 h-4 rounded-none"
            />
          ))}
        </div>

        <div className="max-w-xl mx-auto relative z-10 space-y-6">
          <div className="text-center space-y-2">
            <Chip variant="hot" icon={<CheckCircle size={13} weight="fill" />}>
              Coup de sifflet · Réservation envoyée
            </Chip>
            <h1 className="font-display font-black text-5xl sm:text-6xl uppercase text-[#F4F1E8] leading-none">
              C&apos;est <span className="text-[#C6FF3D]">dans la lucarne !</span>
            </h1>
            <p className="text-sm text-[#F4F1E8]/75">
              Ta demande est partie au complexe de Taroudant. Partage déjà le ticket avec ton équipe.
            </p>
          </div>

          <Ticket
            bookingId={successBookingId}
            fieldName={selectedField.name}
            fieldType={selectedField.fieldType}
            address={selectedField.address}
            homeTeamName={selectedMatch.homeTeamName}
            awayTeamName={selectedMatch.awayTeamName}
            startAt={selectedMatch.startAt}
            durationMinutes={selectedMatch.durationMinutes}
            totalAmount={total}
            currency={selectedField.currency}
            statusLabel="Confirmation en cours"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/mes-reservations" className="flex-1">
              <Button variant="booking" size="lg" className="w-full">
                Mes réservations
                <ArrowRight size={18} weight="bold" />
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button variant="outline" size="lg" className="w-full">
                Retour à l&apos;accueil
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const estimatedTotal =
    selectedMatch && selectedField
      ? (selectedField.pricePerHour * selectedMatch.durationMinutes) / 60
      : 0;

  return (
    <div className="min-h-screen bg-[#0B1F14] stadium-grain pb-24 text-[#F4F1E8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <Chip variant="hot">Feuille de match · Taroudant</Chip>
          <h1 className="font-display font-black text-4xl sm:text-6xl uppercase tracking-tight text-[#F4F1E8] leading-none">
            Valide ton <span className="text-[#C6FF3D]">match</span>
          </h1>
          <p className="text-sm text-[#F4F1E8]/70">
            Associe ton match à une pelouse, choisis le mode de règlement et envoie la feuille de match.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-sm border-2 border-[#FF4B2B] bg-[#07140D] text-[#FF4B2B] text-sm font-bold flex items-center gap-3">
            <WarningCircle size={20} weight="bold" className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Colonne gauche : Match, Terrain, Paiement */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Match */}
            <Card variant="solid" className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#F4F1E8]/15 pb-3">
                <Trophy size={20} weight="bold" className="text-[#C6FF3D]" />
                <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                  1. Ton match
                </h2>
              </div>

              {loadingMatches ? (
                <PitchSkeleton className="min-h-[120px]" label="Chargement de tes matchs" />
              ) : plannedMatches.length === 0 ? (
                <div className="p-5 border border-dashed border-[#F4F1E8]/20 text-center space-y-3 rounded-sm">
                  <p className="text-sm text-[#F4F1E8]/70">
                    Tu n&apos;as aucun match planifié prêt à être réservé.
                  </p>
                  <Link href="/matches">
                    <Button variant="primary" size="sm">
                      Créer un match d&apos;abord
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {plannedMatches.map((m: Match) => {
                    const selected = selectedMatchId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMatchId(m.id)}
                        className={cn(
                          "min-h-[72px] text-left p-4 rounded-sm border-2 transition-all cursor-pointer",
                          selected
                            ? "border-[#C6FF3D] bg-[#0B1F14] shadow-[4px_4px_0_#C6FF3D]"
                            : "border-[#F4F1E8]/15 bg-[#0B1F14]/60 hover:border-[#C6FF3D]/60"
                        )}
                      >
                        <div className="font-display font-black text-xl uppercase text-[#F4F1E8] leading-tight">
                          {m.homeTeamName} <span className="text-[#FF4B2B] text-base">VS</span> {m.awayTeamName}
                        </div>
                        <div className="text-xs text-[#F4F1E8]/65 mt-1.5 flex items-center gap-1.5 tabular-nums">
                          <Calendar size={14} weight="bold" className="text-[#C6FF3D]" />
                          <span>{formatDateTime(m.startAt)} · {m.durationMinutes} min</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* 2. Terrain */}
            <Card variant="solid" className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#F4F1E8]/15 pb-3">
                <SoccerBall size={20} weight="bold" className="text-[#C6FF3D]" />
                <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                  2. Ta pelouse
                </h2>
              </div>

              {loadingFields ? (
                <PitchSkeleton className="min-h-[120px]" label="Chargement des terrains" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fields.map((f: Field) => {
                    const selected = selectedFieldId === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedFieldId(f.id)}
                        className={cn(
                          "min-h-[84px] text-left p-4 rounded-sm border-2 transition-all cursor-pointer",
                          selected
                            ? "border-[#C6FF3D] bg-[#0B1F14] shadow-[4px_4px_0_#C6FF3D]"
                            : "border-[#F4F1E8]/15 bg-[#0B1F14]/60 hover:border-[#C6FF3D]/60"
                        )}
                      >
                        <div className="font-display font-black text-xl uppercase text-[#F4F1E8] truncate">
                          {f.name}
                        </div>
                        <div className="text-xs text-[#F4F1E8]/60 flex items-center gap-1 mt-1">
                          <MapPin size={12} weight="bold" className="text-[#C6FF3D]" />
                          <span>Taroudant · {f.fieldType}</span>
                        </div>
                        <div className="text-sm font-black text-[#C6FF3D] mt-2 tabular-nums">
                          {money(f.pricePerHour, f.currency)} / h
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* 3. Paiement & Consignes */}
            <Card variant="solid" className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#F4F1E8]/15 pb-3">
                <Wallet size={20} weight="bold" className="text-[#C6FF3D]" />
                <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                  3. Règlement sur place
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMode("split")}
                  className={cn(
                    "min-h-[64px] p-3.5 text-left rounded-sm border-2 cursor-pointer transition-colors",
                    paymentMode === "split"
                      ? "border-[#C6FF3D] bg-[#0B1F14]"
                      : "border-[#F4F1E8]/15 bg-[#0B1F14]/50"
                  )}
                >
                  <div className="text-xs font-bold uppercase text-[#C6FF3D]">Cotisation équipe</div>
                  <div className="text-xs text-[#F4F1E8]/75 mt-0.5">
                    Partage la note entre joueurs au vestiaire
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode("onsite")}
                  className={cn(
                    "min-h-[64px] p-3.5 text-left rounded-sm border-2 cursor-pointer transition-colors",
                    paymentMode === "onsite"
                      ? "border-[#C6FF3D] bg-[#0B1F14]"
                      : "border-[#F4F1E8]/15 bg-[#0B1F14]/50"
                  )}
                >
                  <div className="text-xs font-bold uppercase text-[#F4F1E8]">Capitaine règle tout</div>
                  <div className="text-xs text-[#F4F1E8]/75 mt-0.5">
                    Paiement en direct à l&apos;arrivée au terrain
                  </div>
                </button>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="booking-notes" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                  Note pour le complexe (optionnel)
                </label>
                <textarea
                  id="booking-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Ex : Besoin de chasubles ou ballon…"
                  className="w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D] resize-none"
                />
              </div>

              <Button
                type="submit"
                variant="booking"
                size="lg"
                loading={bookMut.isPending}
                disabled={!selectedMatchId || !selectedFieldId}
                className="w-full"
              >
                Confirmer la feuille de match
              </Button>
            </Card>
          </div>

          {/* Colonne droite : Aperçu Ticket Feuille de match */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            {selectedMatch && selectedField ? (
              <Ticket
                fieldName={selectedField.name}
                fieldType={selectedField.fieldType}
                address={selectedField.address}
                homeTeamName={selectedMatch.homeTeamName}
                awayTeamName={selectedMatch.awayTeamName}
                startAt={selectedMatch.startAt}
                durationMinutes={selectedMatch.durationMinutes}
                totalAmount={estimatedTotal}
                currency={selectedField.currency}
                statusLabel="Aperçu feuille de match"
              />
            ) : (
              <Card variant="outline" className="p-8 text-center space-y-3 border-dashed">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6FF3D]">
                  Feuille de match
                </span>
                <p className="text-sm text-[#F4F1E8]/65">
                  Sélectionne ton match et ton terrain à gauche pour générer ton ticket et calculer la part par joueur.
                </p>
              </Card>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default function ReserverPage() {
  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <Suspense>
        <ReserverContent />
      </Suspense>
    </ProtectedRoute>
  );
}
