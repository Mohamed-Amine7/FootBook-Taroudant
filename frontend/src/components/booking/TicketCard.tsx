"use client";

import { useRef, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import { toPng } from "html-to-image";
import { formatDate, formatTime, formatPrice, cn } from "@/lib/utils";
import type { Booking } from "@/lib/types";
import { RealQRCode } from "./RealQRCode";

interface TicketCardProps {
  booking: Booking;
  className?: string;
}

function Perforations({ count = 12 }: { count?: number }) {
  return (
    <div className="flex items-center justify-around py-0">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="w-3 h-3 rounded-full bg-nuit-pelouse border-2 border-encre/20"
        />
      ))}
    </div>
  );
}

export function TicketCard({ booking, className }: TicketCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const statusColor =
    booking.status === "CONFIRMED"
      ? "text-vert-projecteur"
      : booking.status === "PENDING"
      ? "text-jaune-carton"
      : booking.status === "CANCELLED"
      ? "text-red-400"
      : "text-craie/50";

  const addressText = [booking.fieldAddress, booking.fieldCity || "Taroudant"]
    .filter(Boolean)
    .join(", ");

  const durationMinutes = Math.max(
    0,
    Math.round((new Date(booking.endAt).getTime() - new Date(booking.startAt).getTime()) / 60000)
  );

  const origin = typeof window !== "undefined" ? window.location.origin : "https://taroufoot.ma";
  const qrParams = new URLSearchParams({
    ref: booking.id,
    field: booking.fieldName ?? "Terrain",
    start: booking.startAt,
    end: booking.endAt,
    amount: String(booking.totalAmount),
    currency: booking.currency,
    status: booking.status,
  });
  if (booking.homeTeamName) qrParams.set("home", booking.homeTeamName);
  if (booking.awayTeamName) qrParams.set("away", booking.awayTeamName);
  if (addressText) qrParams.set("address", addressText);
  const qrPayload = `${origin}/ticket?${qrParams.toString()}`;

  const handleDownloadImage = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#E9E8DF",
      });
      const link = document.createElement("a");
      link.download = `ticket-taroufoot-${booking.id.slice(0, 8)}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore export error
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={cardRef}
        className={cn(
          "border-2 border-dashed border-encre bg-craie text-encre overflow-hidden",
          "shadow-[6px_6px_0_#0A0F0D]",
          className
        )}
      >
        {/* Header du billet */}
        <div className="bg-nuit-pelouse px-6 py-4 flex items-center justify-between">
          <div>
            <div className="font-display text-xs font-bold text-vert-projecteur uppercase tracking-widest mb-1">
              TarouFoot · Commune de Taroudant
            </div>
            <div className="font-display text-2xl font-black text-craie uppercase leading-none">
              {booking.fieldName ?? "Terrain"}
            </div>
            <div className="font-mono text-sm text-craie/60 mt-1">
              Billet officiel de réservation
            </div>
          </div>
          <div className="text-right">
            <div className={cn("font-display text-sm font-black uppercase", statusColor)}>
              {booking.status}
            </div>
            <div className="font-mono text-xs text-craie/40 mt-1">
              #{booking.id.slice(0, 8).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Perforations */}
        <div className="bg-nuit-pelouse">
          <Perforations />
        </div>

        {/* Corps du billet */}
        <div className="px-6 py-4 flex items-stretch gap-4">
          {/* Infos principales */}
          <div className="flex-1 space-y-4">
            {/* Affiche du match */}
            {(booking.homeTeamName || booking.awayTeamName) && (
              <div className="border-b-2 border-dashed border-encre/20 pb-3">
                <div className="text-[10px] font-bold text-encre/50 uppercase tracking-widest mb-0.5">
                  Affiche du match
                </div>
                <div className="font-display text-2xl font-black text-encre uppercase leading-tight">
                  {booking.homeTeamName ?? "Équipe A"}{" "}
                  <span className="text-orange-sifflet">VS</span>{" "}
                  {booking.awayTeamName ?? "Équipe B"}
                </div>
              </div>
            )}

            {/* Date, heure et durée */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-bold text-encre/40 uppercase tracking-widest mb-1">Date</div>
                <div className="font-mono text-sm font-bold text-encre">
                  {formatDate(booking.startAt)}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-encre/40 uppercase tracking-widest mb-1">
                  Horaire {durationMinutes > 0 ? `(${durationMinutes} min)` : ""}
                </div>
                <div className="font-mono text-xl font-black text-encre tracking-wider">
                  {formatTime(booking.startAt)}
                  <span className="text-encre/40"> – </span>
                  {formatTime(booking.endAt)}
                </div>
              </div>
            </div>

            {/* Complexe */}
            {addressText && (
              <div>
                <div className="text-xs font-bold text-encre/40 uppercase tracking-widest mb-0.5">Complexe</div>
                <div className="font-mono text-sm font-bold text-encre">
                  {booking.fieldName ? `${booking.fieldName} · ` : ""}{addressText}
                </div>
              </div>
            )}

            {/* Prix */}
            <div>
              <div className="text-xs font-bold text-encre/40 uppercase tracking-widest mb-1">Total</div>
              <div className="font-mono text-3xl font-black text-encre">
                {formatPrice(booking.totalAmount, booking.currency)}
              </div>
            </div>

            {/* Notes */}
            {booking.notes && (
              <div className="border-l-4 border-orange-sifflet pl-3">
                <div className="text-xs font-bold text-encre/40 uppercase tracking-widest mb-1">Note</div>
                <div className="text-sm text-encre">{booking.notes}</div>
              </div>
            )}
          </div>

          {/* Séparateur vertical pointillé */}
          <div className="border-l-2 border-dashed border-encre/30 mx-2" />

          {/* QR Code réel */}
          <div className="flex flex-col items-center justify-center gap-2 min-w-[136px]">
            <RealQRCode
              value={qrPayload}
              size={124}
              darkColor="#0A0F0D"
              lightColor="#FFFFFF"
              className="border-2 border-encre bg-white p-1.5 rounded-sm"
            />
            <div className="font-mono text-xs text-encre/60 text-center font-bold">
              #{booking.id.slice(0, 8).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Footer du billet */}
        <div className="bg-encre/10 px-6 py-2 border-t-2 border-dashed border-encre/30">
          <div className="font-mono text-xs text-encre/50 text-center uppercase tracking-widest">
            Présentez ce billet à l&apos;accueil · TarouFoot · Commune de Taroudant
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadImage}
        disabled={downloading}
        className="min-h-[44px] w-full flex items-center justify-center gap-2 bg-vert-projecteur hover:bg-vert-projecteur/90 text-nuit-pelouse font-display font-black text-xs uppercase tracking-wider rounded-sm border-2 border-encre shadow-[4px_4px_0_#0A0F0D] transition-all cursor-pointer disabled:opacity-60"
      >
        <DownloadSimple size={16} weight="bold" />
        <span>{downloading ? "Génération de l'image…" : "Télécharger le ticket (Image PNG)"}</span>
      </button>
    </div>
  );
}
