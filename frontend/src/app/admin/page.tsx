"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  SoccerBall,
  ShieldCheck,
  CheckCircle,
  WarningCircle,
  MapPin,
  Clock,
  Key,
  Copy,
  MagnifyingGlass,
  Money,
  Trophy,
  Plus,
  PencilSimple,
  UploadSimple,
  Trash,
  CalendarCheck,
  XCircle,
} from "@phosphor-icons/react";
import { useAuth, ProtectedRoute } from "@/context/AuthContext";
import {
  getAdminUsers,
  updateUserStatus,
  resetUserPassword,
  getAdminStats,
} from "@/services/stats.service";
import {
  getAdminFields,
  createField,
  updateField,
  deleteField,
  uploadFieldPhoto,
  deleteFieldPhoto,
  reviewField,
} from "@/services/fields.service";
import {
  getAdminBookings,
  confirmBooking,
  rejectBooking,
  cancelBooking,
} from "@/services/bookings.service";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { FieldPhoto } from "@/components/ui/FieldPhoto";
import { formatDate, formatDateTime, money } from "@/lib/format";
import type {
  User,
  Field,
  Booking,
  UserStatus,
  FieldStatus,
  BookingStatus,
} from "@/lib/types";

function AdminPageContent() {
  const searchParams = useSearchParams();
  const qc = useQueryClient();
  const { user: currentUser } = useAuth();

  const activeTab = searchParams.get("tab") ?? "fields";
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  // Users filters
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Bookings filter + reject modal
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>("ALL");
  const [rejectModal, setRejectModal] = useState<{ id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteFieldModal, setDeleteFieldModal] = useState<Field | null>(null);

  // Field create/edit modal
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [fName, setFName] = useState("");
  const [fAddress, setFAddress] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fType, setFType] = useState("5v5");
  const [fSurface, setFSurface] = useState("Gazon synthétique");
  const [fPrice, setFPrice] = useState("200");
  const [fOpenTime, setFOpenTime] = useState("08:00");
  const [fCloseTime, setFCloseTime] = useState("23:00");
  const [fDescription, setFDescription] = useState("");
  const [fIndoor, setFIndoor] = useState(false);
  const [fLights, setFLights] = useState(true);
  const [fLocker, setFLocker] = useState(true);
  const [fParking, setFParking] = useState(true);
  const [fPhotoFile, setFPhotoFile] = useState<File | null>(null);

  // Temporary password display modal
  const [tempPasswordModal, setTempPasswordModal] = useState<{
    email: string;
    temporaryPassword: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Queries
  const { data: fields = [], isLoading: loadingFields } = useQuery({
    queryKey: ["admin-fields"],
    queryFn: () => getAdminFields(),
    enabled: activeTab === "fields",
  });

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ["admin-bookings", bookingStatusFilter],
    queryFn: () =>
      getAdminBookings(
        bookingStatusFilter === "ALL" ? undefined : (bookingStatusFilter as BookingStatus)
      ),
    enabled: activeTab === "bookings",
  });

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => getAdminUsers(),
    enabled: activeTab === "users",
  });

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: getAdminStats,
    enabled: activeTab === "stats" || activeTab === "users",
  });

  // Mutations
  const openCreateFieldModal = () => {
    setEditingField(null);
    setFName("");
    setFAddress("");
    setFPhone("");
    setFType("5v5");
    setFSurface("Gazon synthétique");
    setFPrice("200");
    setFOpenTime("08:00");
    setFCloseTime("23:00");
    setFDescription("");
    setFIndoor(false);
    setFLights(true);
    setFLocker(true);
    setFParking(true);
    setFPhotoFile(null);
    setShowFieldModal(true);
  };

  const openEditFieldModal = (f: Field) => {
    setEditingField(f);
    setFName(f.name);
    setFAddress(f.address);
    setFPhone(f.phone || "");
    setFType(f.fieldType);
    setFSurface(f.surfaceType || "Gazon synthétique");
    setFPrice(String(f.pricePerHour));
    setFOpenTime(f.openTime?.slice(0, 5) || "08:00");
    setFCloseTime(f.closeTime?.slice(0, 5) || "23:00");
    setFDescription(f.description || "");
    setFIndoor(f.indoor);
    setFLights(f.hasLights);
    setFLocker(f.hasLockerRoom);
    setFParking(f.hasParking);
    setFPhotoFile(null);
    setShowFieldModal(true);
  };

  const saveFieldMut = useMutation({
    mutationFn: async () => {
      const payload = {
        name: fName.trim(),
        address: fAddress.trim(),
        city: "Taroudant",
        phone: fPhone.trim() || undefined,
        fieldType: fType,
        surfaceType: fSurface.trim() || undefined,
        pricePerHour: Number(fPrice),
        openTime: fOpenTime,
        closeTime: fCloseTime,
        description: fDescription.trim() || undefined,
        indoor: fIndoor,
        hasLights: fLights,
        hasLockerRoom: fLocker,
        hasParking: fParking,
      };
      const saved = editingField
        ? await updateField(editingField.id, payload)
        : await createField(payload);

      if (fPhotoFile) {
        await uploadFieldPhoto(saved.id, fPhotoFile);
      }
      return saved;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-fields"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      setShowFieldModal(false);
      setFeedback({
        text: editingField
          ? "Terrain mis à jour avec succès !"
          : "Terrain créé et publié avec succès !",
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur lors de l'enregistrement du terrain";
      setFeedback({ text: msg, error: true });
    },
  });

  const deletePhotoMut = useMutation({
    mutationFn: (fieldId: string) => deleteFieldPhoto(fieldId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-fields"] });
      setFeedback({ text: "Photo supprimée." });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur suppression photo";
      setFeedback({ text: msg, error: true });
    },
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: FieldStatus }) => reviewField(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-fields"] });
      setFeedback({ text: "Statut du terrain mis à jour !" });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur mise à jour statut terrain";
      setFeedback({ text: msg, error: true });
    },
  });

  const deleteFieldMut = useMutation({
    mutationFn: (id: string) => deleteField(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-fields"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      qc.invalidateQueries({ queryKey: ["fields"] });
      qc.invalidateQueries({ queryKey: ["public-fields"] });
      setDeleteFieldModal(null);
      setFeedback({ text: "Terrain supprimé avec succès !" });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur lors de la suppression du terrain";
      setDeleteFieldModal(null);
      setFeedback({ text: msg, error: true });
    },
  });

  const confirmBookingMut = useMutation({
    mutationFn: (id: string) => confirmBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      setFeedback({ text: "Réservation confirmée !" });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur confirmation";
      setFeedback({ text: msg, error: true });
    },
  });

  const rejectBookingMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectBooking(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      setRejectModal(null);
      setRejectReason("");
      setFeedback({ text: "Réservation refusée." });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur refus";
      setFeedback({ text: msg, error: true });
    },
  });

  const cancelBookingMut = useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      setFeedback({ text: "Réservation annulée." });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur annulation";
      setFeedback({ text: msg, error: true });
    },
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) => updateUserStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      setFeedback({ text: "Statut utilisateur mis à jour avec succès !" });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur mise à jour statut";
      setFeedback({ text: msg, error: true });
    },
  });

  const resetPasswordMut = useMutation({
    mutationFn: (userId: string) => resetUserPassword(userId),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      setTempPasswordModal({
        email: data.user.email,
        temporaryPassword: data.temporaryPassword,
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Erreur réinitialisation mot de passe";
      setFeedback({ text: msg, error: true });
    },
  });

  const filteredUsers = users.filter((u: User) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q)
    );
  });

  const handleCopyPassword = () => {
    if (tempPasswordModal?.temporaryPassword) {
      navigator.clipboard.writeText(tempPasswordModal.temporaryPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-nuit-pelouse pb-24 text-craie">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Commune Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-encre/95 via-encre/80 to-nuit-pelouse/80 border border-craie/10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-jaune-carton/30 bg-jaune-carton/10 font-mono text-xs uppercase tracking-wider text-jaune-carton">
              <ShieldCheck size={16} weight="bold" />
              <span>Commune de Taroudant</span>
            </div>
            <h1 className="font-display font-black text-3xl sm:text-5xl uppercase tracking-tight text-craie">
              Administration <span className="text-jaune-carton">Communale</span>
            </h1>
            <p className="text-xs sm:text-sm text-craie/70 font-sans max-w-xl">
              Gérez les terrains municipaux, validez les réservations des capitaines et supervisez les comptes de la plateforme.
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="booking"
              size="md"
              onClick={openCreateFieldModal}
              className="shadow-lg shadow-vert-projecteur/20 flex items-center gap-2"
            >
              <Plus size={18} weight="bold" />
              <span>Ajouter un Terrain</span>
            </Button>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 left-4 sm:left-6 z-50 max-w-sm p-4 rounded-2xl border font-mono text-xs flex items-center gap-3 backdrop-blur-xl shadow-2xl ${
              feedback.error
                ? "border-orange-sifflet/40 bg-encre/95 text-orange-sifflet"
                : "border-vert-projecteur/40 bg-encre/95 text-vert-projecteur"
            }`}
          >
            {feedback.error ? <WarningCircle size={20} weight="bold" /> : <CheckCircle size={20} weight="bold" />}
            <span className="font-sans text-sm font-medium">{feedback.text}</span>
          </div>
        )}

        {/* ── 1. TERRAINS MUNICIPAUX ── */}
        {activeTab === "fields" && (
          <div className="rounded-3xl border border-craie/10 bg-encre/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-craie/10 pb-4">
              <div>
                <h2 className="font-display font-black text-2xl uppercase tracking-wide text-craie">
                  Terrains de la Commune ({fields.length})
                </h2>
                <p className="font-mono text-xs text-craie/50 mt-0.5">
                  Créez, modifiez et publiez les terrains disponibles à la réservation
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={openCreateFieldModal}>
                <Plus size={16} weight="bold" />
                Nouveau terrain
              </Button>
            </div>

            {loadingFields ? (
              <p className="font-mono text-xs text-craie/40 animate-pulse">Chargement des terrains…</p>
            ) : fields.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-craie/20 p-12 text-center bg-nuit-pelouse/40 space-y-3">
                <SoccerBall size={40} className="mx-auto text-craie/30" />
                <p className="font-mono text-sm text-craie/70 font-semibold">
                  Aucun terrain enregistré pour le moment.
                </p>
                <Button variant="secondary" size="sm" onClick={openCreateFieldModal}>
                  Ajouter le premier terrain
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fields.map((f: Field) => (
                  <div
                    key={f.id}
                    className="rounded-3xl border border-craie/10 bg-nuit-pelouse/70 p-5 flex flex-col justify-between space-y-4 hover:border-craie/20 transition-all shadow-lg"
                  >
                    <div>
                      {f.photoUrl && (
                        <div className="h-44 w-full mb-3 rounded-2xl overflow-hidden border border-craie/10 relative group">
                          <FieldPhoto photoUrl={f.photoUrl} alt={f.name} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => deletePhotoMut.mutate(f.id)}
                            className="absolute top-2 right-2 p-2 rounded-xl bg-encre/80 text-orange-sifflet hover:bg-orange-sifflet hover:text-craie transition-colors cursor-pointer"
                            title="Supprimer la photo"
                          >
                            <Trash size={14} weight="bold" />
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge
                          variant={
                            f.status === "APPROVED"
                              ? "confirmed"
                              : f.status === "REJECTED"
                              ? "cancelled"
                              : "pending"
                          }
                        >
                          {f.status === "APPROVED" ? "Publié" : f.status === "REJECTED" ? "Désactivé" : "En attente"}
                        </Badge>
                        <span className="font-mono text-xs text-craie/50">{f.fieldType}</span>
                      </div>
                      <h3 className="font-display font-black text-2xl uppercase text-craie">{f.name}</h3>
                      <div className="font-mono text-xs text-craie/50 flex items-center gap-1.5 mt-1">
                        <MapPin size={14} className="text-vert-projecteur" />
                        <span>{f.address}, {f.city}</span>
                      </div>
                      <div className="font-mono text-xs text-craie/50 flex items-center gap-1.5 mt-1">
                        <Clock size={14} className="text-vert-projecteur" />
                        <span>{f.openTime} - {f.closeTime}</span>
                      </div>
                      <div className="font-mono text-sm font-black text-vert-projecteur mt-2">
                        {money(f.pricePerHour, f.currency)} / heure
                      </div>
                    </div>

                    <div className="border-t border-craie/10 pt-4 flex flex-wrap items-center gap-2 justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditFieldModal(f)}
                        >
                          <PencilSimple size={14} weight="bold" />
                          Modifier
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        {f.status !== "APPROVED" && (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => reviewMut.mutate({ id: f.id, status: "APPROVED" })}
                            loading={reviewMut.isPending}
                          >
                            Publier
                          </Button>
                        )}
                        {f.status === "APPROVED" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => reviewMut.mutate({ id: f.id, status: "REJECTED" })}
                            loading={reviewMut.isPending}
                            className="text-orange-sifflet hover:bg-orange-sifflet/10"
                          >
                            Désactiver
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteFieldModal(f)}
                          aria-label={`Supprimer ${f.name}`}
                        >
                          <Trash size={14} weight="bold" />
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── 2. RÉSERVATIONS ── */}
        {activeTab === "bookings" && (
          <div className="rounded-3xl border border-craie/10 bg-encre/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-craie/10 pb-4">
              <div>
                <h2 className="font-display font-black text-2xl uppercase tracking-wide text-craie">
                  Gestion des Réservations ({bookings.length})
                </h2>
                <p className="font-mono text-xs text-craie/50 mt-0.5">
                  Confirmez, refusez ou annulez les demandes de créneaux des capitaines
                </p>
              </div>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="rounded-xl border border-craie/10 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
              >
                <option value="ALL">Tous les statuts</option>
                <option value="PENDING">En attente (PENDING)</option>
                <option value="CONFIRMED">Confirmées (CONFIRMED)</option>
                <option value="REJECTED">Refusées (REJECTED)</option>
                <option value="CANCELLED">Annulées (CANCELLED)</option>
              </select>
            </div>

            {loadingBookings ? (
              <p className="font-mono text-xs text-craie/40 animate-pulse">Chargement des réservations…</p>
            ) : bookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-craie/20 p-12 text-center bg-nuit-pelouse/40 space-y-2">
                <CalendarCheck size={40} className="mx-auto text-craie/30" />
                <p className="font-mono text-sm text-craie/70 font-semibold">
                  Aucune réservation pour ce filtre.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((b: Booking) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-craie/10 bg-nuit-pelouse/70 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            b.status === "CONFIRMED"
                              ? "confirmed"
                              : b.status === "PENDING"
                              ? "pending"
                              : b.status === "REJECTED"
                              ? "cancelled"
                              : "default"
                          }
                        >
                          {b.status}
                        </Badge>
                        <span className="font-display font-black text-lg uppercase text-craie">
                          {b.fieldName || "Terrain"}
                        </span>
                      </div>
                      <div className="font-mono text-xs text-craie/70">
                        Capitaine : <span className="text-craie font-bold">{b.userName || "Capitaine"}</span> ·{" "}
                        {formatDateTime(b.startAt)} → {formatDateTime(b.endAt)}
                      </div>
                      <div className="font-mono text-xs text-vert-projecteur font-bold">
                        Montant : {money(b.totalAmount, b.currency)}
                      </div>
                      {b.notes && (
                        <p className="font-sans text-xs text-craie/60 italic">« {b.notes} »</p>
                      )}
                      {b.reason && (
                        <p className="font-mono text-xs text-orange-sifflet">Motif : {b.reason}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {b.status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => confirmBookingMut.mutate(b.id)}
                            loading={confirmBookingMut.isPending}
                          >
                            <CheckCircle size={14} weight="bold" />
                            Confirmer
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setRejectModal({ id: b.id });
                              setRejectReason("");
                            }}
                            className="text-orange-sifflet hover:bg-orange-sifflet/10"
                          >
                            <XCircle size={14} weight="bold" />
                            Refuser
                          </Button>
                        </>
                      )}
                      {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm("Annuler cette réservation ?")) {
                              cancelBookingMut.mutate(b.id);
                            }
                          }}
                          loading={cancelBookingMut.isPending}
                          className="text-craie/70 hover:text-orange-sifflet"
                        >
                          Annuler
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── 3. UTILISATEURS ── */}
        {activeTab === "users" && (
          <div className="rounded-3xl border border-craie/10 bg-encre/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-craie/10 pb-4">
              <div>
                <h2 className="font-display font-black text-2xl uppercase tracking-wide text-craie">
                  Comptes Enregistrés ({filteredUsers.length})
                </h2>
                <p className="font-mono text-xs text-craie/50 mt-0.5">
                  Gestion des capitaines d&apos;équipes et des accès administrateurs
                </p>
              </div>

              <div className="relative max-w-xs w-full">
                <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-craie/40" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filtrer par nom ou email…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-craie/10 bg-nuit-pelouse text-craie text-xs font-mono outline-none focus:border-jaune-carton"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-craie/40 uppercase">Rôle :</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="rounded-xl border border-craie/10 bg-nuit-pelouse text-craie px-3 py-1.5 text-xs font-mono outline-none focus:border-jaune-carton"
                >
                  <option value="ALL">Tous les rôles</option>
                  <option value="PLAYER">Capitaine (PLAYER)</option>
                  <option value="ADMIN">Commune (ADMIN)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-craie/40 uppercase">Statut :</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-craie/10 bg-nuit-pelouse text-craie px-3 py-1.5 text-xs font-mono outline-none focus:border-jaune-carton"
                >
                  <option value="ALL">Tous les statuts</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                  <option value="BANNED">BANNED</option>
                </select>
              </div>
            </div>

            {loadingUsers ? (
              <p className="font-mono text-xs text-craie/40 animate-pulse">Chargement des utilisateurs…</p>
            ) : filteredUsers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-craie/20 p-8 text-center text-xs font-mono text-craie/50">
                Aucun utilisateur ne correspond aux filtres appliqués.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-craie/10">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-nuit-pelouse/80 border-b border-craie/10 text-craie/50 uppercase text-[10px]">
                    <tr>
                      <th className="p-3.5">Utilisateur</th>
                      <th className="p-3.5">Email</th>
                      <th className="p-3.5">Téléphone</th>
                      <th className="p-3.5">Rôle</th>
                      <th className="p-3.5">Statut</th>
                      <th className="p-3.5">Inscription</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-craie/5">
                    {filteredUsers.map((u: User) => {
                      const isSelf = u.id === currentUser?.id;
                      const isTargetAdmin = u.role === "ADMIN";

                      return (
                        <tr key={u.id} className="hover:bg-craie/5 transition-colors">
                          <td className="p-3.5 font-bold text-craie">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-full bg-craie/10 text-vert-projecteur flex items-center justify-center font-bold text-xs shrink-0">
                                {u.firstName?.[0]?.toUpperCase() || "U"}
                              </span>
                              <div>
                                <span>{u.firstName} {u.lastName}</span>
                                {isSelf && <span className="ml-1.5 text-[10px] text-jaune-carton font-bold">(Vous)</span>}
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-craie/70">{u.email}</td>
                          <td className="p-3.5 text-craie/50">{u.phone || "—"}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] border ${
                                u.role === "ADMIN"
                                  ? "border-jaune-carton/40 text-jaune-carton bg-jaune-carton/10"
                                  : "border-vert-projecteur/40 text-vert-projecteur bg-vert-projecteur/10"
                              }`}
                            >
                              {u.role === "ADMIN" ? "Commune" : "Capitaine"}
                            </span>
                          </td>
                          <td className="p-3.5">
                            {isSelf || isTargetAdmin ? (
                              <Badge variant="confirmed">{u.status}</Badge>
                            ) : (
                              <select
                                value={u.status}
                                onChange={(e) =>
                                  statusMut.mutate({ id: u.id, status: e.target.value as UserStatus })
                                }
                                className="bg-nuit-pelouse border border-craie/10 rounded-lg text-craie px-2 py-1 outline-none text-xs"
                              >
                                <option value="ACTIVE">ACTIVE</option>
                                <option value="INACTIVE">INACTIVE</option>
                                <option value="SUSPENDED">SUSPENDED</option>
                                <option value="BANNED">BANNED</option>
                              </select>
                            )}
                          </td>
                          <td className="p-3.5 text-craie/40">{formatDate(u.createdAt)}</td>
                          <td className="p-3.5 text-right">
                            {!isSelf && !isTargetAdmin && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm(`Réinitialiser le mot de passe pour ${u.email} ?`)) {
                                    resetPasswordMut.mutate(u.id);
                                  }
                                }}
                                loading={resetPasswordMut.isPending}
                                className="text-orange-sifflet hover:bg-orange-sifflet/10 text-xs"
                              >
                                <Key size={14} />
                                Reset
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── 4. STATISTIQUES GLOBALES ── */}
        {activeTab === "stats" && (
          <div className="space-y-6">
            {loadingStats ? (
              <p className="font-mono text-xs text-craie/40 animate-pulse">Chargement des statistiques…</p>
            ) : !stats ? (
              <p className="font-mono text-xs text-craie/40">Données non disponibles.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Recettes Confirmées"
                    value={money(stats.totalRevenue)}
                    subtitle="Terrains communaux"
                    icon={Money}
                    accentColor="green"
                  />
                  <StatCard
                    title="Équipes Enregistrées"
                    value={stats.totalTeams}
                    subtitle="Gérées par capitaines"
                    icon={Trophy}
                    accentColor="yellow"
                  />
                  <StatCard
                    title="Matchs Organisés"
                    value={stats.totalMatches}
                    subtitle="Confrontations créées"
                    icon={SoccerBall}
                    accentColor="default"
                  />
                  <StatCard
                    title="Résas Confirmées"
                    value={stats.bookingsByStatus?.CONFIRMED ?? 0}
                    subtitle="Séances validées"
                    icon={CheckCircle}
                    accentColor="green"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-3xl border border-craie/10 bg-encre/70 backdrop-blur-xl p-6 space-y-4 shadow-xl">
                    <h3 className="font-display font-black text-lg uppercase tracking-wide text-craie border-b border-craie/10 pb-2">
                      Utilisateurs par Rôle
                    </h3>
                    <div className="space-y-2 font-mono text-xs">
                      {Object.entries(stats.usersByRole || {}).map(([role, count]) => (
                        <div key={role} className="flex justify-between items-center p-2 rounded-xl bg-craie/5">
                          <span className="text-craie/70 font-semibold">
                            {role === "ADMIN" ? "Commune (ADMIN)" : "Capitaine (PLAYER)"} :
                          </span>
                          <span className="font-black text-vert-projecteur text-sm">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-craie/10 bg-encre/70 backdrop-blur-xl p-6 space-y-4 shadow-xl">
                    <h3 className="font-display font-black text-lg uppercase tracking-wide text-craie border-b border-craie/10 pb-2">
                      Terrains par Statut
                    </h3>
                    <div className="space-y-2 font-mono text-xs">
                      {Object.entries(stats.fieldsByStatus || {}).map(([st, count]) => (
                        <div key={st} className="flex justify-between items-center p-2 rounded-xl bg-craie/5">
                          <span className="text-craie/70 font-semibold">{st} :</span>
                          <span className="font-black text-jaune-carton text-sm">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-craie/10 bg-encre/70 backdrop-blur-xl p-6 space-y-4 shadow-xl">
                    <h3 className="font-display font-black text-lg uppercase tracking-wide text-craie border-b border-craie/10 pb-2">
                      Réservations par Statut
                    </h3>
                    <div className="space-y-2 font-mono text-xs">
                      {Object.entries(stats.bookingsByStatus || {}).map(([st, count]) => (
                        <div key={st} className="flex justify-between items-center p-2 rounded-xl bg-craie/5">
                          <span className="text-craie/70 font-semibold">{st} :</span>
                          <span className="font-black text-orange-sifflet text-sm">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── MODAL CRÉER / MODIFIER UN TERRAIN ── */}
        {showFieldModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="rounded-3xl border border-craie/15 bg-encre/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl max-w-lg w-full space-y-4 my-8">
              <div className="flex items-center justify-between border-b border-craie/10 pb-3">
                <h2 className="font-display font-black text-2xl uppercase text-craie">
                  {editingField ? "Modifier le Terrain" : "Nouveau Terrain"}
                </h2>
                <button
                  onClick={() => setShowFieldModal(false)}
                  className="w-8 h-8 rounded-full bg-craie/10 text-craie/60 hover:text-craie flex items-center justify-center font-mono"
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveFieldMut.mutate();
                }}
                className="space-y-3"
              >
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-craie/60 block">Nom du terrain *</label>
                  <input
                    type="text"
                    required
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder="Terrain Municipal Al Mohammadi"
                    className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-craie/60 block">Adresse *</label>
                  <input
                    type="text"
                    required
                    value={fAddress}
                    onChange={(e) => setFAddress(e.target.value)}
                    placeholder="Avenue Mohammed V"
                    className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Type *</label>
                    <select
                      value={fType}
                      onChange={(e) => setFType(e.target.value)}
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    >
                      <option value="5v5">5v5</option>
                      <option value="7v7">7v7</option>
                      <option value="11v11">11v11</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Prix / h (MAD) *</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={fPrice}
                      onChange={(e) => setFPrice(e.target.value)}
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Téléphone</label>
                    <input
                      type="tel"
                      value={fPhone}
                      onChange={(e) => setFPhone(e.target.value)}
                      placeholder="+212 5..."
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Ouverture *</label>
                    <input
                      type="time"
                      required
                      value={fOpenTime}
                      onChange={(e) => setFOpenTime(e.target.value)}
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Fermeture *</label>
                    <input
                      type="time"
                      required
                      value={fCloseTime}
                      onChange={(e) => setFCloseTime(e.target.value)}
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase text-craie/60 block">Surface</label>
                    <input
                      type="text"
                      value={fSurface}
                      onChange={(e) => setFSurface(e.target.value)}
                      className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs font-mono">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={fIndoor} onChange={(e) => setFIndoor(e.target.checked)} />
                    Couvert
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={fLights} onChange={(e) => setFLights(e.target.checked)} />
                    Éclairage
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={fLocker} onChange={(e) => setFLocker(e.target.checked)} />
                    Vestiaires
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={fParking} onChange={(e) => setFParking(e.target.checked)} />
                    Parking
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-craie/60 block">Description</label>
                  <textarea
                    rows={2}
                    value={fDescription}
                    onChange={(e) => setFDescription(e.target.value)}
                    className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-jaune-carton"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase text-craie/60 block">Photo (optionnel)</label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-craie/15 bg-nuit-pelouse text-xs font-mono text-craie/80 cursor-pointer hover:border-vert-projecteur">
                    <UploadSimple size={14} weight="bold" />
                    <span>{fPhotoFile ? fPhotoFile.name : "Choisir une image (JPEG, PNG, WebP)"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setFPhotoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-craie/10">
                  <Button variant="ghost" size="sm" type="button" onClick={() => setShowFieldModal(false)}>
                    Annuler
                  </Button>
                  <Button variant="booking" size="sm" type="submit" loading={saveFieldMut.isPending}>
                    {editingField ? "Enregistrer" : "Créer & Publier"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── MODAL CONFIRMATION SUPPRESSION TERRAIN ── */}
        {deleteFieldModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="rounded-3xl border border-orange-sifflet/30 bg-encre/95 backdrop-blur-2xl p-6 shadow-2xl max-w-md w-full space-y-4">
              <h2 className="font-display font-black text-2xl uppercase text-craie">
                Supprimer ce terrain ?
              </h2>
              <p className="text-sm font-sans text-craie/75 leading-relaxed">
                Vous êtes sur le point de supprimer définitivement <strong className="text-craie">{deleteFieldModal.name}</strong>.
                Cette action est irréversible.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setDeleteFieldModal(null)}
                >
                  Annuler
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  type="button"
                  loading={deleteFieldMut.isPending}
                  onClick={() => deleteFieldMut.mutate(deleteFieldModal.id)}
                >
                  <Trash size={14} weight="bold" />
                  Supprimer définitivement
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ── MODAL REFUS RÉSERVATION ── */}
        {rejectModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="rounded-3xl border border-craie/15 bg-encre/95 backdrop-blur-2xl p-6 shadow-2xl max-w-md w-full space-y-4">
              <h2 className="font-display font-black text-xl uppercase text-craie">
                Refuser la réservation
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!rejectReason.trim()) return;
                  rejectBookingMut.mutate({ id: rejectModal.id, reason: rejectReason.trim() });
                }}
                className="space-y-3"
              >
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Motif du refus (ex: Maintenance du terrain municipal)…"
                  className="w-full rounded-xl border border-craie/15 bg-nuit-pelouse text-craie px-3 py-2 text-xs font-mono outline-none focus:border-orange-sifflet"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" type="button" onClick={() => setRejectModal(null)}>
                    Annuler
                  </Button>
                  <Button variant="primary" size="sm" type="submit" loading={rejectBookingMut.isPending}>
                    Confirmer le refus
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── MODAL MOT DE PASSE TEMPORAIRE ── */}
        {tempPasswordModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="rounded-3xl border border-jaune-carton/40 bg-encre/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl max-w-md w-full space-y-5">
              <div className="flex items-center gap-3 text-jaune-carton">
                <Key size={24} weight="bold" />
                <h2 className="font-display font-black text-2xl uppercase text-craie">
                  Mot de passe réinitialisé
                </h2>
              </div>

              <div className="p-3.5 rounded-2xl border border-orange-sifflet/40 bg-orange-sifflet/10 text-orange-sifflet font-mono text-xs">
                <span className="font-bold block mb-1">⚠ Affiché une seule fois.</span>
                Transmettez ce mot de passe temporaire au capitaine ; il devra le renouveler à sa prochaine connexion.
              </div>

              <div className="space-y-1 font-mono text-xs">
                <div className="text-craie/60">Compte :</div>
                <div className="font-bold text-craie">{tempPasswordModal.email}</div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase text-craie/60 block">Mot de passe temporaire :</label>
                <div className="flex items-center rounded-2xl border border-jaune-carton/60 bg-nuit-pelouse p-3 justify-between">
                  <span className="font-mono font-black text-lg text-jaune-carton select-all">
                    {tempPasswordModal.temporaryPassword}
                  </span>
                  <Button variant="ghost" size="sm" onClick={handleCopyPassword} className="text-craie hover:text-jaune-carton">
                    <Copy size={16} />
                    {copied ? "Copié !" : "Copier"}
                  </Button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="primary" size="sm" onClick={() => setTempPasswordModal(null)}>
                  J&apos;ai noté le mot de passe
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Suspense>
        <AdminPageContent />
      </Suspense>
    </ProtectedRoute>
  );
}
