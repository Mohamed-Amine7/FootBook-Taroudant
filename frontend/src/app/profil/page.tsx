"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Lock, CheckCircle, WarningCircle, Ticket } from "@phosphor-icons/react";
import { useAuth, ProtectedRoute } from "@/context/AuthContext";
import { updateProfile, updatePassword } from "@/services/auth.service";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

export default function ProfilPage() {
  const { user, refreshUser } = useAuth();

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileMsg, setProfileMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileLoading(true);
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
      });
      await refreshUser();
      setProfileMsg({ text: "Fiche joueur mise à jour." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors de la mise à jour.";
      setProfileMsg({ text: msg, error: true });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: "Les nouveaux mots de passe ne correspondent pas.", error: true });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordMsg({ text: "Le mot de passe doit comporter entre 8 et 72 caractères.", error: true });
      return;
    }

    setPasswordLoading(true);
    try {
      await updatePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMsg({ text: "Mot de passe modifié." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors du changement de mot de passe.";
      setPasswordMsg({ text: msg, error: true });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#0B1F14] stadium-grain py-10 px-4 sm:px-6 text-[#F4F1E8] pb-24">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F4F1E8]/15 pb-6">
            <div className="space-y-2">
              <Chip variant="hot">Vestiaire · Taroudant</Chip>
              <h1 className="font-display font-black text-4xl sm:text-6xl uppercase text-[#F4F1E8] leading-none">
                Ma fiche <span className="text-[#C6FF3D]">joueur</span>
              </h1>
              <p className="text-sm text-[#F4F1E8]/70">
                Tes infos pour les feuilles de match et la sécurité de ton compte.
              </p>
            </div>
            <Link href="/mes-reservations">
              <Button variant="outline" size="sm">
                <Ticket size={16} weight="bold" />
                Mes réservations
              </Button>
            </Link>
          </div>

          {/* Infos Joueur */}
          <Card variant="solid" watermark="07" className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#F4F1E8]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <User size={22} weight="bold" className="text-[#C6FF3D]" />
                <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                  Identité sur le terrain
                </h2>
              </div>
              <Chip variant="active">
                {user?.role === "ADMIN" ? "Complexe Taroudant" : "Capitaine"}
              </Chip>
            </div>

            {profileMsg && (
              <div
                className={`p-4 rounded-sm border-2 text-sm font-bold flex items-center gap-2.5 ${
                  profileMsg.error
                    ? "border-[#FF4B2B] bg-[#0B1F14] text-[#FF4B2B]"
                    : "border-[#C6FF3D] bg-[#0B1F14] text-[#C6FF3D]"
                }`}
              >
                {profileMsg.error ? <WarningCircle size={18} weight="bold" /> : <CheckCircle size={18} weight="bold" />}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-firstname" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Prénom
                  </label>
                  <input
                    id="profile-firstname"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-lastname" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Nom
                  </label>
                  <input
                    id="profile-lastname"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-email" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Email
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={user?.email ?? ""}
                    disabled
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/10 bg-[#0B1F14]/50 text-[#F4F1E8]/45 px-3.5 py-2.5 text-sm cursor-not-allowed outline-none"
                  />
                  <p className="text-[11px] text-[#F4F1E8]/40">L&apos;email ne peut pas être modifié.</p>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-phone" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Téléphone
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6 00 00 00 00"
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-[#C6FF3D]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" loading={profileLoading}>
                  Enregistrer
                </Button>
              </div>
            </form>
          </Card>

          {/* Mot de passe */}
          <Card variant="solid" className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5 border-b border-[#F4F1E8]/15 pb-4">
              <Lock size={22} weight="bold" className="text-[#FF4B2B]" />
              <h2 className="font-display font-black text-2xl uppercase text-[#F4F1E8]">
                Sécurité du compte
              </h2>
            </div>

            {passwordMsg && (
              <div
                className={`p-4 rounded-sm border-2 text-sm font-bold flex items-center gap-2.5 ${
                  passwordMsg.error
                    ? "border-[#FF4B2B] bg-[#0B1F14] text-[#FF4B2B]"
                    : "border-[#C6FF3D] bg-[#0B1F14] text-[#C6FF3D]"
                }`}
              >
                {passwordMsg.error ? <WarningCircle size={18} weight="bold" /> : <CheckCircle size={18} weight="bold" />}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="current-pass" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                  Mot de passe actuel
                </label>
                <input
                  id="current-pass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="new-pass" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Nouveau mot de passe
                  </label>
                  <input
                    id="new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="Min. 8 caractères"
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="confirm-pass" className="text-xs font-bold uppercase tracking-wider text-[#F4F1E8]/65 block">
                    Confirmer
                  </label>
                  <input
                    id="confirm-pass"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Confirmer"
                    className="min-h-[44px] w-full rounded-sm border border-[#F4F1E8]/20 bg-[#0B1F14] text-[#F4F1E8] px-3.5 py-2.5 text-sm outline-none focus:border-[#C6FF3D]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="secondary" loading={passwordLoading}>
                  Changer le mot de passe
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
