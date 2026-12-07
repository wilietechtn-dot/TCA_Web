"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  Loader2,
  Mail,
  MessageCircle,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";

type Project = "Ausbildung" | "Études" | "Visa étudiant" | "Chancenkarte";
type DossierStatus = "Envoyé" | "À compléter";
type DocumentStatus = "Reçu" | "Manquant" | "En vérification" | "À préparer";
type DocumentKey = "personalInfo" | "cv" | "diploma" | "passport";

type CandidateDocument = {
  id?: string | number;
  key: DocumentKey;
  name: string;
  status: DocumentStatus;
  fileUrl?: string | null;
};

type Dossier = {
  id: number | string;
  name: string;
  initials: string;
  nationality: string;
  project: Project;
  projects: string[];
  documentsCount: number;
  registeredAt: string;
  status: DossierStatus;
  phone: string;
  email: string;
  passportUrl: string | null;
  documents: CandidateDocument[];
};

type ApiDoc = {
  id?: string | number;
  doc_name?: string;
  status?: string;
  file_url?: string | null;
};

type ApiDossier = {
  id: number | string;
  candidate_name?: string;
  full_name?: string;
  nationality?: string | null;
  project?: string | null;
  status?: string | null;
  phone?: string | null;
  email?: string | null;
  passport_url?: string | null;
  created_at?: string | null;
  dossier_documents?: ApiDoc[] | null;
};

const PAGE_SIZE = 10;

function normalizeProject(raw?: string | null): Project {
  if (raw === "Études" || raw === "Études universitaires") return "Études";
  if (raw === "Visa étudiant") return "Visa étudiant";
  if (raw === "Chancenkarte" || raw === "Recherche d’emploi") {
    return "Chancenkarte";
  }
  return "Ausbildung";
}

function normalizeStatus(raw?: string | null): DossierStatus {
  return raw === "Envoyé" ? "Envoyé" : "À compléter";
}

function normalizeDocStatus(raw?: string | null): DocumentStatus {
  if (
    raw === "Reçu" ||
    raw === "Manquant" ||
    raw === "En vérification" ||
    raw === "À préparer"
  ) {
    return raw;
  }
  return "Manquant";
}

function inferDocKey(docName?: string): DocumentKey {
  const lower = (docName ?? "").toLowerCase();
  if (lower.includes("coordonn")) return "personalInfo";
  if (lower.includes("cv")) return "cv";
  if (lower.includes("dipl")) return "diploma";
  return "passport";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CA";
  return parts
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function computeDocStats(docs: CandidateDocument[]) {
  const receivedCount = docs.filter((doc) => doc.status === "Reçu").length;
  return { documentsCount: receivedCount };
}

function mapApiDossier(row: ApiDossier): Dossier {
  const name = (row.candidate_name ?? row.full_name ?? "Candidat").trim();
  const passportUrl = row.passport_url ?? null;

  const mappedDocs: CandidateDocument[] = (row.dossier_documents ?? []).map(
    (d, idx) => {
      const key = inferDocKey(d.doc_name);
      return {
        id: d.id ?? idx,
        key,
        name: d.doc_name ?? "Document",
        status: normalizeDocStatus(d.status),
        fileUrl:
          key === "passport"
            ? (d.file_url ?? passportUrl)
            : (d.file_url ?? null),
      };
    }
  );

  const documents = mappedDocs.filter((doc) => doc.name.trim().toLowerCase() === "passeport");
  if (!documents.length) {
    documents.push({ key: "passport", name: "Passeport", status: passportUrl ? "Reçu" : "Manquant", fileUrl: passportUrl });
  }
  const stats = computeDocStats(documents);
  const projects = row.project?.split(",").map((project) => project.trim()).filter(Boolean) ?? [];
  const registeredAt = row.created_at
    ? new Intl.DateTimeFormat("fr-TN", { dateStyle: "medium", timeZone: "Africa/Tunis" }).format(new Date(row.created_at))
    : "—";

  return {
    id: row.id,
    name,
    initials: getInitials(name),
    nationality: row.nationality?.trim() || "Non précisée",
    project: normalizeProject(projects[0]),
    projects,
    documentsCount: stats.documentsCount,
    registeredAt,
    status: normalizeStatus(row.status),
    phone: row.phone ?? "",
    email: row.email ?? "",
    passportUrl,
    documents,
  };
}

const tabs: Array<{ label: string; value: "Tous" | DossierStatus }> = [
  { label: "Tous", value: "Tous" },
  { label: "Envoyé", value: "Envoyé" },
  { label: "À compléter", value: "À compléter" },
];

export default function AdminDossiersPage() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"Tous" | DossierStatus>("Tous");
  const [project, setProject] = useState("Tous");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Array<number | string>>([]);
  const [detailId, setDetailId] = useState<number | string | null>(null);
  const [actionId, setActionId] = useState<number | string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadDossiers() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/dossiers", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          if (active) {
            setErrorMsg(data.error ?? "Impossible de charger les dossiers.");
          }
          return;
        }
        if (active && Array.isArray(data.dossiers)) {
          setDossiers(data.dossiers.map((row: ApiDossier) => mapApiDossier(row)));
        }
      } catch {
        if (active) {
          setErrorMsg("Erreur réseau lors du chargement de la base de données.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDossiers();
    return () => {
      active = false;
    };
  }, []);

  const selectedDossier =
    dossiers.find((item) => item.id === detailId) ?? null;


  const kpis = useMemo(() => {
    const total = dossiers.length;
    const sent = dossiers.filter((d) => d.status === "Envoyé").length;
    const toComplete = dossiers.filter(
      (d) => d.status === "À compléter"
    ).length;
    const inVerification = dossiers.filter((d) =>
      d.documents.some((doc) => doc.status === "En vérification")
    ).length;

    return { total, sent, toComplete, inVerification };
  }, [dossiers]);

  const filteredDossiers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dossiers.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.nationality.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        item.phone.includes(query);
      const matchesTab = activeTab === "Tous" || item.status === activeTab;
      const matchesProject = project === "Tous" || item.projects.some((choice) => normalizeProject(choice) === project);
      return matchesSearch && matchesTab && matchesProject;
    });
  }, [dossiers, search, activeTab, project]);

  const totalPages = Math.max(1, Math.ceil(filteredDossiers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedDossiers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredDossiers.slice(start, start + PAGE_SIZE);
  }, [filteredDossiers, currentPage]);

  const allVisibleSelected =
    paginatedDossiers.length > 0 &&
    paginatedDossiers.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: number | string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(paginatedDossiers.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([...current, ...paginatedDossiers.map((item) => item.id)])
        )
      );
    }
  }

  async function dossierRequest(id: Dossier["id"], options: RequestInit) {
    const response = await fetch(`/api/dossiers/${encodeURIComponent(id)}`, options);
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || "L’action n’a pas abouti.");
    return data;
  }

  async function patchDossier(id: Dossier["id"], values: Record<string, unknown> | FormData) {
    const data = await dossierRequest(id, {
      method: "PATCH",
      ...(values instanceof FormData ? { body: values } : {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      }),
    });
    if (!data?.dossier) throw new Error("Le dossier mis à jour est indisponible.");
    setDossiers((current) => current.map((item) => item.id === id ? mapApiDossier(data.dossier) : item));
  }

  async function runAction(action: () => Promise<void>, message: string) {
    setErrorMsg(null);
    setSuccessMsg("");
    try {
      await action();
      setSuccessMsg(message);
    } catch (cause) {
      setErrorMsg(cause instanceof Error ? cause.message : "L’action n’a pas abouti.");
    }
  }

  function updateDossierStatus(id: Dossier["id"], status: DossierStatus) {
    setActionId(null);
    return runAction(() => patchDossier(id, { status }), "Le statut du dossier a bien été mis à jour.");
  }

  function changeDocument(id: Dossier["id"], docIndex: number, status: DocumentStatus) {
    const doc = dossiers.find((item) => item.id === id)?.documents[docIndex];
    if (doc?.id == null) return;
    return runAction(() => patchDossier(id, { documentId: doc.id, documentStatus: status }), "Le statut du passeport a bien été mis à jour.");
  }

  function handlePassportUpload(id: Dossier["id"], file: File | undefined) {
    if (!file) return;
    const data = new FormData();
    data.append("passport", file);
    return runAction(() => patchDossier(id, data), "Le passeport a bien été ajouté.");
  }

  function handlePassportDelete(id: Dossier["id"]) {
    return runAction(() => patchDossier(id, { removePassport: true }), "Le passeport a bien été supprimé.");
  }

  async function removeDossier(id: Dossier["id"]) {
    await dossierRequest(id, { method: "DELETE" });
    setDossiers((current) => current.filter((item) => item.id !== id));
    setDetailId((current) => current === id ? null : current);
  }

  async function applyToSelection(action: (id: Dossier["id"]) => Promise<void>) {
    const results = await Promise.allSettled(selectedIds.map(action));
    setSelectedIds((current) => current.filter((id) =>
      !selectedIds.some((selected, index) => selected === id && results[index].status === "fulfilled")));
    const failed = results.filter((result) => result.status === "rejected").length;
    if (failed) throw new Error(`${results.length - failed} dossier(s) sur ${results.length} traité(s). Réessaie pour les dossiers restants.`);
  }

  function markSelectedSent() {
    const message = "Les dossiers sélectionnés ont bien été marqués comme envoyés.";
    return runAction(() => applyToSelection((id) => patchDossier(id, { status: "Envoyé" })), message);
  }

  function deleteOne(id: Dossier["id"]) {
    setActionId(null);
    return runAction(async () => {
      await removeDossier(id);
      setSelectedIds((current) => current.filter((item) => item !== id));
    }, "Le dossier a bien été supprimé.");
  }

  function deleteSelected() {
    const message = "Les dossiers sélectionnés ont bien été supprimés.";
    return runAction(() => applyToSelection(removeDossier), message);
  }

  const startIndex =
    filteredDossiers.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(
    currentPage * PAGE_SIZE,
    filteredDossiers.length
  );

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      {/* ================= EN-TÊTE ================= */}
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Préparation des dossiers
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Suivez les candidatures et les documents de chaque candidat.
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
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Rechercher un candidat..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>
        </div>
      </header>

      {successMsg && (
        <div className="fixed bottom-5 right-5 z-[80] flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-3 rounded-xl border border-[#cfe9d4] bg-[#e4f4e8] px-4 py-3 text-sm font-bold text-[#24723d] shadow-lg">
          <Check size={17} aria-hidden="true" />
          <p className="flex-1" role="status">{successMsg}</p>
          <button type="button" onClick={() => setSuccessMsg("")} aria-label="Fermer la confirmation"><X size={17} /></button>
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#bd1117]">
          {errorMsg}
        </div>
      )}

      {/* ================= CARTES KPI DYNAMIQUES ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={FolderOpen}
          label="Total des dossiers"
          value={String(kpis.total)}
          note="Enregistrés dans la base"
          tone="red"
        />
        <StatCard
          icon={Clock3}
          label="Dossiers en cours"
          value={String(kpis.inVerification)}
          note="En vérification documentaire"
          tone="gold"
        />
        <StatCard
          icon={Send}
          label="Envoyés"
          value={String(kpis.sent)}
          note="Dossiers finalisés et transmis"
          tone="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="À compléter"
          value={String(kpis.toComplete)}
          note="Relance candidat requise"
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
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.value);
                    setPage(1);
                  }}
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

          {/* Barre de filtres */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Projet"
              value={project}
              onChange={(val) => {
                setProject(val);
                setPage(1);
              }}
              options={[
                "Tous",
                "Ausbildung",
                "Études",
                "Visa étudiant",
                "Chancenkarte",
              ]}
            />
            <button
              type="button"
              onClick={() => {
                setProject("Tous");
                setActiveTab("Tous");
                setSearch("");
                setPage(1);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
              title="Réinitialiser les filtres"
            >
              <X size={17} />
            </button>
          </div>

          <h2 className="px-4 pb-2 pt-3 text-base font-extrabold">
            Liste des dossiers ({filteredDossiers.length})
          </h2>

          {/* Table */}
          <div className="overflow-x-auto px-2 pb-2">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-[#686158]">
                <Loader2 size={20} className="animate-spin text-[#e9151d]" />
                Chargement des dossiers...
              </div>
            ) : (
              <>
                <table className="w-full min-w-[960px] table-fixed text-left text-sm xl:min-w-0">
                  <thead className="bg-[#f2e6d7] text-[#51473f]">
                    <tr>
                      <th className="w-9 rounded-l-xl px-2 py-2.5">
                        <CheckBox
                          checked={allVisibleSelected}
                          onChange={toggleAll}
                        />
                      </th>
                      <th className="w-[22%] px-2 py-2.5">Candidat</th>
                      <th className="w-[28%] px-2 py-2.5">Projets</th>
                      <th className="w-[12%] px-2 py-2.5">Documents</th>
                      <th className="w-[14%] px-2 py-2.5">Date d’inscription</th>
                      <th className="w-[14%] px-2 py-2.5">Statut</th>
                      <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedDossiers.map((dossier, index) => {
                      const selected = selectedIds.includes(dossier.id);
                      return (
                        <tr
                          key={dossier.id}
                          onClick={() => setDetailId(dossier.id)}
                          className={`cursor-pointer border-b border-[#dfcebb] transition ${
                            selected
                              ? "bg-[#efcbc6]"
                              : getRowColor(dossier.status, index)
                          }`}
                        >
                          <td
                            className="px-3 py-3"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <CheckBox
                              checked={selected}
                              onChange={() => toggleOne(dossier.id)}
                            />
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getAvatarColor(
                                  dossier.status
                                )}`}
                              >
                                {dossier.initials}
                              </span>
                              <div className="flex min-w-0 flex-wrap items-center gap-1">
                                <span className="truncate font-bold">
                                  {dossier.name}
                                </span>
                                {dossier.passportUrl && (
                                  <span
                                    title="Passeport disponible"
                                    className="inline-flex shrink-0 items-center rounded bg-[#fffaf4]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#24723d] ring-1 ring-[#e4d1bb]"
                                  >
                                    Passeport
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            {dossier.projects.length ? dossier.projects.join(", ") : "—"}
                          </td>
                          <td className="px-3 py-3 font-bold">
                            {dossier.documentsCount} /{" "}
                            {dossier.documents.length}
                          </td>
                          <td className="truncate px-3 py-3">
                            {dossier.registeredAt}
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge status={dossier.status} />
                          </td>
                          <td
                            className="relative px-3 py-3 text-center"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActionId((current) =>
                                  current === dossier.id ? null : dossier.id
                                )
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5]"
                              aria-label={`Actions pour ${dossier.name}`}
                            >
                              <MoreVertical size={19} />
                            </button>

                            {actionId === dossier.id && (
                              <div
                                className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                  index >= paginatedDossiers.length - 2
                                    ? "bottom-10"
                                    : "top-10"
                                }`}
                              >
                                <ActionButton
                                  icon={Eye}
                                  label="Voir le dossier"
                                  onClick={() => {
                                    setDetailId(dossier.id);
                                    setActionId(null);
                                  }}
                                />
                                <ActionButton
                                  icon={Check}
                                  label="Envoyé"
                                  onClick={() =>
                                    updateDossierStatus(dossier.id, "Envoyé")
                                  }
                                />
                                <ActionButton
                                  icon={Mail}
                                  label="À compléter"
                                  onClick={() =>
                                    updateDossierStatus(
                                      dossier.id,
                                      "À compléter"
                                    )
                                  }
                                />
                                <ActionButton
                                  icon={Trash2}
                                  label="Supprimer"
                                  danger
                                  onClick={() => deleteOne(dossier.id)}
                                />
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filteredDossiers.length === 0 && (
                  <div className="py-14 text-center text-sm text-[#686158]">
                    Aucun dossier trouvé dans la base de données.
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pied de tableau avec pagination dynamique */}
          <div className="flex flex-col gap-4 border-t border-[#e6d8c7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#fbe9e6] p-2">
                  <span className="px-2 text-sm font-bold">
                    {selectedIds.length} sélectionné
                    {selectedIds.length > 1 ? "s" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={markSelectedSent}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Marquer envoyés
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
                Affichage de {startIndex} à {endIndex} sur{" "}
                {filteredDossiers.length}
              </span>
              <PageButton
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={17} />
              </PageButton>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <PageButton
                  key={p}
                  active={p === currentPage}
                  onClick={() => setPage(p)}
                >
                  {p}
                </PageButton>
              ))}
              <PageButton
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={17} />
              </PageButton>
            </div>
          </div>
        </article>

        {/* Répartition par projet dynamique */}
        <ProjectChart dossiers={dossiers} />
      </section>

      {/* ================= PANNEAU LATÉRAL DÉTAILS ================= */}
      {selectedDossier && (
        <DetailsPanel
          key={selectedDossier.id}
          dossier={selectedDossier}
          onClose={() => setDetailId(null)}
          onAccountCreated={() => {
            setDossiers((current) => current.map((item) =>
              item.id === selectedDossier.id ? { ...item, status: "Envoyé" } : item));
            setSuccessMsg("Le compte candidat est disponible et le dossier est marqué comme envoyé.");
          }}
          onChangeDocument={(docIndex, status) =>
            changeDocument(selectedDossier.id, docIndex, status)
          }
          onUploadPassport={(file) =>
            handlePassportUpload(selectedDossier.id, file)
          }
          onDeletePassport={() => handlePassportDelete(selectedDossier.id)}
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
  icon: typeof FolderOpen;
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

function StatusBadge({ status }: { status: DossierStatus }) {
  const styles: Record<DossierStatus, string> = {
    Envoyé: "bg-[#e4f4e8] text-[#24723d]",
    "À compléter": "bg-[#fde1df] text-[#bd1117]",
  };
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function getRowColor(status: DossierStatus, index: number) {
  if (status === "Envoyé") {
    return index % 2 === 0
      ? "bg-[#edf7ee] hover:bg-[#dff0e2]"
      : "bg-[#e6f2e8] hover:bg-[#d9ebdc]";
  }

  return index % 2 === 0
    ? "bg-[#fdebea] hover:bg-[#f8ddda]"
    : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
}

function getAvatarColor(status: DossierStatus) {
  if (status === "Envoyé") return "bg-[#cfe9d4] text-[#24723d]";
  return "bg-[#f4c9c5] text-[#a91218]";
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
  dossier,
  onClose,
  onAccountCreated,
  onChangeDocument,
  onUploadPassport,
  onDeletePassport,
}: {
  dossier: Dossier;
  onClose: () => void;
  onAccountCreated: () => void;
  onChangeDocument: (index: number, status: DocumentStatus) => void;
  onUploadPassport: (file: File | undefined) => void;
  onDeletePassport: () => void;
}) {
  const cleanPhone = dossier.phone.replace(/\D/g, "");
  const slugName = dossier.name.replace(/\s+/g, "-");

  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[375px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Détails du dossier</h2>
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
          {dossier.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{dossier.name}</p>
            <StatusBadge status={dossier.status} />
          </div>
          <p className="mt-1 text-xs text-[#686158]">
            Projets : {dossier.projects.join(", ") || "—"}
          </p>
          <p className="mt-1 text-xs text-[#686158]">
            Date d’inscription : {dossier.registeredAt}
          </p>
        </div>
      </div>

      {/* Coordonnées personnelles */}
      <div className="space-y-3 border-b border-[#eadbc9] py-4 text-sm">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[#686158]">
          Coordonnées personnelles
        </p>
        <div className="flex items-center gap-3">
          <Globe size={18} className="shrink-0" />
          <span>Nationalité : {dossier.nationality}</span>
        </div>
        <div className="flex items-center gap-3">
          <Phone size={18} className="shrink-0" />
          <span>{dossier.phone}</span>
        </div>
        <div className="flex items-center gap-3">
          <Mail size={18} className="shrink-0" />
          <span>{dossier.email}</span>
        </div>
      </div>

      {/* Pièces du dossier */}
      <div className="border-b border-[#eadbc9] py-4">
        <h3 className="text-sm font-extrabold">
          Pièces du dossier ({dossier.documentsCount} / {dossier.documents.length}
          )
        </h3>
        <div className="mt-3 divide-y divide-[#eadbc9]">
          {dossier.documents.map((doc, index) => {
            const passportLink = doc.fileUrl ?? dossier.passportUrl;
            return (
              <div
                key={`${doc.key}-${doc.id ?? index}`}
                className="flex items-center gap-1.5 py-2.5"
              >
                <FileText
                  size={15}
                  className={
                    doc.status === "Manquant"
                      ? "shrink-0 text-[#e9151d]"
                      : "shrink-0 text-[#686158]"
                  }
                />
                <span className="min-w-0 flex-1 truncate text-xs font-medium">
                  {doc.name}
                </span>

                {doc.key === "passport" && (
                  <>
                    {passportLink ? (
                      <>
                        <a
                          href={passportLink}
                          download={`Passeport-${slugName}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Télécharger le passeport"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e4d1bb] bg-[#fffaf4] text-[#24723d] transition hover:border-[#24723d] hover:bg-[#e4f4e8]"
                        >
                          <Download size={13} />
                        </a>
                        <button
                          type="button"
                          onClick={onDeletePassport}
                          title="Supprimer le passeport"
                          aria-label="Supprimer le passeport"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e4d1bb] bg-[#fffaf4] text-[#df171d] transition hover:border-[#df171d] hover:bg-[#fdebea]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    ) : (
                      <label
                        title="Ajouter le passeport"
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-2 text-[11px] font-bold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
                      >
                        <Plus size={12} />
                        <span>Ajouter</span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            onUploadPassport(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </>
                )}

                <select
                  value={doc.status}
                  disabled={doc.id == null}
                  onChange={(e) =>
                    onChangeDocument(index, e.target.value as DocumentStatus)
                  }
                  aria-label={`Statut de ${doc.name}`}
                  className="rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-2 py-1 text-[11px] font-bold outline-none focus:border-[#e9151d]"
                >
                  <option value="Reçu">Reçu</option>
                  <option value="Manquant">Manquant</option>
                  <option value="En vérification">En vérification</option>
                  <option value="À préparer">À préparer</option>
                </select>
              </div>
            );
          })}
        </div>
      </div>

      <CandidateAccount dossierId={dossier.id} onCreated={onAccountCreated} />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <a
            href={`mailto:${dossier.email}`}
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

function CandidateAccount({ dossierId, onCreated }: { dossierId: Dossier["id"]; onCreated: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [account, setAccount] = useState<{ candidateId: string; activationLink: string | null; warning?: string | null } | null>(null);

  const [accountChecked, setAccountChecked] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/espace-candidat?dossierId=${encodeURIComponent(dossierId)}`, {
      cache: "no-store", signal: controller.signal,
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de vérifier le compte.");
      if (controller.signal.aborted) return;
      if (data.candidateId) setAccount({ candidateId: data.candidateId, activationLink: null });
      setAccountChecked(true);
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Impossible de vérifier le compte.");
      }
    });
    return () => controller.abort();
  }, [dossierId]);

  async function createAccount() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/espace-candidat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "invite-dossier", dossierId: String(dossierId) }),
      });
      const data = await response.json();
      if (!response.ok || !data.candidateId) throw new Error(data.error || "Création du compte impossible.");
      setAccount(data);
      onCreated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Création du compte impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-2 border-b border-[#eadbc9] py-4">
      <h3 className="text-sm font-extrabold">Compte candidat</h3>
      {error && <p role="alert" className="text-sm text-[#9f1118]">{error}</p>}
      {account ? (
        <>
          <p role="status" className="text-sm font-bold text-[#24723d]">
            {account.activationLink ? "Le compte candidat a bien été créé." : "Le compte candidat est disponible."}
          </p>
          {account.warning && <p role="status" className="text-sm text-[#704419]">{account.warning}</p>}
          {account.activationLink && (
            <label className="block text-xs font-bold">
              Lien privé d’activation à remettre au candidat
              <input readOnly value={account.activationLink} onFocus={(event) => event.currentTarget.select()}
                className="mt-1 w-full rounded-lg border border-[#e4d1bb] p-2" />
            </label>
          )}
          <Link className="inline-block text-sm font-bold text-[#9f1118] underline"
            href={`/admin/apprenants/${encodeURIComponent(account.candidateId)}`}>Ouvrir la fiche candidat</Link>
        </>
      ) : (
        <button type="button" disabled={busy || !accountChecked} onClick={() => void createAccount()}
          className="rounded-xl bg-[#24723d] px-4 py-2 text-sm font-bold text-white hover:bg-[#195a2d] disabled:opacity-60">
          {busy ? "Création…" : accountChecked ? "Créer le compte candidat" : "Vérification du compte…"}
        </button>
      )}
    </section>
  );
}

function ProjectChart({ dossiers }: { dossiers: Dossier[] }) {
  const total = dossiers.length;
  const projectsList: Array<{ label: Project; color: string; tint: string }> = [
    { label: "Ausbildung", color: "#e9151d", tint: "#fdebea" },
    { label: "Études", color: "#e7aa18", tint: "#fbf2dc" },
    { label: "Visa étudiant", color: "#2b241f", tint: "#f1ebe4" },
    { label: "Chancenkarte", color: "#24723d", tint: "#e6f4ea" },
  ];

  const stats = projectsList.map(({ label, color, tint }) => {
    const count = dossiers.filter((d) => d.project === label).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    const degrees = total > 0 ? (count / total) * 360 : 0;
    return { label, color, tint, count, pct, degrees };
  });

  let currentDeg = 0;
  const gradientStops =
    total === 0
      ? "#e6d8c7 0deg 360deg"
      : stats
          .filter((item) => item.degrees > 0)
          .map((item) => {
            const start = currentDeg;
            currentDeg += item.degrees;
            return `${item.color} ${start}deg ${currentDeg}deg`;
          })
          .join(", ");

  const topProject = [...stats].sort((a, b) => b.count - a.count)[0];

  return (
    <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
      <div className="grid items-center gap-8 lg:grid-cols-[240px_180px_1fr]">
        <div className="space-y-3">
          <span className="inline-flex items-center rounded-full border border-[#e6d8c7] bg-[#f8eee1] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#686158]">
            Statistiques
          </span>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#211f1c]">
              Répartition par projet
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#686158]">
              Vue d’ensemble des dossiers actifs enregistrés dans la base.
            </p>
          </div>

          {total > 0 && topProject && topProject.count > 0 && (
            <div className="rounded-xl border border-[#eadbc9] bg-[#fbf7f0] px-3.5 py-2.5 text-xs">
              <span className="text-[#686158]">Projet dominant : </span>
              <span className="font-extrabold text-[#211f1c]">
                {topProject.label}
              </span>
              <span className="ml-1 font-bold text-[#df171d]">
                ({topProject.pct}%)
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <div
            className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full shadow-inner transition-transform duration-300 hover:scale-[1.02]"
            style={{
              background: `conic-gradient(${gradientStops || "#e6d8c7 0deg 360deg"})`,
            }}
          >
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-[#efe2d2] bg-[#fffaf4] shadow-sm">
              <span className="text-2xl font-black leading-none text-[#211f1c]">
                {total}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-[#686158]">
                dossier{total > 1 ? "s" : ""} actif{total > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {stats.map((item) => (
            <Legend
              key={item.label}
              color={item.color}
              tint={item.tint}
              label={item.label}
              pct={item.pct}
              count={`${item.count} dossier${item.count > 1 ? "s" : ""}`}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

function Legend({
  color,
  tint,
  label,
  pct,
  count,
}: {
  color: string;
  tint: string;
  label: string;
  pct: number;
  count: string;
}) {
  return (
    <div className="rounded-xl border border-[#eadbc9] bg-[#fbf7f0]/80 p-3.5 transition hover:border-[#d8c1a7] hover:bg-[#fffdf9]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: tint }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
          </span>
          <span className="truncate text-xs font-extrabold text-[#211f1c]">
            {label}
          </span>
        </div>

        <div className="text-right">
          <span className="text-sm font-black text-[#211f1c]">{pct}%</span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e8dccb]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
        </div>
        <span className="shrink-0 text-[11px] font-medium text-[#686158]">
          {count}
        </span>
      </div>
    </div>
  );
}

function PageButton({
  children,
  active = false,
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-[#e9151d] bg-[#e9151d] text-white"
          : "border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
      }`}
    >
      {children}
    </button>
  );
}