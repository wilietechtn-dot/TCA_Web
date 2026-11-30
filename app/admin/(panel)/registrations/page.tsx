"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Monitor,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

type Status = "Confirmée" | "En attente" | "À contacter" | "Annulée";
type Format = "Présentiel" | "En ligne" | "Hybride";

type CourseOption = {
  id: string;
  title: string;
  level: string;
  format: string;
  schedule?: string;
};

type Registration = {
  id: string;
  name: string;
  initials: string;
  courseId: string;
  course: string;
  level: string;
  format: Format;
  date: string;
  phone: string;
  email: string;
  city: string;
  availability: string;
  status: Status;
};

const tabs: Array<{ label: string; value: "Toutes" | Status }> = [
  { label: "Toutes", value: "Toutes" },
  { label: "En attente", value: "En attente" },
  { label: "Confirmées", value: "Confirmée" },
  { label: "À contacter", value: "À contacter" },
  { label: "Annulées", value: "Annulée" },
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeRegistration(row: Record<string, unknown>): Registration {
  const name = String(row.candidate_name ?? row.name ?? "Candidat").trim();
  const rawCourse = String(row.course ?? "Allemand A1.1").trim();
  const levelMatch = rawCourse.match(
    /(A1\.1|A1\.2|A2\.1|A2\.2|B1\.1|B1\.2|B2\.1|B2\.2)/
  );
  const level = String(row.level ?? levelMatch?.[1] ?? "A1.1");

  const rawFormat = String(row.format ?? "Présentiel");
  const format: Format =
    rawFormat === "En ligne" || rawFormat === "Hybride"
      ? rawFormat
      : "Présentiel";

  const rawStatus = String(row.status ?? "En attente");
  const status: Status =
    rawStatus === "Confirmée" ||
    rawStatus === "À contacter" ||
    rawStatus === "Annulée"
      ? rawStatus
      : "En attente";

  return {
    id: String(row.id ?? ""),
    name,
    initials: String(row.initials ?? getInitials(name)),
    courseId: String(row.course_id ?? ""),
    course: rawCourse,
    level,
    format,
    date: String(row.date_label ?? row.date ?? ""),
    phone: String(row.phone ?? ""),
    email: String(row.email ?? ""),
    city: String(row.city ?? "Tunis"),
    availability: String(row.availability ?? "Matin"),
    status,
  };
}

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"Toutes" | Status>("Toutes");
  const [level, setLevel] = useState("Tous");
  const [format, setFormat] = useState("Tous");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [regRes, coursesRes] = await Promise.all([
        fetch("/api/registrations", { cache: "no-store" }),
        fetch("/api/courses", { cache: "no-store" }),
      ]);

      const regData = await regRes.json();
      if (!regRes.ok) {
        throw new Error(
          regData.error || "Impossible de charger les inscriptions."
        );
      }
      if (Array.isArray(regData.registrations)) {
        setRegistrations(regData.registrations.map(normalizeRegistration));
      }

      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        const list = Array.isArray(coursesData.courses)
          ? coursesData.courses
          : Array.isArray(coursesData)
          ? coursesData
          : [];
        setCourses(
          list.map((c: Record<string, unknown>) => ({
            id: String(c.id ?? ""),
            title: String(c.title ?? c.name ?? "Cours"),
            level: String(c.level ?? ""),
            format: String(c.format ?? "Présentiel"),
            schedule: String(c.schedule ?? ""),
          }))
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors du chargement des données."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const pending = registrations.filter((r) => r.status === "En attente").length;
    const confirmed = registrations.filter((r) => r.status === "Confirmée").length;
    const toContact = registrations.filter((r) => r.status === "À contacter").length;
    return {
      total: registrations.length,
      pending,
      confirmed,
      toContact,
    };
  }, [registrations]);

  const filteredRegistrations = useMemo(() => {
    const query = search.trim().toLowerCase();
    return registrations.filter((registration) => {
      const matchesSearch =
        !query ||
        registration.name.toLowerCase().includes(query) ||
        registration.phone.toLowerCase().includes(query) ||
        registration.course.toLowerCase().includes(query);
      const matchesTab =
        activeTab === "Toutes" || registration.status === activeTab;
      const matchesLevel = level === "Tous" || registration.level === level;
      const matchesFormat =
        format === "Tous" || registration.format === format;
      return matchesSearch && matchesTab && matchesLevel && matchesFormat;
    });
  }, [registrations, search, activeTab, level, format]);

  const selectedRegistration =
    registrations.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredRegistrations.length > 0 &&
    filteredRegistrations.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredRegistrations.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([...current, ...filteredRegistrations.map((item) => item.id)])
        )
      );
    }
  }

  async function updateStatus(id: string, status: Status) {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/registrations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Échec de la mise à jour du statut.");
      }
      setRegistrations((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de la mise à jour."
      );
    } finally {
      setActionId(null);
    }
  }

  async function assignCourse(registrationId: string, course: CourseOption) {
    setErrorMsg("");
    const nextFormat: Format =
      course.format === "En ligne" || course.format === "Hybride"
        ? course.format
        : "Présentiel";

    const res = await fetch(`/api/registrations/${registrationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_id: course.id,
        course: course.title,
        level: course.level || undefined,
        format: nextFormat,
        status: "Confirmée",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Impossible d'affecter le cours.");
      return false;
    }

    setRegistrations((current) =>
      current.map((item) =>
        item.id === registrationId
          ? {
              ...item,
              courseId: course.id,
              course: course.title,
              level: course.level || item.level,
              format: nextFormat,
              status: "Confirmée",
            }
          : item
      )
    );
    return true;
  }

  async function confirmSelected() {
    if (selectedIds.length === 0) return;
    setErrorMsg("");
    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          const res = await fetch(`/api/registrations/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "Confirmée" }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Erreur lors de la confirmation.");
          }
        })
      );
      setRegistrations((current) =>
        current.map((item) =>
          selectedIds.includes(item.id) ? { ...item, status: "Confirmée" } : item
        )
      );
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors de la confirmation groupée."
      );
    }
  }

  async function deleteOne(id: string) {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/registrations/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Échec de la suppression.");
      }
      setRegistrations((current) => current.filter((item) => item.id !== id));
      setSelectedIds((current) => current.filter((item) => item !== id));
      if (detailId === id) setDetailId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de la suppression."
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteSelected() {
    if (selectedIds.length === 0) return;
    setErrorMsg("");
    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          const res = await fetch(`/api/registrations/${id}`, {
            method: "DELETE",
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Échec de la suppression.");
          }
        })
      );
      setRegistrations((current) =>
        current.filter((item) => !selectedIds.includes(item.id))
      );
      if (detailId !== null && selectedIds.includes(detailId)) setDetailId(null);
      setSelectedIds([]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression groupée."
      );
    }
  }

  function handleExportCsv() {
    const headers = [
      "Candidat",
      "Formation",
      "Format",
      "Date",
      "Téléphone",
      "Email",
      "Ville",
      "Statut",
    ];
    const rows = registrations.map((r) =>
      [
        `"${r.name.replace(/"/g, '""')}"`,
        `"${r.course.replace(/"/g, '""')}"`,
        `"${r.format.replace(/"/g, '""')}"`,
        `"${r.date.replace(/"/g, '""')}"`,
        `"${r.phone.replace(/"/g, '""')}"`,
        `"${r.email.replace(/"/g, '""')}"`,
        `"${r.city.replace(/"/g, '""')}"`,
        `"${r.status.replace(/"/g, '""')}"`,
      ].join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "toutes-inscriptions-tca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Gestion des inscriptions
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Consultez et gérez toutes les demandes d’inscription.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#81786f]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un candidat..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            className="flex h-12 items-center gap-3 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5eadc] text-sm font-bold">
              AT
            </span>
            <span className="hidden text-sm font-bold sm:block">Admin TCA</span>
            <ChevronDown size={16} />
          </button>

          <button
            type="button"
            onClick={loadData}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#df171d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
          >
            <Plus size={19} />
            Actualiser
          </button>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#df171d]/25 bg-[#fdebea] px-4 py-3 text-sm font-medium text-[#bd1117]"
        >
          {errorMsg}
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total inscriptions"
          value={String(counts.total)}
          note="Inscriptions enregistrées"
          tone="red"
        />
        <StatCard
          icon={Clock3}
          label="En attente"
          value={String(counts.pending)}
          note="À traiter en priorité"
          tone="gold"
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmées"
          value={String(counts.confirmed)}
          note="Dossiers validés"
          tone="green"
        />
        <StatCard
          icon={UserRound}
          label="À contacter"
          value={String(counts.toContact)}
          note="Relance téléphonique ou e-mail"
          tone="pink"
        />
      </section>

      <section className="mt-4 grid grid-cols-1 items-start gap-4">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <div className="overflow-x-auto border-b border-[#e6d8c7] px-4">
            <div className="flex min-w-max gap-6">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`border-b-2 px-1 py-3 text-xs font-bold transition ${
                    activeTab === tab.value
                      ? "border-[#df171d] text-[#df171d]"
                      : "border-transparent text-[#686158] hover:text-[#211f1c]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Niveau"
              value={level}
              onChange={setLevel}
              options={[
                "Tous",
                "A1.1",
                "A1.2",
                "A2.1",
                "A2.2",
                "B1.1",
                "B1.2",
                "B2.1",
                "B2.2",
              ]}
            />
            <FilterSelect
              label="Format"
              value={format}
              onChange={setFormat}
              options={["Tous", "Présentiel", "En ligne", "Hybride"]}
            />
            <button
              type="button"
              onClick={() => {
                setLevel("Tous");
                setFormat("Tous");
                setActiveTab("Toutes");
                setSearch("");
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
              title="Réinitialiser les filtres"
            >
              <Filter size={18} />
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
            Liste des inscriptions ({filteredRegistrations.length})
          </h2>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#686158]">
              <Loader2 className="animate-spin text-[#df171d]" size={20} />
              Chargement des inscriptions...
            </div>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="w-full min-w-[960px] table-fixed text-left text-sm xl:min-w-0">
                <thead className="bg-[#f2e6d7] text-[#51473f]">
                  <tr>
                    <th className="w-9 rounded-l-xl px-2 py-2.5">
                      <CheckBox
                        checked={allVisibleSelected}
                        onChange={toggleAll}
                      />
                    </th>
                    <th className="w-[20%] px-2 py-2.5">Candidat</th>
                    <th className="w-[18%] px-2 py-2.5">Formation</th>
                    <th className="w-[12%] px-2 py-2.5">Format</th>
                    <th className="w-[14%] px-2 py-2.5">Date</th>
                    <th className="w-[15%] px-2 py-2.5">Téléphone</th>
                    <th className="w-[13%] px-2 py-2.5">Statut</th>
                    <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRegistrations.map((registration, index) => {
                    const selected = selectedIds.includes(registration.id);
                    return (
                      <tr
                        key={registration.id}
                        onClick={() => setDetailId(registration.id)}
                        className={`cursor-pointer border-b border-[#dfcebb] transition ${
                          selected
                            ? "bg-[#efcbc6]"
                            : getRowColor(registration.status, index)
                        }`}
                      >
                        <td
                          className="px-3 py-3"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <CheckBox
                            checked={selected}
                            onChange={() => toggleOne(registration.id)}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarColor(
                                registration.status
                              )}`}
                            >
                              {registration.initials}
                            </span>
                            <span className="truncate font-bold">
                              {registration.name}
                            </span>
                          </div>
                        </td>
                        <td className="truncate px-3 py-3 font-medium">
                          {registration.course}
                        </td>
                        <td className="truncate px-3 py-3">
                          {registration.format}
                        </td>
                        <td className="truncate px-3 py-3">
                          {registration.date}
                        </td>
                        <td className="truncate px-3 py-3">
                          {registration.phone}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={registration.status} />
                        </td>
                        <td
                          className="relative px-3 py-3 text-center"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActionId((current) =>
                                current === registration.id
                                  ? null
                                  : registration.id
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5]"
                            aria-label={`Actions pour ${registration.name}`}
                          >
                            <MoreVertical size={19} />
                          </button>

                          {actionId === registration.id && (
                            <div
                              className={`absolute right-8 z-30 w-52 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                index >= filteredRegistrations.length - 2
                                  ? "bottom-10"
                                  : "top-10"
                              }`}
                            >
                              <ActionButton
                                icon={BookOpen}
                                label="Affecter à un cours"
                                onClick={() => {
                                  setDetailId(registration.id);
                                  setActionId(null);
                                }}
                              />
                              <ActionButton
                                icon={Eye}
                                label="Voir les détails"
                                onClick={() => {
                                  setDetailId(registration.id);
                                  setActionId(null);
                                }}
                              />
                              <ActionButton
                                icon={Check}
                                label="Confirmer"
                                onClick={() =>
                                  updateStatus(registration.id, "Confirmée")
                                }
                              />
                              <ActionButton
                                icon={Mail}
                                label="À contacter"
                                onClick={() =>
                                  updateStatus(registration.id, "À contacter")
                                }
                              />
                              <ActionButton
                                icon={Trash2}
                                label="Supprimer"
                                danger
                                onClick={() => deleteOne(registration.id)}
                              />
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredRegistrations.length === 0 && (
                <div className="py-14 text-center text-sm text-[#686158]">
                  Aucune inscription trouvée.
                </div>
              )}
            </div>
          )}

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
                    onClick={confirmSelected}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="flex items-center gap-2 rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d]"
                  >
                    <Trash2 size={15} />
                    Supprimer
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 text-sm text-[#686158]">
              <span className="mr-3 hidden sm:block">
                Affichage de 1 à {filteredRegistrations.length} sur{" "}
                {registrations.length}
              </span>
              <PageButton>
                <ChevronLeft size={17} />
              </PageButton>
              <PageButton active>1</PageButton>
              <PageButton>
                <ChevronRight size={17} />
              </PageButton>
            </div>
          </div>
        </article>

        {selectedRegistration && (
          <DetailsPanel
            registration={selectedRegistration}
            courses={courses}
            onClose={() => setDetailId(null)}
            onConfirm={() =>
              updateStatus(selectedRegistration.id, "Confirmée")
            }
            onAssignCourse={(course) =>
              assignCourse(selectedRegistration.id, course)
            }
          />
        )}
      </section>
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
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 min-w-28 appearance-none rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 pr-8 text-xs font-bold outline-none focus:border-[#e9151d]"
      >
        <option value="Tous">{label}</option>
        {options
          .filter((option) => option !== "Tous")
          .map((option) => (
            <option key={option} value={option}>
              {option}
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

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Confirmée: "bg-[#e4f4e8] text-[#24723d]",
    "En attente": "bg-[#fff1c9] text-[#946b00]",
    "À contacter": "bg-[#fde1df] text-[#bd1117]",
    Annulée: "bg-[#ebe7e2] text-[#686158]",
  };
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function getRowColor(status: Status, index: number) {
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

function getAvatarColor(status: Status) {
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
  registration,
  courses,
  onClose,
  onConfirm,
  onAssignCourse,
}: {
  registration: Registration;
  courses: CourseOption[];
  onClose: () => void;
  onConfirm: () => void;
  onAssignCourse: (course: CourseOption) => Promise<boolean>;
}) {
  const [selectedCourseId, setSelectedCourseId] = useState(
    registration.courseId || ""
  );
  const [assigning, setAssigning] = useState(false);
  const [assignedSuccess, setAssignedSuccess] = useState(false);

  useEffect(() => {
    setSelectedCourseId(registration.courseId || "");
    setAssignedSuccess(false);
  }, [registration.id, registration.courseId]);

  async function handleAssign() {
    const chosen = courses.find((c) => c.id === selectedCourseId);
    if (!chosen) return;
    setAssigning(true);
    setAssignedSuccess(false);
    const ok = await onAssignCourse(chosen);
    setAssigning(false);
    if (ok) setAssignedSuccess(true);
  }

  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Détails de l’inscription</h2>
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
          {registration.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{registration.name}</p>
            <StatusBadge status={registration.status} />
          </div>
          <p className="mt-1 text-xs text-[#686158]">Candidat</p>
          <p className="mt-1 text-xs text-[#686158]">
            Inscrit le {registration.date}
          </p>
        </div>
      </div>

      {/* AFFECTATION À UN COURS CRÉÉ */}
      <div className="border-b border-[#eadbc9] py-5">
        <label className="flex items-center gap-2 text-sm font-extrabold text-[#211f1c]">
          <BookOpen size={17} className="text-[#df171d]" />
          Affecter à un cours existant
        </label>

        <div className="mt-3 space-y-2.5">
          <div className="relative">
            <select
              value={selectedCourseId}
              onChange={(e) => {
                setSelectedCourseId(e.target.value);
                setAssignedSuccess(false);
              }}
              className="h-11 w-full appearance-none rounded-xl border border-[#e4d1bb] bg-[#f8eee1] px-3.5 pr-9 text-xs font-bold outline-none focus:border-[#e9151d]"
            >
              <option value="">-- Sélectionner un cours --</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title} {course.level ? `(${course.level})` : ""} —{" "}
                  {course.format}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#686158]"
            />
          </div>

          <button
            type="button"
            disabled={!selectedCourseId || assigning}
            onClick={handleAssign}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#211f1c] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#3a3631] disabled:opacity-50"
          >
            {assigning ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Affectation...
              </>
            ) : (
              <>
                <Check size={15} />
                Affecter et confirmer
              </>
            )}
          </button>

          {assignedSuccess && (
            <p className="text-xs font-bold text-[#24723d]">
              Candidat affecté au cours avec succès.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4 py-5">
        <Detail icon={Phone} label="Téléphone" value={registration.phone} />
        <Detail icon={Mail} label="Email" value={registration.email} />
        <Detail icon={MapPin} label="Ville" value={registration.city} />
        <Detail
          icon={GraduationCap}
          label="Formation actuelle"
          value={registration.course}
        />
        <Detail icon={Monitor} label="Format" value={registration.format} />
        <Detail
          icon={Clock3}
          label="Disponibilité préférée"
          value={registration.availability}
        />
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onConfirm}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#bd1117]"
        >
          <Check size={19} />
          Confirmer l’inscription
        </button>

        <a
          href={`mailto:${registration.email}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e9151d] px-5 py-3.5 text-sm font-bold text-[#e9151d] hover:bg-[#f7d8da]"
        >
          <Mail size={19} />
          Contacter
        </a>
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