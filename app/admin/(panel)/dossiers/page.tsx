"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  FilePlus2,
  FileText,
  FolderOpen,
  Globe,
  Mail,
  MessageCircle,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

type Project = "Ausbildung" | "Études" | "Visa étudiant";
type DossierStatus =
  | "Nouveau"
  | "En cours"
  | "À compléter"
  | "Presque prêt"
  | "Prêt à envoyer"
  | "Envoyé";
type DocumentStatus = "Reçu" | "Manquant" | "En vérification" | "À préparer";

type CandidateDocument = { name: string; status: DocumentStatus };

type Dossier = {
  id: number;
  name: string;
  initials: string;
  nationality: string;
  project: Project;
  progress: number;
  documentsCount: number;
  adviser: string;
  updated: string;
  status: DossierStatus;
  phone: string;
  email: string;
  documents: CandidateDocument[];
};

const baseDocuments: CandidateDocument[] = [
  { name: "Coordonnées personnelles", status: "Reçu" },
  { name: "CV", status: "Reçu" },
  { name: "Diplôme du baccalauréat", status: "Reçu" },
  { name: "Diplôme universitaire", status: "Reçu" },
  { name: "Relevés de notes", status: "Manquant" },
  { name: "Certificat d’allemand", status: "En vérification" },
  { name: "Lettre de motivation", status: "À préparer" },
];

const initialDossiers: Dossier[] = [
  {
    id: 1,
    name: "Rania Boughanmi",
    initials: "RB",
    nationality: "Tunisienne",
    project: "Ausbildung",
    progress: 70,
    documentsCount: 5,
    adviser: "Amel Ben Salah",
    updated: "Aujourd’hui",
    status: "En cours",
    phone: "+216 22 456 781",
    email: "rania.boughanmi@gmail.com",
    documents: baseDocuments,
  },
  {
    id: 2,
    name: "Omar Jelassi",
    initials: "OJ",
    nationality: "Tunisienne",
    project: "Études",
    progress: 40,
    documentsCount: 3,
    adviser: "Karim Trabelsi",
    updated: "Aujourd’hui",
    status: "À compléter",
    phone: "+216 55 741 208",
    email: "omar.jelassi@gmail.com",
    documents: baseDocuments.map((doc, i) => ({
      ...doc,
      status: i < 3 ? "Reçu" : "Manquant",
    })),
  },
  {
    id: 3,
    name: "Lina Khemiri",
    initials: "LK",
    nationality: "Tunisienne",
    project: "Visa étudiant",
    progress: 90,
    documentsCount: 7,
    adviser: "Amel Ben Salah",
    updated: "Hier",
    status: "Presque prêt",
    phone: "+216 98 214 635",
    email: "lina.khemiri@gmail.com",
    documents: baseDocuments.map((doc) => ({ ...doc, status: "Reçu" })),
  },
  {
    id: 4,
    name: "Ahmed Ben Salem",
    initials: "AB",
    nationality: "Tunisienne",
    project: "Ausbildung",
    progress: 100,
    documentsCount: 7,
    adviser: "Karim Trabelsi",
    updated: "28 sept.",
    status: "Prêt à envoyer",
    phone: "+216 27 365 190",
    email: "ahmed.bensalem@gmail.com",
    documents: baseDocuments.map((doc) => ({ ...doc, status: "Reçu" })),
  },
  {
    id: 5,
    name: "Sabrine Mansour",
    initials: "SM",
    nationality: "Tunisienne",
    project: "Études",
    progress: 55,
    documentsCount: 4,
    adviser: "Amel Ben Salah",
    updated: "27 sept.",
    status: "En cours",
    phone: "+216 29 864 172",
    email: "sabrine.mansour@gmail.com",
    documents: baseDocuments.map((doc, i) => ({
      ...doc,
      status: i < 4 ? "Reçu" : "À préparer",
    })),
  },
];

const tabs: Array<{ label: string; value: "Tous" | DossierStatus }> = [
  { label: "Tous", value: "Tous" },
  { label: "Nouveau", value: "Nouveau" },
  { label: "En cours", value: "En cours" },
  { label: "À compléter", value: "À compléter" },
  { label: "Prêt à envoyer", value: "Prêt à envoyer" },
  { label: "Envoyé", value: "Envoyé" },
];

export default function AdminDossiersPage() {
  const [dossiers, setDossiers] = useState(initialDossiers);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"Tous" | DossierStatus>("Tous");
  const [project, setProject] = useState("Tous");
  const [adviser, setAdviser] = useState("Tous");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [note, setNote] = useState("");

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
      const matchesProject = project === "Tous" || item.project === project;
      const matchesAdviser = adviser === "Tous" || item.adviser === adviser;
      return matchesSearch && matchesTab && matchesProject && matchesAdviser;
    });
  }, [dossiers, search, activeTab, project, adviser]);

  const selectedDossier =
    dossiers.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredDossiers.length > 0 &&
    filteredDossiers.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: number) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredDossiers.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([...current, ...filteredDossiers.map((item) => item.id)])
        )
      );
    }
  }

  function updateDossierStatus(id: number, status: DossierStatus) {
    setDossiers((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
    setActionId(null);
  }

  function changeDocument(id: number, docIndex: number, status: DocumentStatus) {
    setDossiers((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        const updatedDocs = item.documents.map((doc, idx) =>
          idx === docIndex ? { ...doc, status } : doc
        );
        const receivedCount = updatedDocs.filter(
          (doc) => doc.status === "Reçu"
        ).length;
        const progress = Math.round(
          (receivedCount / updatedDocs.length) * 100
        );
        return {
          ...item,
          documents: updatedDocs,
          documentsCount: receivedCount,
          progress,
        };
      })
    );
  }

  function markSelectedReady() {
    setDossiers((current) =>
      current.map((item) =>
        selectedIds.includes(item.id)
          ? { ...item, status: "Prêt à envoyer" }
          : item
      )
    );
    setSelectedIds([]);
  }

  function deleteOne(id: number) {
    setDossiers((current) => current.filter((item) => item.id !== id));
    setSelectedIds((current) => current.filter((item) => item !== id));
    if (detailId === id) setDetailId(null);
    setActionId(null);
  }

  function deleteSelected() {
    setDossiers((current) =>
      current.filter((item) => !selectedIds.includes(item.id))
    );
    if (detailId !== null && selectedIds.includes(detailId)) setDetailId(null);
    setSelectedIds([]);
  }

  function handleExportCsv() {
    const headers = [
      "Candidat",
      "Nationalité",
      "Projet",
      "Progression",
      "Documents",
      "Conseiller",
      "Mise à jour",
      "Statut",
    ];
    const rows = filteredDossiers.map((d) =>
      [
        `"${d.name}"`,
        `"${d.nationality}"`,
        `"${d.project}"`,
        `"${d.progress}%"`,
        `"${d.documentsCount}/7"`,
        `"${d.adviser}"`,
        `"${d.updated}"`,
        `"${d.status}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "dossiers-tca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un candidat..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4]"
            aria-label="Notifications"
          >
            <Bell size={21} />
            <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#e9151d] px-1 text-xs font-bold text-white">
              3
            </span>
          </button>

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
            onClick={() => setModalOpen(true)}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#df171d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
          >
            <Plus size={19} />
            Nouveau dossier
          </button>
        </div>
      </header>

      {/* ================= CARTES KPI ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={FolderOpen}
          label="Total des dossiers"
          value="186"
          note="+9% par rapport au mois dernier"
          tone="red"
        />
        <StatCard
          icon={Clock3}
          label="Dossiers en cours"
          value="64"
          note="En vérification documentaire"
          tone="gold"
        />
        <StatCard
          icon={Send}
          label="Prêts à envoyer"
          value="32"
          note="+14% par rapport au mois dernier"
          tone="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="Documents manquants"
          value="21"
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

          {/* Barre de filtres */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Projet"
              value={project}
              onChange={setProject}
              options={["Tous", "Ausbildung", "Études", "Visa étudiant"]}
            />
            <FilterSelect
              label="Conseiller"
              value={adviser}
              onChange={setAdviser}
              options={["Tous", "Amel Ben Salah", "Karim Trabelsi"]}
            />
            <button
              type="button"
              onClick={() => {
                setProject("Tous");
                setAdviser("Tous");
                setActiveTab("Tous");
                setSearch("");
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
            Liste des dossiers ({filteredDossiers.length})
          </h2>

          {/* Table */}
          <div className="overflow-x-auto px-2 pb-2">
            <table className="w-full min-w-[1080px] table-fixed text-left text-sm xl:min-w-0">
              <thead className="bg-[#f2e6d7] text-[#51473f]">
                <tr>
                  <th className="w-9 rounded-l-xl px-2 py-2.5">
                    <CheckBox checked={allVisibleSelected} onChange={toggleAll} />
                  </th>
                  <th className="w-[18%] px-2 py-2.5">Candidat</th>
                  <th className="w-[12%] px-2 py-2.5">Projet</th>
                  <th className="w-[18%] px-2 py-2.5">Progression</th>
                  <th className="w-[11%] px-2 py-2.5">Documents</th>
                  <th className="w-[14%] px-2 py-2.5">Conseiller</th>
                  <th className="w-[11%] px-2 py-2.5">Mise à jour</th>
                  <th className="w-[12%] px-2 py-2.5">Statut</th>
                  <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredDossiers.map((dossier, index) => {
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
                          <span className="truncate font-bold">
                            {dossier.name}
                          </span>
                        </div>
                      </td>
                      <td className="truncate px-3 py-3">{dossier.project}</td>
                      <td className="px-3 py-3">
                        <Progress value={dossier.progress} />
                      </td>
                      <td className="px-3 py-3 font-bold">
                        {dossier.documentsCount} / 7
                      </td>
                      <td className="truncate px-3 py-3">{dossier.adviser}</td>
                      <td className="truncate px-3 py-3">{dossier.updated}</td>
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
                              index >= filteredDossiers.length - 2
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
                              label="Prêt à envoyer"
                              onClick={() =>
                                updateDossierStatus(
                                  dossier.id,
                                  "Prêt à envoyer"
                                )
                              }
                            />
                            <ActionButton
                              icon={Mail}
                              label="À compléter"
                              onClick={() =>
                                updateDossierStatus(dossier.id, "À compléter")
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
                Aucun dossier trouvé.
              </div>
            )}
          </div>

          {/* Pied de tableau */}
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
                    onClick={markSelectedReady}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Marquer prêts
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
                Affichage de 1 à {filteredDossiers.length} sur 186
              </span>
              <PageButton>
                <ChevronLeft size={17} />
              </PageButton>
              <PageButton active>1</PageButton>
              <PageButton>2</PageButton>
              <PageButton>3</PageButton>
              <span>…</span>
              <PageButton>38</PageButton>
              <PageButton>
                <ChevronRight size={17} />
              </PageButton>
            </div>
          </div>
        </article>

        {/* Répartition par projet */}
        <ProjectChart />
      </section>

      {/* ================= PANNEAU LATÉRAL DÉTAILS ================= */}
      {selectedDossier && (
        <DetailsPanel
          dossier={selectedDossier}
          note={note}
          setNote={setNote}
          onClose={() => setDetailId(null)}
          onChangeStatus={(status) =>
            updateDossierStatus(selectedDossier.id, status)
          }
          onChangeDocument={(docIndex, status) =>
            changeDocument(selectedDossier.id, docIndex, status)
          }
        />
      )}

      {/* ================= MODALE NOUVEAU DOSSIER ================= */}
      {modalOpen && (
        <NewDossierModal
          onClose={() => setModalOpen(false)}
          onCreate={(dossier) => {
            setDossiers((current) => [...current, dossier]);
            setDetailId(dossier.id);
            setModalOpen(false);
          }}
          nextId={Math.max(0, ...dossiers.map((item) => item.id)) + 1}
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

function Progress({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4ddd4]">
        <div
          className="h-full rounded-full bg-[#e9151d]"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-bold">{value}%</span>
    </div>
  );
}

function StatusBadge({ status }: { status: DossierStatus }) {
  const styles: Record<DossierStatus, string> = {
    Nouveau: "bg-[#ebe7e2] text-[#686158]",
    "En cours": "bg-[#fff1c9] text-[#946b00]",
    "À compléter": "bg-[#fde1df] text-[#bd1117]",
    "Presque prêt": "bg-[#fff1c9] text-[#946b00]",
    "Prêt à envoyer": "bg-[#e4f4e8] text-[#24723d]",
    Envoyé: "bg-[#e4f4e8] text-[#24723d]",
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
  if (status === "Prêt à envoyer" || status === "Envoyé") {
    return index % 2 === 0
      ? "bg-[#edf7ee] hover:bg-[#dff0e2]"
      : "bg-[#e6f2e8] hover:bg-[#d9ebdc]";
  }

  if (status === "En cours" || status === "Presque prêt") {
    return index % 2 === 0
      ? "bg-[#fff6dc] hover:bg-[#f9edc8]"
      : "bg-[#fcedcf] hover:bg-[#f5e2bb]";
  }

  if (status === "À compléter") {
    return index % 2 === 0
      ? "bg-[#fdebea] hover:bg-[#f8ddda]"
      : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
  }

  return index % 2 === 0
    ? "bg-[#efebe6] hover:bg-[#e5dfd8]"
    : "bg-[#e9e3dd] hover:bg-[#ded7cf]";
}

function getAvatarColor(status: DossierStatus) {
  if (status === "Prêt à envoyer" || status === "Envoyé")
    return "bg-[#cfe9d4] text-[#24723d]";
  if (status === "En cours" || status === "Presque prêt")
    return "bg-[#f7dfa3] text-[#815b00]";
  if (status === "À compléter") return "bg-[#f4c9c5] text-[#a91218]";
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
  dossier,
  note,
  setNote,
  onClose,
  onChangeStatus,
  onChangeDocument,
}: {
  dossier: Dossier;
  note: string;
  setNote: (value: string) => void;
  onClose: () => void;
  onChangeStatus: (status: DossierStatus) => void;
  onChangeDocument: (index: number, status: DocumentStatus) => void;
}) {
  const cleanPhone = dossier.phone.replace(/\D/g, "");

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
            Projet : {dossier.project}
          </p>
          <p className="mt-1 text-xs text-[#686158]">
            Mis à jour : {dossier.updated}
          </p>
        </div>
      </div>

      <div className="space-y-3 border-b border-[#eadbc9] py-4 text-sm">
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
        <div className="flex items-center gap-3">
          <UserRound size={18} className="shrink-0" />
          <span>Conseiller : {dossier.adviser}</span>
        </div>
      </div>

      <div className="border-b border-[#eadbc9] py-4">
        <div className="mb-2 flex justify-between text-xs font-bold">
          <span>Progression globale</span>
          <span>{dossier.progress}%</span>
        </div>
        <Progress value={dossier.progress} />
      </div>

      {/* Checklist des documents */}
      <div className="border-b border-[#eadbc9] py-4">
        <h3 className="text-sm font-extrabold">
          Pièces du dossier ({dossier.documentsCount} / 7)
        </h3>
        <div className="mt-3 divide-y divide-[#eadbc9]">
          {dossier.documents.map((doc, index) => (
            <div key={doc.name} className="flex items-center gap-2 py-2.5">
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
              <select
                value={doc.status}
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
          ))}
        </div>
      </div>

      {/* Suivi chronologique */}
      <div className="border-b border-[#eadbc9] py-4">
        <h3 className="text-sm font-extrabold">Suivi du dossier</h3>
        <Timeline />
      </div>

      {/* Note interne */}
      <div className="py-4">
        <label className="text-xs font-bold text-[#686158]">
          Note interne
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ajouter une note de suivi..."
            className="mt-2 h-20 w-full resize-none rounded-xl border border-[#e4d1bb] bg-[#f2e6d7]/60 p-3 text-xs font-normal text-[#211f1c] outline-none focus:border-[#e9151d]"
          />
        </label>
      </div>

      <div className="space-y-3">
        <select
          value={dossier.status}
          onChange={(e) => onChangeStatus(e.target.value as DossierStatus)}
          aria-label="Changer le statut du dossier"
          className="h-12 w-full rounded-xl bg-[#e9151d] px-4 text-sm font-bold text-white outline-none hover:bg-[#bd1117]"
        >
          <option value="Nouveau">Statut : Nouveau</option>
          <option value="En cours">Statut : En cours</option>
          <option value="À compléter">Statut : À compléter</option>
          <option value="Presque prêt">Statut : Presque prêt</option>
          <option value="Prêt à envoyer">Statut : Prêt à envoyer</option>
          <option value="Envoyé">Statut : Envoyé</option>
        </select>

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

function Timeline() {
  const steps: Array<[string, string, boolean]> = [
    ["Demande reçue", "25 sept. 2026", true],
    ["Premier contact", "26 sept. 2026", true],
    ["Documents vérifiés", "En cours", true],
    ["Dossier finalisé", "À venir", false],
  ];

  return (
    <div className="mt-3 space-y-0">
      {steps.map(([label, date, active], index) => (
        <div
          key={label}
          className="relative flex min-h-10 items-start gap-3 text-xs"
        >
          <span
            className={`relative z-10 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
              active
                ? "border-[#e9151d] bg-[#e9151d] text-white"
                : "border-[#d7cec5] bg-[#fffaf4]"
            }`}
          >
            {active && index < 2 ? <Check size={12} /> : null}
          </span>
          {index < 3 && (
            <span
              className={`absolute left-[9px] top-5 h-6 w-0.5 ${
                active ? "bg-[#e9151d]" : "bg-[#d7cec5]"
              }`}
            />
          )}
          <span className="flex-1 font-bold">{label}</span>
          <span
            className={
              date === "En cours"
                ? "font-bold text-[#e9151d]"
                : "text-[#686158]"
            }
          >
            {date}
          </span>
        </div>
      ))}
    </div>
  );
}

function ProjectChart() {
  return (
    <article className="flex flex-col items-center gap-6 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)] sm:flex-row">
      <div>
        <h2 className="text-lg font-extrabold">Répartition par projet</h2>
        <p className="mt-1 text-xs text-[#686158]">
          Vue d’ensemble des dossiers actifs
        </p>
      </div>

      <div
        className="relative h-36 w-36 shrink-0 rounded-full"
        style={{
          background:
            "conic-gradient(#e9151d 0 48%, #f4b335 48% 82%, #30261f 82% 100%)",
        }}
      >
        <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-[#fffaf4]">
          <span className="text-xl font-extrabold">186</span>
          <span className="text-xs text-[#686158]">dossiers</span>
        </div>
      </div>

      <div className="grid flex-1 gap-3 text-xs">
        <Legend
          color="#e9151d"
          label="Ausbildung"
          value="48%"
          count="89 dossiers"
        />
        <Legend
          color="#f4b335"
          label="Études"
          value="34%"
          count="63 dossiers"
        />
        <Legend
          color="#30261f"
          label="Visa étudiant"
          value="18%"
          count="34 dossiers"
        />
      </div>
    </article>
  );
}

function Legend({
  color,
  label,
  value,
  count,
}: {
  color: string;
  label: string;
  value: string;
  count: string;
}) {
  return (
    <div className="grid grid-cols-[12px_1fr_auto] items-center gap-3">
      <span
        className="h-3 w-3 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="font-bold">{label}</span>
      <div className="text-right">
        <span className="font-bold">{value}</span>
        <p className="text-[10px] text-[#686158]">{count}</p>
      </div>
    </div>
  );
}

function NewDossierModal({
  onClose,
  onCreate,
  nextId,
}: {
  onClose: () => void;
  onCreate: (dossier: Dossier) => void;
  nextId: number;
}) {
  const [name, setName] = useState("");
  const [nationality, setNationality] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState<Project>("Ausbildung");

  function submit() {
    if (!name.trim() || !email.trim()) return;
    const initials = name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    onCreate({
      id: nextId,
      name,
      initials,
      nationality: nationality.trim() || "Non précisée",
      email,
      phone,
      project,
      progress: 0,
      documentsCount: 0,
      adviser: "Amel Ben Salah",
      updated: "Aujourd’hui",
      status: "Nouveau",
      documents: baseDocuments.map((doc) => ({ ...doc, status: "Manquant" })),
    });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">Nouveau dossier</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input label="Nom complet" value={name} onChange={setName} />
          <Input
            label="Nationalité"
            value={nationality}
            onChange={setNationality}
            placeholder="Ex. Tunisienne"
          />
          <Input label="E-mail" value={email} onChange={setEmail} />
          <Input label="Téléphone" value={phone} onChange={setPhone} />
          <label className="text-sm font-bold sm:col-span-2">
            Projet
            <select
              value={project}
              onChange={(e) => setProject(e.target.value as Project)}
              className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d]"
            >
              <option>Ausbildung</option>
              <option>Études</option>
              <option>Visa étudiant</option>
            </select>
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e4d1bb] px-5 py-3 text-sm font-bold"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            className="flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white hover:bg-[#bd1117]"
          >
            <FilePlus2 size={17} />
            Créer le dossier
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="text-sm font-bold">
      {label}
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d]"
      />
    </label>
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