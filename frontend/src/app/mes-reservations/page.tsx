"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Ticket as TicketIcon,
  Calendar,
  CheckCircle,
  WarningCircle,
  Plus,
  Repeat,
  X,
} from "@phosphor-icons/react";
import { ProtectedRoute } from "@/context/AuthContext";
import { getMyBookings, cancelBooking } from "@/services/bookings.service";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { PitchSkeleton } from "@/components/ui/PitchSkeleton";
import { TicketCard } from "@/components/booking/TicketCard";
import { formatDateTime, formatDate, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/lib/types";

const TABS: { value: BookingStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Toutes" },
  { value: "PENDING", label: "En attente" },
  { value: "CONFIRMED", label: "Confirmées" },
  { value: "REJECTED", label: "Refusées" },
  { value: "CANCELLED", label: "Annulées" },
];

export default function MesReservationsPage() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<BookingStatus | "ALL">("ALL");
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Booking | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setNowMs(Date.now()));
    return () => cancelAnimationFrame(raf);
  }, []);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: getMyBookings,
  });

  const cancelMut = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-bookings"] });
      setFeedback({ text: "Réservation annulée." });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur lors de l'annulation.";
      setFeedback({ text: msg, error: true });
    },
  });

  const filteredBookings = bookings.filter((b: Booking) => {
    if (activeTab === "ALL") return true;
    return b.status === activeTab;
  });

  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="min-h-screen bg-[#0B1F14] stadium-grain pb-24 text-[#F4F1E8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          {/* En-tête */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F4F1E8]/15 pb-6">
            <div className="space-y-2">
              <Chip variant="hot">Historique des matchs</Chip>
              <h1 className="font-display font-black text-4xl sm:text-6xl uppercase tracking-tight text-[#F4F1E8] leading-none">
                Mes <span className="text-[#C6FF3D]">réservations</span>
              </h1>
            </div>
            <Link href="/terrains">
              <Button variant="booking" size="md">
                <Plus size={16} weight="bold" />
                Réserver un terrain
              </Button>
            </Link>
          </div>

          {feedback && (
            <div
              className={`p-4 rounded-sm border-2 text-sm font-bold flex items-center gap-3 ${
                feedback.error
                  ? "border-[#FF4B2B] bg-[#07140D] text-[#FF4B2B]"
                  : "border-[#C6FF3D] bg-[#07140D] text-[#C6FF3D]"
              }`}
            >
              {feedback.error ? <WarningCircle size={20} weight="bold" /> : <CheckCircle size={20} weight="bold" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Onglets */}
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={cn(
                  "min-h-[44px] px-4 py-2 rounded-sm border text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer",
                  activeTab === tab.value
                    ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B1F14]"
                    : "border-[#F4F1E8]/20 bg-[#07140D] text-[#F4F1E8]/70 hover:border-[#C6FF3D]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Liste */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PitchSkeleton label="Chargement de tes réservations" />
              <PitchSkeleton />
            </div>
          ) : filteredBookings.length === 0 ? (
            <Card variant="outline" className="p-12 text-center space-y-4 border-dashed">
              <TicketIcon size={44} className="mx-auto text-[#F4F1E8]/35" />
              <p className="text-sm font-medium text-[#F4F1E8]/70">
                Aucun match dans cette catégorie pour le moment.
              </p>
              <Link href="/terrains">
                <Button variant="primary" size="sm">
                  Voir les terrains à Taroudant
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b: Booking, idx: number) => {
                const canCancel =
                  (b.status === "PENDING" || b.status === "CONFIRMED") &&
                  nowMs !== null &&
                  new Date(b.startAt).getTime() > nowMs;

                return (
                  <Card
                    key={b.id}
                    variant={b.status === "CONFIRMED" ? "pitch" : "solid"}
                    watermark={String(idx + 1).padStart(2, "0")}
                    className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Chip
                          variant={
                            b.status === "CONFIRMED"
                              ? "hot"
                              : b.status === "PENDING"
                                ? "chalk"
                                : "alert"
                          }
                        >
                          {b.status === "CONFIRMED"
                            ? "Confirmée"
                            : b.status === "PENDING"
                              ? "En attente"
                              : b.status === "REJECTED"
                                ? "Refusée"
                                : "Annulée"}
                        </Chip>
                        <span className="text-xs text-[#F4F1E8]/55 tabular-nums">
                          Demande du {formatDate(b.createdAt)}
                        </span>
                      </div>

                      <h3 className="font-display font-black text-3xl uppercase text-[#F4F1E8] leading-none">
                        {b.fieldName || "Terrain Taroudant"}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#F4F1E8]/80 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar size={14} weight="bold" className="text-[#C6FF3D]" />
                          {formatDateTime(b.startAt)}
                        </span>
                        <span className="font-display font-black text-xl text-[#C6FF3D]">
                          {money(b.totalAmount, b.currency)}
                        </span>
                      </div>

                      {b.notes && (
                        <p className="text-xs text-[#F4F1E8]/60 italic">« {b.notes} »</p>
                      )}
                      {b.reason && (
                        <p className="text-xs font-bold text-[#FF4B2B]">Motif : {b.reason}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <Button
                        variant="booking"
                        size="sm"
                        onClick={() => setSelectedTicket(b)}
                      >
                        <TicketIcon size={15} weight="bold" />
                        Ticket QR
                      </Button>
                      {b.fieldId && (
                        <Link href={`/terrains/${b.fieldId}`}>
                          <Button variant="outline" size="sm">
                            <Repeat size={15} weight="bold" />
                            Rejouer ici
                          </Button>
                        </Link>
                      )}
                      {canCancel && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => cancelMut.mutate(b.id)}
                          loading={cancelMut.isPending}
                        >
                          Annuler
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Ticket QR & Téléchargement */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-xl w-full space-y-3 my-8">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#07140D] border border-[#F4F1E8]/20 text-xs font-bold uppercase text-[#F4F1E8] hover:border-[#C6FF3D] cursor-pointer"
                >
                  <X size={14} weight="bold" />
                  Fermer
                </button>
              </div>
              <TicketCard booking={selectedTicket} />
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
