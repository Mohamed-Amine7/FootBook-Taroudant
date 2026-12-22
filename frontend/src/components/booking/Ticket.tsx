"use client";

import { useRef, useState } from "react";
import { Check, Copy, ShareNetwork, UsersThree, MapPin, Calendar, Clock, DownloadSimple } from "@phosphor-icons/react";
import { toPng } from "html-to-image";
import { formatDateTime, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { RealQRCode } from "./RealQRCode";

interface TicketProps {
  bookingId?: string;
  fieldName: string;
  fieldType?: string;
  address?: string;
  homeTeamName?: string;
  awayTeamName?: string;
  startAt: string;
  durationMinutes: number;
  totalAmount: number;
  currency?: string;
  statusLabel?: string;
  playerCountDefault?: number;
}

function getPlayersFromFormat(fieldType?: string): number {
  if (!fieldType) return 10;
  if (fieldType.includes("7")) return 14;
  if (fieldType.includes("11")) return 22;
  return 10;
}

export function Ticket({
  bookingId,
  fieldName,
  fieldType,
  address,
  homeTeamName,
  awayTeamName,
  startAt,
  durationMinutes,
  totalAmount,
  currency = "MAD",
  statusLabel = "Feuille de match",
  playerCountDefault,
}: TicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [playersCount, setPlayersCount] = useState(
    playerCountDefault ?? getPlayersFromFormat(fieldType)
  );
  const [paidPlayers, setPaidPlayers] = useState(1);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const sharePerPlayer = Math.ceil(totalAmount / Math.max(1, playersCount));
  const paidRatio = Math.min(100, Math.round((paidPlayers / Math.max(1, playersCount)) * 100));

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/reserver${bookingId ? `?ref=${bookingId}` : ""}`
      : "";

  const origin = typeof window !== "undefined" ? window.location.origin : "https://taroufoot.ma";
  const qrParams = new URLSearchParams({
    ref: bookingId ?? "PREVIEW",
    field: fieldName,
    start: startAt,
    amount: String(totalAmount),
    currency,
    status: "CONFIRMED",
  });
  if (homeTeamName) qrParams.set("home", homeTeamName);
  if (awayTeamName) qrParams.set("away", awayTeamName);
  if (address) qrParams.set("address", `${address}, Taroudant`);
  const qrPayload = `${origin}/ticket?${qrParams.toString()}`;

  const handleDownloadPng = async () => {
    if (!ticketRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#F4F1E8",
      });
      const link = document.createElement("a");
      link.download = `ticket-taroufoot-${bookingId ? bookingId.slice(0, 8) : "match"}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore export error
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyInvite = async () => {
    const text = `Coup d'envoi à ${fieldName} (${formatDateTime(startAt)}) — ${sharePerPlayer} ${currency}/joueur. Rejoins le match : ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={ticketRef}
        className="relative bg-[#F4F1E8] text-[#0B1F14] border-2 border-[#07140D] shadow-[6px_6px_0_#07140D] rounded-sm overflow-hidden"
      >
      {/* En-tête billet */}
      <div className="bg-[#07140D] text-[#F4F1E8] px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#C6FF3D]">
            {statusLabel}
          </span>
          <h3 className="font-display font-black text-2xl uppercase leading-none">
            {fieldName}
          </h3>
        </div>
        {fieldType && (
          <span className="bg-[#C6FF3D] text-[#0B1F14] px-2.5 py-1 text-xs font-black uppercase rounded-sm">
            {fieldType}
          </span>
        )}
      </div>

      {/* Corps du ticket */}
      <div className="p-5 space-y-5">
        {(homeTeamName || awayTeamName) && (
          <div className="border-b-2 border-dashed border-[#0B1F14]/20 pb-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#0B1F14]/55">
              Affiche du match
            </div>
            <div className="font-display font-black text-3xl uppercase leading-tight mt-0.5">
              {homeTeamName ?? "Équipe A"}{" "}
              <span className="text-[#FF4B2B]">VS</span>{" "}
              {awayTeamName ?? "Équipe B"}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F14]/55 flex items-center gap-1">
              <Calendar size={12} weight="bold" /> Coup d&apos;envoi
            </div>
            <div className="font-bold tabular-nums">{formatDateTime(startAt)}</div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F14]/55 flex items-center gap-1">
              <Clock size={12} weight="bold" /> Durée
            </div>
            <div className="font-bold tabular-nums">{durationMinutes} min</div>
          </div>
          <div className="col-span-2 space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F14]/55 flex items-center gap-1">
              <MapPin size={12} weight="bold" /> Complexe
            </div>
            <div className="font-bold">{address ? `${address}, Taroudant` : "Taroudant"}</div>
          </div>
        </div>

        {/* Séparateur perforé + QR */}
        <div className="relative border-t-2 border-b-2 border-dashed border-[#0B1F14]/25 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F14]/55">
              Total terrain
            </div>
            <div className="font-display font-black text-4xl leading-none tabular-nums">
              {money(totalAmount, currency)}
            </div>
            {bookingId && (
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#0B1F14]/55 mt-1 tabular-nums">
                REF #{bookingId.slice(0, 8)}
              </div>
            )}
          </div>

          {/* QR Code réel */}
          <div className="flex flex-col items-center gap-1 shrink-0">
            <RealQRCode
              value={qrPayload}
              size={120}
              darkColor="#0B1F14"
              lightColor="#FFFFFF"
              className="shrink-0 border-2 border-[#0B1F14] bg-white p-1.5 rounded-sm"
            />
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#0B1F14]/60">
              Scanner pour vérifier
            </span>
          </div>
        </div>

        {/* Invite ton équipe & partage du coût */}
        <div className="bg-[#0B1F14] text-[#F4F1E8] p-4 rounded-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C6FF3D]">
              <UsersThree size={15} weight="bold" />
              Invite ton équipe
            </span>
            <span className="font-display font-black text-xl text-[#C6FF3D] tabular-nums">
              {money(sharePerPlayer, currency)} / joueur
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <label htmlFor="split-players" className="text-[#F4F1E8]/75">
              Joueurs ({playersCount})
            </label>
            <input
              id="split-players"
              type="range"
              min={2}
              max={22}
              value={playersCount}
              onChange={(e) => {
                const next = Number(e.target.value);
                setPlayersCount(next);
                if (paidPlayers > next) setPaidPlayers(next);
              }}
              className="accent-[#C6FF3D] flex-1 cursor-pointer"
            />
          </div>

          {/* Jauge de paiement */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] tabular-nums">
              <span className="text-[#F4F1E8]/70">
                Jauge cotisation : {paidPlayers}/{playersCount} joueurs prêts
              </span>
              <button
                type="button"
                onClick={() => setPaidPlayers((p) => (p >= playersCount ? 1 : p + 1))}
                className="text-[#C6FF3D] font-bold uppercase hover:underline cursor-pointer"
              >
                +1 joueur payé
              </button>
            </div>
            <div className="h-2.5 w-full bg-[#07140D] border border-[#F4F1E8]/20 rounded-sm overflow-hidden">
              <div
                className={cn("h-full bg-[#C6FF3D] transition-all duration-300")}
                style={{ width: `${paidRatio}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="min-h-[44px] w-full flex items-center justify-center gap-2 border border-[#C6FF3D] text-[#C6FF3D] hover:bg-[#C6FF3D] hover:text-[#0B1F14] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
          >
            {copied ? <Check size={16} weight="bold" /> : <ShareNetwork size={16} weight="bold" />}
            <span>{copied ? "Lien copié pour le groupe !" : "Copier le lien d'invitation"}</span>
            {!copied && <Copy size={14} weight="bold" />}
          </button>
        </div>
      </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={downloading}
        className="min-h-[44px] w-full flex items-center justify-center gap-2 bg-[#C9E86B] hover:bg-[#b8db56] text-[#101C19] font-display font-black text-xs uppercase tracking-wider rounded-sm border-2 border-[#07140D] shadow-[4px_4px_0_#07140D] transition-all cursor-pointer disabled:opacity-60"
      >
        <DownloadSimple size={16} weight="bold" />
        <span>{downloading ? "Export en cours…" : "Télécharger le ticket (Image PNG)"}</span>
      </button>
    </div>
  );
}
