"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
  Calendar,
  SoccerBall,
  ShieldCheck,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { formatDateTime, money } from "@/lib/format";

function TicketVerifyContent() {
  const params = useSearchParams();

  const ref = params.get("ref") ?? "PREVIEW";
  const field = params.get("field") ?? "Terrain Municipal Taroudant";
  const start = params.get("start");
  const end = params.get("end");
  const amount = params.get("amount");
  const currency = params.get("currency") ?? "MAD";
  const status = (params.get("status") ?? "CONFIRMED").toUpperCase();
  const home = params.get("home");
  const away = params.get("away");
  const address = params.get("address");

  const isConfirmed = status === "CONFIRMED";
  const isPending = status === "PENDING";

  return (
    <div className="min-h-screen bg-[#101C19] text-[#E9E8DF] flex items-center justify-center p-4 pb-24">
      <div className="max-w-md w-full rounded-3xl border border-[#C9E86B]/25 bg-[#172623] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B1412] px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#C9E86B] text-[#101C19] flex items-center justify-center">
              <SoccerBall size={20} weight="fill" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#C58B48] font-bold">
                Commune de Taroudant
              </p>
              <h1 className="font-display font-black text-lg uppercase text-[#E9E8DF]">
                Vérification Billet
              </h1>
            </div>
          </div>
          <span className="font-mono text-xs text-[#E9E8DF]/50">
            #{ref.slice(0, 8).toUpperCase()}
          </span>
        </div>

        {/* Status Banner */}
        <div
          className={`px-6 py-4 flex items-center gap-3 border-b border-white/10 ${
            isConfirmed
              ? "bg-[#C9E86B]/15 text-[#C9E86B]"
              : isPending
              ? "bg-[#E9B85D]/15 text-[#E9B85D]"
              : "bg-[#F07878]/15 text-[#F07878]"
          }`}
        >
          {isConfirmed ? (
            <CheckCircle size={26} weight="fill" />
          ) : isPending ? (
            <Clock size={26} weight="fill" />
          ) : (
            <XCircle size={26} weight="fill" />
          )}
          <div>
            <div className="font-display font-black text-base uppercase">
              {isConfirmed
                ? "Réservation Confirmée"
                : isPending
                ? "En attente de validation"
                : `Statut : ${status}`}
            </div>
            <p className="font-mono text-[11px] opacity-80">
              {isConfirmed
                ? "Accès autorisé au terrain sur présentation de ce billet."
                : isPending
                ? "En attente de confirmation par la Commune de Taroudant."
                : "Ce billet n'est plus actif."}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E9E8DF]/50 block">
              Terrain
            </span>
            <p className="font-display font-black text-2xl uppercase text-[#E9E8DF] flex items-center gap-2 mt-0.5">
              <MapPin size={18} className="text-[#C9E86B] shrink-0" />
              <span>{field}</span>
            </p>
            {address && (
              <p className="font-mono text-xs text-[#E9E8DF]/65 mt-1 pl-6">
                Complexe : {address}
              </p>
            )}
          </div>

          {(home || away) && (
            <div className="rounded-xl bg-[#101C19] border border-white/10 p-3.5">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#C58B48] block">
                Affiche du match
              </span>
              <p className="font-display font-black text-lg uppercase mt-0.5">
                {home ?? "Équipe A"} <span className="text-[#C58B48]">VS</span> {away ?? "Équipe B"}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#101C19] border border-white/10 p-3">
              <span className="font-mono text-[10px] uppercase text-[#E9E8DF]/50 flex items-center gap-1">
                <Calendar size={12} className="text-[#C9E86B]" /> Début
              </span>
              <p className="font-mono font-bold text-[#E9E8DF] mt-1">
                {start ? formatDateTime(start) : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-[#101C19] border border-white/10 p-3">
              <span className="font-mono text-[10px] uppercase text-[#E9E8DF]/50 flex items-center gap-1">
                <Clock size={12} className="text-[#C9E86B]" /> Fin / Montant
              </span>
              <p className="font-mono font-bold text-[#C9E86B] mt-1">
                {amount ? money(Number(amount), currency) : end ? formatDateTime(end) : "—"}
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-[#E9E8DF]/50 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 text-[#C9E86B]">
              <ShieldCheck size={14} weight="bold" />
              TarouFoot Officiel
            </span>
            <span>Commune de Taroudant</span>
          </div>

          <Link href="/terrains" className="block pt-1">
            <Button variant="booking" size="sm" className="w-full">
              Voir les terrains
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default function TicketVerifyPage() {
  return (
    <Suspense>
      <TicketVerifyContent />
    </Suspense>
  );
}
