"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MoreVertical,
  Phone,
  Plus,
  Search,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";

type ConsultationStatus =
  | "Confirmée"
  | "En attente"
  | "À contacter"
  | "Refusée";

interface ConsultationItem {
  id: string;
  reference: string;
  candidateName: string;
  initials: string;
  email: string;
  phone: string;
  city: string;
  course: string;
  level: "A1" | "A2" | "B1" | "B2";
  date: string;
  time: string;
  message: string;
  status: ConsultationStatus;
  cvUrl: string | null;
  diplomaUrl: string | null;
}

const tabs: Array<{ key: "Toutes" | ConsultationStatus; label: string }> = [
  { key: "Toutes", label: "Toutes" },
  { key: "En attente", label: "En attente" },
  { key: "Confirmée", label: "Confirmées" },
  { key: "À contacter", label: "À contacter" },
  { key: "Refusée", label: "Refusées" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeLevel(
  raw: unknown,
  course: string
): "A1" | "A2" | "B1" | "B2" {
  const value = String(raw ?? course).toUpperCase();
  if (value.includes("B2")) return "B2";
  if (value.includes("B1")) return "B1";
  if (value.includes("A2")) return "A2";
  return "A1";
}

function normalizeStatus(raw: unknown): ConsultationStatus {
  if (
    raw === "Confirmée" ||
    raw === "En attente" ||
    raw === "À contacter" ||
    raw === "Refusée"
  ) {
    return raw;
  }
  return "En attente";
}

function normalizeFileUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatDateLabel(rawDate: unknown, createdAt: unknown): string {
  if (typeof rawDate === "string" && rawDate.trim()) {
    const isoMatch = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const parsed = new Date(
        `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}T00:00:00`
      );
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
    }
    return rawDate.trim();
  }
  if (typeof createdAt === "string" && createdAt.trim()) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
  }
  return "Aujourd’hui";
}

function toIsoDateInput(dateLabel: string): string {
  const trimmed = dateLabel.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function formatTimeLabel(rawTime: unknown, createdAt: unknown): string {
  if (typeof rawTime === "string" && rawTime.trim()) {
    return rawTime.trim();
  }
  if (typeof createdAt === "string" && createdAt.trim()) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }
  return "À planifier";
}

function mapRowToConsultation(row: Record<string, unknown>): ConsultationItem {
  const candidateName = String(
    row.candidate_name ?? row.candidateName ?? "Candidat"
  ).trim();
  const course = String(row.course ?? "Orientation Allemand A1").trim();
  const createdAt = row.created_at ?? row.createdAt;

  return {
    id: String(row.id ?? ""),
    reference: String(row.reference ?? "CONS-000").trim(),
    candidateName,
    initials: getInitials(candidateName),
    email: String(row.email ?? "").trim(),
    phone: String(row.phone ?? "").trim(),
    city: String(row.city ?? "Tunis").trim(),
    course,
    level: normalizeLevel(row.level, course),
    date: formatDateLabel(
      row.desired_date ?? row.desiredDate ?? row.date_label ?? row.date,
      createdAt
    ),
    time: formatTimeLabel(
      row.desired_time ?? row.desiredTime ?? row.time_label ?? row.time,
      createdAt
    ),
    message: String(row.message ?? "").trim() || "Aucun message renseigné.",
    status: normalizeStatus(row.status),
    cvUrl: normalizeFileUrl(row.cv_url ?? row.cvUrl ?? row.cv),
    diplomaUrl: normalizeFileUrl(
      row.diploma_url ?? row.diplomaUrl ?? row.diploma
    ),
  };
}

export default function AdminConsultationsPage() {
  const [consultations, setConsultations] = useState<ConsultationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"Toutes" | ConsultationStatus>(
    "Toutes"
  );
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openedAction, setOpenedAction] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [createdAccounts, setCreatedAccounts] = useState<Record<string, string>>({});
  const [activation, setActivation] = useState<{ id: string; link: string } | null>(null);

  const fetchConsultations = useCallback(async (notify = false) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const response = await fetch("/api/consultations", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Impossible de charger les consultations."
        );
      }

      const rows = Array.isArray(data.consultations) ? data.consultations : [];
      setConsultations(
        rows.map((row: Record<string, unknown>) => mapRowToConsultation(row))
      );
      if (notify) setSuccessMsg("La liste des consultations a été actualisée.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors du chargement des consultations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void fetchConsultations(), 0);
    return () => window.clearTimeout(timer);
  }, [fetchConsultations]);

  const filteredConsultations = useMemo(() => {
    return consultations.filter((item) => {
      const matchesTab = activeTab === "Toutes" || item.status === activeTab;
      const matchesLevel =
        selectedLevel === "all" || item.level === selectedLevel;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.candidateName.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q);

      return matchesTab && matchesLevel && matchesSearch;
    });
  }, [consultations, activeTab, selectedLevel, searchQuery]);

  const selectedItem =
    consultations.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredConsultations.length > 0 &&
    filteredConsultations.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredConsultations.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([
            ...current,
            ...filteredConsultations.map((item) => item.id),
          ])
        )
      );
    }
  }

  async function createCandidateAccount(id: string) {
    if (mutatingId) return;
    setMutatingId(id);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/admin/espace-candidat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "invite", consultationId: id }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.candidateId) {
        throw new Error(data?.error || "Impossible de créer le compte.");
      }
      setCreatedAccounts((current) => ({ ...current, [id]: data.candidateId }));
      if (typeof data.activationLink === "string") {
        setActivation({ id, link: data.activationLink });
        setSuccessMsg("Compte créé. Le lien d’activation est prêt à être copié.");
      } else {
        setSuccessMsg("Le compte est déjà associé à ce candidat. Tu peux générer un lien dans son suivi.");
      }
    } catch (cause) {
      setErrorMsg(cause instanceof Error ? cause.message : "Impossible de créer le compte.");
    } finally {
      setMutatingId(null);
    }
  }

  async function changeStatus(id: string, status: "Confirmée" | "À contacter") {
    if (mutatingId) return;
    setMutatingId(id);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const response = await fetch(`/api/consultations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Échec de la mise à jour du statut.");
      }

      setConsultations((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );
      setSuccessMsg(
        status === "Confirmée" ? "La consultation a été confirmée." : "La demande est passée au statut « À contacter »."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de la mise à jour."
      );
    } finally {
      setMutatingId(null);
      setOpenedAction(null);
    }
  }

  async function updateSchedule(id: string, rawDate: string, rawTime: string) {
    if (mutatingId) return;
    setMutatingId(id);
    setErrorMsg("");
    setSuccessMsg("");
    const formattedDate = formatDateLabel(rawDate, null);
    const formattedTime = rawTime.trim() || "À planifier";

    try {
      const response = await fetch(`/api/consultations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: formattedDate,
          time: formattedTime,
          date_label: formattedDate,
          time_label: formattedTime,
          desired_date: rawDate,
          desired_time: formattedTime,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "Échec de la mise à jour de la date souhaitée."
        );
      }

      const updatedRow =
        data && typeof data.consultation === "object" && data.consultation !== null
          ? (data.consultation as Record<string, unknown>)
          : null;

      setConsultations((current) =>
        current.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            date: updatedRow
              ? formatDateLabel(
                  updatedRow.desired_date ??
                    updatedRow.desiredDate ??
                    updatedRow.date_label ??
                    updatedRow.date ??
                    formattedDate,
                  null
                )
              : formattedDate,
            time: updatedRow
              ? formatTimeLabel(
                  updatedRow.desired_time ??
                    updatedRow.desiredTime ??
                    updatedRow.time_label ??
                    updatedRow.time ??
                    formattedTime,
                  null
                )
              : formattedTime,
          };
        })
      );
      setSuccessMsg("La date et l’heure de la consultation ont été mises à jour.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors de la mise à jour de la date."
      );
    } finally {
      setMutatingId(null);
    }
  }

  async function manageRequests(ids: string[], action: "confirm" | "refuse") {
    if (ids.length === 0 || mutatingId) return;

    const refusing = action === "refuse";
    const multiple = ids.length > 1;
    if (refusing && !window.confirm(
      multiple
        ? `Refuser et supprimer définitivement ces ${ids.length} demandes ?`
        : "Refuser et supprimer définitivement cette demande ?"
    )) return;

    setMutatingId(ids[0]);
    setErrorMsg("");
    setSuccessMsg("");
    const results = await Promise.allSettled(ids.map(async (id) => {
      const response = await fetch(`/api/consultations/${encodeURIComponent(id)}`, refusing
        ? { method: "DELETE" }
        : {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "Confirmée" }),
          }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "La demande n’a pas pu être modifiée.");
      }
      return id;
    }));

    const succeeded = new Set(results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : []
    ));
    if (succeeded.size > 0) {
      setConsultations((current) => refusing
        ? current.filter((item) => !succeeded.has(item.id))
        : current.map((item) => succeeded.has(item.id) ? { ...item, status: "Confirmée" } : item)
      );
      setSelectedIds((current) => current.filter((id) => !succeeded.has(id)));
      if (refusing) {
        setDetailId((current) => current && succeeded.has(current) ? null : current);
      }
    }

    setMutatingId(null);
    setOpenedAction(null);

    const failure = results.find((result) => result.status === "rejected");
    if (failure) {
      const message = failure.reason instanceof Error
        ? failure.reason.message : "L’action a échoué.";
      setErrorMsg(multiple ? `${succeeded.size} sur ${ids.length} demandes traitées. ${message}` : message);
      return;
    }

    setSuccessMsg(refusing
      ? (multiple ? `${ids.length} demandes ont été refusées et supprimées.` : "La demande a été refusée et supprimée.")
      : (multiple ? `${ids.length} consultations ont été confirmées.` : "La consultation a été confirmée.")
    );
  }

  function handleExportCsv() {
    const headers = [
      "Référence",
      "Candidat",
      "Email",
      "Téléphone",
      "Formation",
      "Date",
      "Horaire",
      "Statut",
      "CV",
      "Diplôme",
    ];
    const rows = filteredConsultations.map((c) =>
      [
        `"${c.reference}"`,
        `"${c.candidateName}"`,
        `"${c.email}"`,
        `"${c.phone}"`,
        `"${c.course}"`,
        `"${c.date}"`,
        `"${c.time}"`,
        `"${c.status}"`,
        `"${c.cvUrl ?? ""}"`,
        `"${c.diplomaUrl ?? ""}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "consultations-tca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessMsg("Le téléchargement du fichier CSV a été lancé.");
  }

  const pendingCount = consultations.filter(
    (c) => c.status === "En attente"
  ).length;
  const confirmedCount = consultations.filter(
    (c) => c.status === "Confirmée"
  ).length;
  const toContactCount = consultations.filter(
    (c) => c.status === "À contacter"
  ).length;

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      {/* ================= EN-TÊTE ================= */}
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Gestion des consultations
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Consultez et gérez toutes les demandes de consultation.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#81786f]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un candidat..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            onClick={() => void fetchConsultations(true)}
            disabled={loading || mutatingId !== null}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#df171d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
          >
            <Plus size={19} />
            Actualiser
          </button>
        </div>
      </header>

      {successMsg && (
        <div className="fixed bottom-5 right-5 z-[80] flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-3 rounded-xl border border-[#24723d]/25 bg-[#e4f4e8] px-4 py-3 text-sm font-medium text-[#24723d] shadow-lg">
          <CheckCircle2 size={19} aria-hidden="true" className="shrink-0" />
          <p role="status" className="flex-1">{successMsg}</p>
          <button type="button" aria-label="Fermer le message" onClick={() => setSuccessMsg("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#df171d]/25 bg-[#fdebea] px-4 py-3 text-sm font-medium text-[#bd1117]"
        >
          {errorMsg}
        </div>
      )}

      {/* ================= CARTES KPI ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total consultations"
          value={loading ? "—" : String(consultations.length)}
          note="Enregistrées dans Supabase"
          tone="red"
        />
        <StatCard
          icon={Clock3}
          label="En attente"
          value={loading ? "—" : String(pendingCount)}
          note="À traiter en priorité"
          tone="gold"
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmées"
          value={loading ? "—" : String(confirmedCount)}
          note="Entretiens validés"
          tone="green"
        />
        <StatCard
          icon={UserCheck}
          label="À contacter"
          value={loading ? "—" : String(toContactCount)}
          note="Rappel téléphonique requis"
          tone="pink"
        />
      </section>

      {/* ================= TABLEAU PRINCIPAL ================= */}
      <section className="mt-4 grid grid-cols-1 items-start gap-4">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          {/* Onglets */}
          <div className="overflow-x-auto border-b border-[#e6d8c7] px-4">
            <div className="flex min-w-max gap-6">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`border-b-2 px-1 py-3 text-xs font-bold transition ${
                    activeTab === tab.key
                      ? "border-[#df171d] text-[#df171d]"
                      : "border-transparent text-[#686158] hover:text-[#211f1c]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Barre de filtres */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Niveau"
              value={selectedLevel}
              onChange={setSelectedLevel}
              options={[
                { value: "all", label: "Niveau" },
                { value: "A1", label: "Niveau A1" },
                { value: "A2", label: "Niveau A2" },
                { value: "B1", label: "Niveau B1" },
                { value: "B2", label: "Niveau B2" },
              ]}
            />
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveTab("Toutes");
                setSelectedLevel("all");
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
              title="Réinitialiser les filtres"
            >
              <X size={17} />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="ml-auto flex h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 text-sm font-bold hover:border-[#e9151d]"
            >
              <Download size={17} />
              Exporter
            </button>
          </div>

          <h2 className="px-4 pb-2 pt-3 text-base font-extrabold">
            Liste des consultations ({filteredConsultations.length})
          </h2>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#686158]">
              <Loader2 className="h-5 w-5 animate-spin text-[#df171d]" />
              <span>Chargement des consultations...</span>
            </div>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="w-full min-w-[980px] table-fixed text-left text-sm xl:min-w-0">
                <thead className="bg-[#f2e6d7] text-[#51473f]">
                  <tr>
                    <th className="w-9 rounded-l-xl px-2 py-2.5">
                      <CheckBox
                        checked={allVisibleSelected}
                        onChange={toggleAll}
                      />
                    </th>
                    <th className="w-[22%] px-2 py-2.5">Candidat</th>
                    <th className="w-[16%] px-2 py-2.5">Formation</th>
                    <th className="w-[17%] px-2 py-2.5">Date &amp; Heure</th>
                    <th className="w-[15%] px-2 py-2.5">Téléphone</th>
                    <th className="w-[13%] px-2 py-2.5">Statut</th>
                    <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredConsultations.map((item, index) => {
                    const selected = selectedIds.includes(item.id);
                    const isBusy = mutatingId === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setDetailId(item.id)}
                        className={`cursor-pointer border-b border-[#dfcebb] transition ${
                          selected
                            ? "bg-[#efcbc6]"
                            : getRowColor(item.status, index)
                        }`}
                      >
                        <td
                          className="px-3 py-3"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <CheckBox
                            checked={selected}
                            onChange={() => toggleOne(item.id)}
                          />
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarColor(
                                item.status
                              )}`}
                            >
                              {item.initials}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate font-bold">
                                  {item.candidateName}
                                </p>
                                {item.cvUrl && (
                                  <span
                                    title="CV disponible"
                                    className="inline-flex shrink-0 items-center rounded bg-[#fffaf4]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#df171d] ring-1 ring-[#e4d1bb]"
                                  >
                                    CV
                                  </span>
                                )}
                                {item.diplomaUrl && (
                                  <span
                                    title="Diplôme disponible"
                                    className="inline-flex shrink-0 items-center rounded bg-[#fffaf4]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#815b00] ring-1 ring-[#e4d1bb]"
                                  >
                                    Diplôme
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs text-[#686158]">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="truncate px-3 py-3">{item.course}</td>
                        <td className="truncate px-3 py-3">
                          <span className="font-semibold">{item.date}</span>
                          <span className="ml-1 text-xs text-[#686158]">
                            - {item.time}
                          </span>
                        </td>
                        <td className="truncate px-3 py-3">{item.phone}</td>
                        <td className="px-3 py-3">
                          <ConsultationStatusBadge status={item.status} />
                        </td>

                        <td
                          className="relative px-3 py-3 text-center"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setOpenedAction((current) =>
                                current === item.id ? null : item.id
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5] disabled:opacity-50"
                            aria-label={`Actions pour ${item.candidateName}`}
                          >
                            {isBusy ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <MoreVertical size={19} />
                            )}
                          </button>

                          {openedAction === item.id && (
                            <div
                              className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                index >= filteredConsultations.length - 2
                                  ? "bottom-10"
                                  : "top-10"
                              }`}
                            >
                              <ActionButton
                                icon={Eye}
                                label="Voir les détails"
                                onClick={() => {
                                  setDetailId(item.id);
                                  setOpenedAction(null);
                                }}
                              />
                              <ActionButton
                                icon={Check}
                                label="Confirmer"
                                onClick={() =>
                                  changeStatus(item.id, "Confirmée")
                                }
                              />
                              <ActionButton
                                icon={Mail}
                                label="À contacter"
                                onClick={() =>
                                  changeStatus(item.id, "À contacter")
                                }
                              />
                              <ActionButton
                                icon={XCircle}
                                label="Refuser"
                                danger
                                onClick={() => void manageRequests([item.id], "refuse")}
                              />
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredConsultations.length === 0 && (
                <div className="py-14 text-center text-sm text-[#686158]">
                  Aucune consultation trouvée.
                </div>
              )}
            </div>
          )}

          {/* Pied de tableau */}
          <div className="flex flex-col gap-4 border-t border-[#e6d8c7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#fbe9e6] p-2">
                  <span className="px-2 text-sm font-bold">
                    {selectedIds.length} sélectionnée
                    {selectedIds.length > 1 ? "s" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => void manageRequests(selectedIds, "confirm")}
                    disabled={mutatingId !== null}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => void manageRequests(selectedIds, "refuse")}
                    disabled={mutatingId !== null}
                    className="flex items-center gap-2 rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d]"
                  >
                    <XCircle size={15} />
                    Refuser
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 text-sm text-[#686158]">
              <span className="mr-3 hidden sm:block">
                Affichage de 1 à {filteredConsultations.length} sur{" "}
                {consultations.length}
              </span>
              <PageButton>
                <ChevronLeft size={17} />
              </PageButton>
              <PageButton active>1</PageButton>
              <PageButton>2</PageButton>
              <PageButton>
                <ChevronRight size={17} />
              </PageButton>
            </div>
          </div>
        </article>
      </section>

      {/* ================= PANNEAU LATÉRAL DÉTAILS ================= */}
      {selectedItem && (
        <DetailsPanel
          key={JSON.stringify([selectedItem.id, selectedItem.date, selectedItem.time])}
          item={selectedItem}
          candidateId={createdAccounts[selectedItem.id]}
          activationLink={activation?.id === selectedItem.id ? activation.link : undefined}
          onCreateAccount={() => void createCandidateAccount(selectedItem.id)}
          saving={mutatingId !== null}
          onClose={() => {
            setDetailId(null);
            setActivation(null);
          }}
          onSaveSchedule={(dateVal, timeVal) =>
            updateSchedule(selectedItem.id, dateVal, timeVal)
          }
          onConfirm={() => changeStatus(selectedItem.id, "Confirmée")}
          onRefuse={() => void manageRequests([selectedItem.id], "refuse")}
        />
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  note: string;
  tone: "red" | "gold" | "green" | "pink";
}) {
  const styles = {
    red: "bg-[#e9151d] text-white",
    gold: "bg-[#fbecd5] text-[#704419]",
    green: "bg-[#e4f3df] text-[#267329]",
    pink: "bg-[#f7d8da] text-[#e9151d]",
  };
  return (
    <article className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_28px_rgba(73,54,41,.07)]">
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${styles[tone]}`}
      >
        <Icon size={26} />
      </div>
      <div>
        <p className="text-sm font-bold text-[#211f1c]">{label}</p>
        <p className="mt-1 text-3xl font-extrabold leading-none">{value}</p>
        <p className="mt-2 text-xs text-[#685b51]">{note}</p>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative" aria-label={label}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 min-w-28 appearance-none rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 pr-8 text-xs font-bold outline-none focus:border-[#e9151d]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
      />
    </label>
  );
}

function CheckBox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex h-5 w-5 items-center justify-center rounded border ${
        checked
          ? "border-[#e9151d] bg-[#e9151d] text-white"
          : "border-[#bda992] bg-[#fffaf4]"
      }`}
      aria-pressed={checked}
    >
      {checked && <Check size={14} strokeWidth={3} />}
    </button>
  );
}

function ConsultationStatusBadge({ status }: { status: ConsultationStatus }) {
  const styles: Record<ConsultationStatus, string> = {
    Confirmée: "bg-[#e4f4e8] text-[#24723d]",
    "En attente": "bg-[#fff1c9] text-[#946b00]",
    "À contacter": "bg-[#fde1df] text-[#bd1117]",
    Refusée: "bg-[#ebe7e2] text-[#686158]",
  };
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function getRowColor(status: ConsultationStatus, index: number) {
  if (status === "Confirmée") {
    return index % 2 === 0
      ? "bg-[#edf7ee] hover:bg-[#dff0e2]"
      : "bg-[#e6f2e8] hover:bg-[#d9ebdc]";
  }

  if (status === "En attente") {
    return index % 2 === 0
      ? "bg-[#fff6dc] hover:bg-[#f9edc8]"
      : "bg-[#fcedcf] hover:bg-[#f5e2bb]";
  }

  if (status === "À contacter") {
    return index % 2 === 0
      ? "bg-[#fdebea] hover:bg-[#f8ddda]"
      : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
  }

  return index % 2 === 0
    ? "bg-[#efebe6] hover:bg-[#e5dfd8]"
    : "bg-[#e9e3dd] hover:bg-[#ded7cf]";
}

function getAvatarColor(status: ConsultationStatus) {
  if (status === "Confirmée") return "bg-[#cfe9d4] text-[#24723d]";
  if (status === "En attente") return "bg-[#f7dfa3] text-[#815b00]";
  if (status === "À contacter") return "bg-[#f4c9c5] text-[#a91218]";
  return "bg-[#ddd6cf] text-[#5f574f]";
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  danger = false,
}: {
  icon: typeof Eye;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold transition hover:bg-[#eadbc9] ${
        danger ? "text-[#df171d]" : "text-[#211f1c]"
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  );
}

function DetailsPanel({
  item,
  candidateId,
  activationLink,
  onCreateAccount,
  saving,
  onClose,
  onSaveSchedule,
  onConfirm,
  onRefuse,
}: {
  item: ConsultationItem;
  candidateId?: string;
  activationLink?: string;
  onCreateAccount: () => void;
  saving: boolean;
  onClose: () => void;
  onSaveSchedule: (dateVal: string, timeVal: string) => Promise<void>;
  onConfirm: () => void;
  onRefuse: () => void;
}) {
  const [dateInput, setDateInput] = useState(() => toIsoDateInput(item.date));
  const [timeInput, setTimeInput] = useState(
    item.time === "À planifier" ? "" : item.time
  );
  function handleSaveDate() {
    if (dateInput && !saving) void onSaveSchedule(dateInput, timeInput);
  }

  const cleanPhone = item.phone.replace(/\D/g, "");

  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Détails de la consultation</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mt-5 flex items-start gap-3 border-b border-[#eadbc9] pb-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbecd5] font-bold text-[#704419]">
          {item.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{item.candidateName}</p>
            <ConsultationStatusBadge status={item.status} />
          </div>
          <p className="mt-1 text-xs font-bold text-[#df171d]">
            {item.reference}
          </p>
          <p className="mt-1 text-xs text-[#686158]">
            Créneau actuel : {item.date} à {item.time}
          </p>
        </div>
      </div>

      <div className="space-y-4 border-b border-[#eadbc9] py-5">
        <Detail icon={Phone} label="Téléphone" value={item.phone} />
        <Detail icon={Mail} label="Email" value={item.email} />
        <Detail icon={MapPin} label="Ville" value={item.city} />
        <Detail icon={GraduationCap} label="Formation" value={item.course} />

        {/* CV et Diplôme téléchargeables */}
        <div className="rounded-xl border border-[#e4d1bb] bg-[#f8eee1] p-3.5">
          <p className="text-xs font-bold text-[#211f1c]">
            Pièces jointes du candidat
          </p>

          <div className="mt-2.5 space-y-2">
            {item.cvUrl ? (
              <a
                href={item.cvUrl}
                download={`CV-${item.candidateName.replace(/\s+/g, "-")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 py-2 text-xs font-bold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
              >
                <span className="flex items-center gap-2 truncate">
                  <FileText size={15} className="shrink-0 text-[#df171d]" />
                  <span className="truncate">Télécharger le CV</span>
                </span>
                <Download size={15} className="shrink-0" />
              </a>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#d8c5ae] bg-[#fffaf4]/60 px-3 py-2 text-xs text-[#81786f]">
                <FileText size={15} className="shrink-0 opacity-60" />
                <span>Aucun CV joint</span>
              </div>
            )}

            {item.diplomaUrl ? (
              <a
                href={item.diplomaUrl}
                download={`Diplome-${item.candidateName.replace(/\s+/g, "-")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 py-2 text-xs font-bold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
              >
                <span className="flex items-center gap-2 truncate">
                  <Award size={15} className="shrink-0 text-[#815b00]" />
                  <span className="truncate">Télécharger le Diplôme</span>
                </span>
                <Download size={15} className="shrink-0" />
              </a>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#d8c5ae] bg-[#fffaf4]/60 px-3 py-2 text-xs text-[#81786f]">
                <Award size={15} className="shrink-0 opacity-60" />
                <span>Aucun diplôme joint</span>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#e4d1bb] bg-[#f8eee1] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#211f1c]">
            <CalendarDays size={16} className="text-[#df171d]" />
            <span>Modifier la date souhaitée</span>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="date"
              value={dateInput}
              onChange={(event) => {
                setDateInput(event.target.value);
              }}
              aria-label="Date souhaitée de consultation"
              className="h-10 rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-2.5 text-xs font-semibold outline-none focus:border-[#e9151d]"
            />
            <input
              type="text"
              value={timeInput}
              onChange={(event) => {
                setTimeInput(event.target.value);
              }}
              placeholder="Ex: 14h30"
              aria-label="Heure souhaitée de consultation"
              className="h-10 rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-2.5 text-xs font-semibold outline-none focus:border-[#e9151d]"
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#686158]">
              {item.date} - {item.time}
            </span>
            <button
              type="button"
              disabled={saving || !dateInput}
              onClick={handleSaveDate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#211f1c] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#3a3632] disabled:opacity-50"
            >
              {saving && <Loader2 size={13} className="animate-spin" />}
              Enregistrer la date
            </button>
          </div>
        </div>
      </div>

      <div className="py-5">
        <p className="flex items-center gap-2 text-sm font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f9dddd] text-[#df171d]">
            <Mail size={15} />
          </span>
          Message du candidat
        </p>
        <p className="mt-3 rounded-xl bg-[#f2e6d7] p-4 text-sm leading-6 text-[#514940]">
          {item.message}
        </p>
      </div>

      <div className="space-y-3">
        {activationLink && (
          <label className="block rounded-xl border border-[#e4d1bb] bg-[#f8eee1] p-3 text-xs font-bold">
            Lien privé à copier et à remettre au candidat
            <input
              className="mt-2 w-full rounded-lg border border-[#e4d1bb] bg-white px-2 py-2 font-normal"
              readOnly
              value={activationLink}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
        )}

        {item.status === "Confirmée" && (candidateId ? (
          <Link
            href={`/admin/apprenants?candidat=${encodeURIComponent(candidateId)}`}
            className="block w-full rounded-xl bg-[#30261f] px-5 py-3 text-center text-sm font-bold text-white"
          >
            Ouvrir le suivi du candidat
          </Link>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={onCreateAccount}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#30261f] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            <UserCheck size={18} />
            Créer le compte candidat
          </button>
        ))}

        <button
          type="button"
          onClick={onConfirm}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#bd1117]"
        >
          <Check size={19} />
          Confirmer la consultation
        </button>

        <button
          type="button"
          onClick={onRefuse}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-5 py-3 text-sm font-bold text-[#686158] hover:border-[#df171d] hover:text-[#df171d]"
        >
          <XCircle size={18} />
          Refuser la demande
        </button>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={`mailto:${item.email}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#e9151d] px-4 py-3 text-sm font-bold text-[#e9151d] hover:bg-[#f7d8da]"
          >
            <Mail size={18} />
            E-mail
          </a>

          <a
            href={`https://wa.me/${cleanPhone}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-[#24723d] px-4 py-3 text-sm font-bold text-[#24723d] hover:bg-[#e4f4e8]"
          >
            <MessageCircle size={18} />
            WhatsApp
          </a>
        </div>
      </div>
    </aside>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon size={19} className="mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-[#686158]">{label}</p>
        <p className="mt-1 text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function PageButton({
  children,
  active = false,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 font-bold transition ${
        active
          ? "border-[#e9151d] bg-[#e9151d] text-white"
          : "border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
      }`}
    >
      {children}
    </button>
  );
}