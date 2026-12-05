"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coins,
  Download,
  Edit3,
  Eye,
  Filter,
  ImagePlus,
  Laptop,
  Loader2,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";

type Family = "A1" | "A2" | "B1" | "B2" | "C1";
type SingleFormat = "Présentiel" | "En ligne" | "Hybride";

type Course = {
  id: string;
  level: string;
  title: string;
  price: number;
  hours: number;
  students_count: number;
  capacity: number;
  start_date: string;
  schedule: string;
  family: Family;
  format: SingleFormat;
  image: string;
  status: "Actif" | "Complet" | "Bientôt";
  description: string;
};

type RegistrationSummary = {
  id: string;
  candidate_name: string;
  email: string;
  phone: string;
  course: string;
  course_id: string | null;
  level: string;
  format: string;
  status: string;
};

const tabs: Array<{ label: string; value: "Tous" | Family }> = [
  { label: "Tous les cours", value: "Tous" },
  { label: "Niveau A1", value: "A1" },
  { label: "Niveau A2", value: "A2" },
  { label: "Niveau B1", value: "B1" },
  { label: "Niveau B2", value: "B2" },
  { label: "Niveau C1", value: "C1" },
];

const formatOptions: SingleFormat[] = ["Présentiel", "En ligne", "Hybride"];
const levelOptions = [
  "A1.1",
  "A1.2",
  "A2.1",
  "A2.2",
  "B1.1",
  "B1.2",
  "B2.1",
  "B2.2",
  "C1.1",
  "C1.2",
];

function inferFamily(level: string): Family {
  const prefix = level.trim().slice(0, 2).toUpperCase();
  if (prefix === "A2" || prefix === "B1" || prefix === "B2" || prefix === "C1") {
    return prefix;
  }
  return "A1";
}

function normalizeSingleFormat(raw: unknown): SingleFormat {
  const value = String(raw ?? "").trim();
  if (value === "En ligne" || value === "Online") return "En ligne";
  if (value === "Hybride") return "Hybride";
  return "Présentiel";
}

function buildDefaultTitle(level: string, format: SingleFormat): string {
  return `Allemand ${level} — ${format}`;
}

function mapRowToCourse(row: Record<string, unknown>): Course {
  const level = String(row.level ?? "A1.1").trim();
  const rawFormat =
    row.format ??
    (Array.isArray(row.formats) && row.formats.length > 0
      ? row.formats[0]
      : row.course_type);
  const format = normalizeSingleFormat(rawFormat);
  const rawTitle = String(row.title ?? "").trim();

  const status: Course["status"] =
    row.status === "Actif" || row.status === "Complet" || row.status === "Bientôt"
      ? row.status
      : "Actif";

  return {
    id: String(row.id ?? ""),
    level,
    title: rawTitle || buildDefaultTitle(level, format),
    price: Number(row.price) || 0,
    hours: Number(row.hours) || 36,
    students_count: Number(row.students_count ?? row.students) || 0,
    capacity: Number(row.capacity) || 20,
    start_date: String(row.start_date ?? row.startDate ?? "Prochainement").trim(),
    schedule: String(row.schedule ?? "Lun · Mer · Ven (09h00 – 12h00)").trim(),
    family: inferFamily(level),
    format,
    image: String(row.image ?? "").trim(),
    status,
    description:
      String(row.description ?? "").trim() ||
      "Formation complète d’allemand adaptée aux objectifs académiques et professionnels.",
  };
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationSummary[]>([]);
  const [rosterReady, setRosterReady] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [rosterBusy, setRosterBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"Tous" | Family>("Tous");
  const [formatFilter, setFormatFilter] = useState("Tous");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Course | null>(null);

  const [assignCourseTarget, setAssignCourseTarget] = useState<Course | null>(
    null
  );
  const [selectedRegId, setSelectedRegId] = useState("");
  const [assigningStudent, setAssigningStudent] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [coursesRes, regRes] = await Promise.all([
        fetch("/api/courses", { cache: "no-store" }),
        fetch("/api/registrations?all=true", { cache: "no-store" }),
      ]);

      const data = await coursesRes.json();
      if (!coursesRes.ok) {
        throw new Error(data.error || "Impossible de charger les cours.");
      }
      if (Array.isArray(data.courses)) {
        setCourses(
          data.courses.map((row: Record<string, unknown>) => mapRowToCourse(row))
        );
      }

      const regData = await regRes.json().catch(() => null);
      if (!regRes.ok || !Array.isArray(regData?.registrations)) {
        setRosterError(regData?.error ?? "Impossible de charger la liste des apprenants.");
        return;
      }

      setRegistrations(
        regData.registrations.map((r: Record<string, unknown>) => ({
          id: String(r.id ?? ""),
          candidate_name: String(r.candidate_name ?? r.name ?? "Candidat"),
          email: String(r.email ?? ""),
          phone: String(r.phone ?? ""),
          course: String(r.course ?? ""),
          course_id: r.course_id ? String(r.course_id) : null,
          level: String(r.level ?? ""),
          format: String(r.format ?? "Présentiel"),
          status: String(r.status ?? "En attente"),
        }))
      );
      setRosterReady(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors du chargement."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const rosters = useMemo(() => {
    const coursesByTitle = new Map<string, string | null>();
    const byId = new Map<string, RegistrationSummary[]>(
      courses.map((course) => [course.id, []])
    );

    for (const course of courses) {
      const title = course.title.trim().toLowerCase();
      coursesByTitle.set(title, coursesByTitle.has(title) ? null : course.id);
    }

    for (const registration of registrations) {
      if (registration.status === "Annulée") continue;
      const title = registration.course.trim().toLowerCase();
      const courseId = registration.course_id ?? coursesByTitle.get(title);
      if (courseId) byId.get(courseId)?.push(registration);
    }

    return byId;
  }, [courses, registrations]);

  const coursesWithCounts = useMemo(() =>
    courses.map((course) => ({
      ...course,
      students_count: rosterReady ? rosters.get(course.id)?.length ?? 0 : course.students_count,
    })),
  [courses, rosters, rosterReady]);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return coursesWithCounts.filter((course) => {
      const matchesSearch =
        !query ||
        course.level.toLowerCase().includes(query) ||
        course.title.toLowerCase().includes(query) ||
        course.format.toLowerCase().includes(query);
      const matchesTab = activeTab === "Tous" || course.family === activeTab;
      const matchesFormat =
        formatFilter === "Tous" || course.format === formatFilter;
      return matchesSearch && matchesTab && matchesFormat;
    });
  }, [coursesWithCounts, search, activeTab, formatFilter]);

  const selectedCourse =
    coursesWithCounts.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredCourses.length > 0 &&
    filteredCourses.every((item) => selectedIds.includes(item.id));

  const totalStudents = useMemo(
    () =>
      coursesWithCounts.reduce(
        (sum, item) => sum + (item.students_count || 0),
        0
      ),
    [coursesWithCounts]
  );

  function openAssignModal(course: Course) {
    setErrorMsg("");
    setAssignCourseTarget(course);
    setSelectedRegId("");
    setActionId(null);
  }

  async function updateAssignment(
    registration: RegistrationSummary,
    target: Course | null,
    verifySource = false
  ) {
    const assignment = target
      ? {
          course_id: target.id,
          course: target.title,
          level: target.level,
          format: target.format,
          status: "Confirmée",
        }
      : { course_id: null, course: "" };

    const res = await fetch(`/api/registrations/${encodeURIComponent(registration.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...assignment,
        expectedAssignment: verifySource
          ? { courseId: registration.course_id, course: registration.course }
          : undefined,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error ?? "Impossible de modifier l’affectation.");
    }

    setRegistrations((current) =>
      current.map((item) => item.id === registration.id ? { ...item, ...assignment } : item)
    );
  }

  async function handleAssignStudent() {
    const registration = registrations.find((item) => item.id === selectedRegId);
    if (!assignCourseTarget || !registration || assigningStudent || rosterBusy) return;

    setAssigningStudent(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await updateAssignment(registration, assignCourseTarget);
      setAssignCourseTarget(null);
      setSelectedRegId("");
      setSuccessMsg("L’apprenant a bien été affecté au cours.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur lors de l’affectation.");
    } finally {
      setAssigningStudent(false);
    }
  }

  async function changeRosterAssignment(registration: RegistrationSummary, target: Course | null) {
    if (rosterBusy || assigningStudent) return;
    if (!target && !window.confirm(`Retirer ${registration.candidate_name} de ce cours ?`)) return;

    setRosterBusy(true);
    setRosterError("");
    setSuccessMsg("");
    try {
      await updateAssignment(registration, target, true);
      setSuccessMsg(target
        ? `L’apprenant a été transféré vers « ${target.title} ».`
        : "L’apprenant a été retiré du cours. Son inscription est conservée.");
    } catch (err) {
      setRosterError(err instanceof Error ? err.message : "Impossible de modifier la liste.");
    } finally {
      setRosterBusy(false);
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredCourses.map((item) => item.id));
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.has(id))
      );
    } else {
      setSelectedIds((current) =>
        Array.from(
          new Set([...current, ...filteredCourses.map((item) => item.id)])
        )
      );
    }
  }

  function startCreate() {
    setErrorMsg("");
    setDraft({
      id: "",
      level: "A1.1",
      title: buildDefaultTitle("A1.1", "Présentiel"),
      price: 299,
      hours: 36,
      students_count: 0,
      capacity: 20,
      start_date: "20 oct. 2026",
      schedule: "Lun · Mer · Ven (09h00 – 12h00)",
      family: "A1",
      format: "Présentiel",
      image: "",
      status: "Actif",
      description:
        "Formation complète d’allemand adaptée aux objectifs académiques et professionnels.",
    });
    setEditing(false);
    setModalOpen(true);
  }

  function startEdit(course: Course) {
    setErrorMsg("");
    setDraft({
      ...course,
      title: course.title || buildDefaultTitle(course.level, course.format),
    });
    setEditing(true);
    setModalOpen(true);
    setActionId(null);
  }

  async function saveCourse() {
    if (!draft) return;
    const resolvedTitle =
      draft.title.trim() || buildDefaultTitle(draft.level, draft.format);
    const resolvedFamily = inferFamily(draft.level);
    // La colonne family utilise le regroupement historique A, B1 ou B2.
    const storedFamily = resolvedFamily === "B1" || resolvedFamily === "B2"
      ? resolvedFamily
      : "A";

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      if (editing) {
        const res = await fetch(`/api/courses/${draft.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: draft.level,
            title: resolvedTitle,
            price: Number(draft.price) || 0,
            hours: Number(draft.hours) || 36,
            start_date: draft.start_date,
            startDate: draft.start_date,
            teacher: "",
            family: storedFamily,
            format: draft.format,
            formats: [draft.format],
            image: draft.image,
            status: draft.status,
            description: draft.description,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Échec de la mise à jour.");
        }

        const updated: Course = data.course
          ? mapRowToCourse({
              ...draft,
              ...data.course,
              title: data.course.title ?? resolvedTitle,
              format: data.course.format ?? draft.format,
              start_date:
                data.course.start_date ??
                data.course.startDate ??
                draft.start_date,
            })
          : {
              ...draft,
              title: resolvedTitle,
              family: resolvedFamily,
            };

        setCourses((current) =>
          current.map((item) => (item.id === draft.id ? updated : item))
        );
      } else {
        const res = await fetch("/api/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: draft.level,
            title: resolvedTitle,
            price: Number(draft.price) || 0,
            hours: Number(draft.hours) || 36,
            students: draft.students_count,
            capacity: draft.capacity,
            start_date: draft.start_date,
            startDate: draft.start_date,
            schedule: draft.schedule,
            teacher: "",
            family: storedFamily,
            format: draft.format,
            formats: [draft.format],
            image: draft.image,
            status: draft.status,
            description: draft.description,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Échec de la création du cours.");
        }
        if (data.course) {
          setCourses((current) => [
            ...current,
            mapRowToCourse({
              ...data.course,
              title: data.course.title ?? resolvedTitle,
            }),
          ]);
        }
      }
      setModalOpen(false);
      setEditing(false);
      setDraft(null);
      setSuccessMsg(editing ? "Le cours a bien été modifié." : "Le cours a bien été créé.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de l'enregistrement."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteOne(id: string) {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Échec de la suppression.");
      }
      setCourses((current) => current.filter((item) => item.id !== id));
      setSelectedIds((current) => current.filter((item) => item !== id));
      setDetailId((current) => (current === id ? null : current));
      setSuccessMsg("Le cours a bien été supprimé.");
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
    setSuccessMsg("");
    const results = await Promise.allSettled(
      selectedIds.map(async (id) => {
        const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || "Échec de la suppression.");
        }
        return id;
      })
    );

    const deletedIds = new Set(
      results.flatMap((result) => result.status === "fulfilled" ? [result.value] : [])
    );
    if (deletedIds.size > 0) {
      setCourses((current) => current.filter((course) => !deletedIds.has(course.id)));
      setSelectedIds((current) => current.filter((id) => !deletedIds.has(id)));
      setDetailId((current) => current && deletedIds.has(current) ? null : current);
    }

    const failedCount = results.length - deletedIds.size;
    if (failedCount > 0) {
      const failure = results.find((result) => result.status === "rejected");
      const reason = failure?.reason;
      const summary = `${deletedIds.size} sur ${results.length} cours supprimés.`;
      setErrorMsg(reason instanceof Error ? `${summary} ${reason.message}` : summary);
      return;
    }

    setSuccessMsg(deletedIds.size === 1
      ? "Le cours a bien été supprimé."
      : `${deletedIds.size} cours ont bien été supprimés.`);
  }

  function handleExportCsv() {
    const headers = [
      "Niveau",
      "Titre",
      "Tarif (TND)",
      "Durée (h)",
      "Format",
      "Inscrits",
      "Date de début",
      "Statut",
    ];
    const rows = coursesWithCounts.map((c) =>
      [
        `"${c.level}"`,
        `"${c.title}"`,
        `"${c.price}"`,
        `"${c.hours}"`,
        `"${c.format}"`,
        `"${c.students_count}/${c.capacity}"`,
        `"${c.start_date}"`,
        `"${c.status}"`,
      ].join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "tous-cours-tca.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessMsg("Le téléchargement du fichier CSV a été lancé.");
  }

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Gestion des cours
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Créez, organisez et suivez les formations de votre centre.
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
              placeholder="Rechercher un cours..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            onClick={startCreate}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#df171d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
          >
            <Plus size={19} />
            Ajouter un cours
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

      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Formations actives"
          value={String(coursesWithCounts.length)}
          note="Sur l’ensemble des niveaux"
          tone="red"
        />
        <StatCard
          icon={Users}
          label="Apprenants inscrits"
          value={String(totalStudents)}
          note="Sur tous les cours"
          tone="gold"
        />
        <StatCard
          icon={Laptop}
          label="Sessions en cours"
          value="6"
          note="Actuellement planifiées"
          tone="green"
        />
        <StatCard
          icon={BarChart3}
          label="Formats proposés"
          value="3"
          note="Présentiel, en ligne et hybride"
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
              label="Format"
              value={formatFilter}
              onChange={setFormatFilter}
              options={["Tous", ...formatOptions]}
            />
            <button
              type="button"
              onClick={() => {
                setActiveTab("Tous");
                setFormatFilter("Tous");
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
            Liste des formations ({filteredCourses.length})
          </h2>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#686158]">
              <Loader2 className="animate-spin text-[#df171d]" size={20} />
              Chargement des formations...
            </div>
          ) : (
            <div className="overflow-x-auto px-2 pb-2">
              <table className="w-full min-w-[1080px] table-fixed text-left text-sm xl:min-w-0">
                <thead className="bg-[#f2e6d7] text-[#51473f]">
                  <tr>
                    <th className="w-9 rounded-l-xl px-2 py-2.5">
                      <CheckBox
                        checked={allVisibleSelected}
                        onChange={toggleAll}
                      />
                    </th>
                    <th className="w-[10%] px-2 py-2.5">Niveau</th>
                    <th className="w-[22%] px-2 py-2.5">Titre</th>
                    <th className="w-[11%] px-2 py-2.5">Tarif</th>
                    <th className="w-[9%] px-2 py-2.5">Durée</th>
                    <th className="w-[13%] px-2 py-2.5">Format</th>
                    <th className="w-[13%] px-2 py-2.5">Inscrits</th>
                    <th className="w-[10%] px-2 py-2.5">Statut</th>
                    <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCourses.map((course, index) => {
                    const selected = selectedIds.includes(course.id);
                    return (
                      <tr
                        key={course.id}
                        onClick={() => setDetailId(course.id)}
                        className={`cursor-pointer border-b border-[#dfcebb] transition ${
                          selected
                            ? "bg-[#efcbc6]"
                            : getRowColor(course.family, index)
                        }`}
                      >
                        <td
                          className="px-3 py-3"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <CheckBox
                            checked={selected}
                            onChange={() => toggleOne(course.id)}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <LevelBadge course={course} />
                        </td>
                        <td className="px-3 py-3">
                          <p className="truncate font-bold">{course.title}</p>
                        </td>
                        <td className="px-3 py-3 font-bold">
                          {course.price} TND
                        </td>
                        <td className="px-3 py-3">{course.hours} h</td>
                        <td className="px-3 py-3">
                          <span className="inline-flex whitespace-nowrap rounded-md bg-[#fbecd5] px-2.5 py-1 text-xs font-bold text-[#594536]">
                            {course.format}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="font-extrabold">
                            {course.students_count}
                          </span>
                          <span className="text-xs text-[#686158]">
                            {" "}
                            / {course.capacity} inscrits
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <CourseStatusBadge status={course.status} />
                        </td>
                        <td
                          className="relative px-3 py-3 text-center"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActionId((current) =>
                                current === course.id ? null : course.id
                              )
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5]"
                            aria-label={`Actions pour ${course.level}`}
                          >
                            <MoreVertical size={19} />
                          </button>

                          {actionId === course.id && (
                            <div
                              className={`absolute right-8 z-30 w-52 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                index >= filteredCourses.length - 2
                                  ? "bottom-10"
                                  : "top-10"
                              }`}
                            >
                              <ActionButton
                                icon={UserPlus}
                                label="Affecter un apprenant"
                                onClick={() => openAssignModal(course)}
                              />
                              <ActionButton
                                icon={Eye}
                                label="Voir les détails"
                                onClick={() => {
                                  setDetailId(course.id);
                                  setActionId(null);
                                }}
                              />
                              <ActionButton
                                icon={Edit3}
                                label="Modifier le cours"
                                onClick={() => startEdit(course)}
                              />
                              <ActionButton
                                icon={Trash2}
                                label="Supprimer"
                                danger
                                onClick={() => deleteOne(course.id)}
                              />
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredCourses.length === 0 && (
                <div className="py-14 text-center text-sm text-[#686158]">
                  Aucun cours trouvé.
                </div>
              )}
            </div>
          )}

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
                Affichage de 1 à {filteredCourses.length} sur{" "}
                {coursesWithCounts.length}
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
      </section>

      {selectedCourse && (
        <DetailsPanel
          course={selectedCourse}
          learners={rosters.get(selectedCourse.id) ?? []}
          destinationCourses={courses.filter((course) => course.id !== selectedCourse.id)}
          rosterBusy={rosterBusy || assigningStudent}
          rosterReady={rosterReady}
          rosterError={rosterError}
          onChangeAssignment={changeRosterAssignment}
          onClose={() => setDetailId(null)}
          onEdit={() => startEdit(selectedCourse)}
          onAssign={() => openAssignModal(selectedCourse)}
        />
      )}

      {assignCourseTarget && (
        <AssignStudentModal
          course={assignCourseTarget}
          registrations={registrations}
          selectedRegId={selectedRegId}
          assigning={assigningStudent}
          onSelectReg={setSelectedRegId}
          onClose={() => {
            setAssignCourseTarget(null);
            setSelectedRegId("");
          }}
          onConfirm={handleAssignStudent}
        />
      )}

      {modalOpen && (
        <CourseModal
          draft={draft}
          isEditing={editing}
          saving={saving}
          onDraftChange={setDraft}
          onClose={() => {
            setModalOpen(false);
            setEditing(false);
            setDraft(null);
          }}
          onSave={saveCourse}
        />
      )}
    </div>
  );
}

function AssignStudentModal({
  course,
  registrations,
  selectedRegId,
  assigning,
  onSelectReg,
  onClose,
  onConfirm,
}: {
  course: Course;
  registrations: RegistrationSummary[];
  selectedRegId: string;
  assigning: boolean;
  onSelectReg: (id: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Affecter un apprenant</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#686158]">
          Cours cible :{" "}
          <span className="font-bold text-[#211f1c]">
            {course.title} ({course.level} · {course.format})
          </span>
        </p>

        <div className="mt-4">
          <label className="block text-sm font-bold">
            Choisir un candidat inscrit
            <select
              value={selectedRegId}
              onChange={(e) => onSelectReg(e.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 text-sm font-semibold outline-none focus:border-[#e9151d]"
            >
              <option value="">-- Sélectionner une inscription --</option>
              {registrations.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.candidate_name} ({reg.level || "N/A"}) — {reg.status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e4d1bb] px-4 py-2.5 text-sm font-bold"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={!selectedRegId || assigning}
            onClick={onConfirm}
            className="flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#bd1117] disabled:opacity-50"
          >
            {assigning ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Affectation...
              </>
            ) : (
              <>
                <Check size={16} />
                Affecter au cours
              </>
            )}
          </button>
        </div>
      </div>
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
  icon: typeof BookOpen;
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

function LevelBadge({ course }: { course: Course }) {
  const style =
    (course.family === "A1" || course.family === "A2")
      ? "bg-[#f4b335] text-[#3b2a11]"
      : course.family === "B1"
      ? "bg-[#e9151d] text-white"
      : course.family === "C1"
      ? "bg-violet-800 text-white"
      : "bg-[#30261f] text-white";
  return (
    <span
      className={`inline-flex min-w-12 justify-center rounded-lg px-2.5 py-1 text-xs font-extrabold ${style}`}
    >
      {course.level}
    </span>
  );
}

function CourseStatusBadge({ status }: { status: Course["status"] }) {
  const styles: Record<Course["status"], string> = {
    Actif: "bg-[#e4f4e8] text-[#24723d]",
    Bientôt: "bg-[#fff1c9] text-[#946b00]",
    Complet: "bg-[#fde1df] text-[#bd1117]",
  };
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function getRowColor(family: Family, index: number) {
  if (family === "A1" || family === "A2") {
    return index % 2 === 0
      ? "bg-[#fff6dc] hover:bg-[#f9edc8]"
      : "bg-[#fcedcf] hover:bg-[#f5e2bb]";
  }

  if (family === "B1") {
    return index % 2 === 0
      ? "bg-[#fdebea] hover:bg-[#f8ddda]"
      : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
  }

  if (family === "C1") {
    return index % 2 === 0
      ? "bg-violet-50 hover:bg-violet-100"
      : "bg-violet-100/50 hover:bg-violet-100";
  }

  return index % 2 === 0
    ? "bg-[#edf7ee] hover:bg-[#dff0e2]"
    : "bg-[#e6f2e8] hover:bg-[#d9ebdc]";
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
  course,
  learners,
  destinationCourses,
  rosterBusy,
  rosterReady,
  rosterError,
  onChangeAssignment,
  onClose,
  onEdit,
  onAssign,
}: {
  course: Course;
  learners: RegistrationSummary[];
  destinationCourses: Course[];
  rosterBusy: boolean;
  rosterReady: boolean;
  rosterError: string;
  onChangeAssignment: (registration: RegistrationSummary, target: Course | null) => void;
  onClose: () => void;
  onEdit: () => void;
  onAssign: () => void;
}) {
  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Détails du cours</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </div>

      {course.image && (
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e4d1bb]">
          <img
            src={course.image}
            alt={course.title}
            className="h-36 w-full object-cover"
          />
        </div>
      )}

      <div className="mt-5 flex items-start gap-3 border-b border-[#eadbc9] pb-5">
        <LevelBadge course={course} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold">{course.title}</p>
            <CourseStatusBadge status={course.status} />
          </div>
          <p className="mt-1 text-xs text-[#686158]">
            Début le {course.start_date}
          </p>
        </div>
      </div>

      <div className="space-y-4 border-b border-[#eadbc9] py-5">
        <Detail icon={Coins} label="Tarif" value={`${course.price} TND`} />
        <Detail icon={Clock3} label="Durée" value={`${course.hours} heures`} />
        <Detail
          icon={Users}
          label="Nombre d’inscrits"
          value={`${course.students_count} / ${course.capacity} apprenants`}
        />
        <Detail icon={Laptop} label="Format" value={course.format} />
        <Detail
          icon={CalendarDays}
          label="Créneaux"
          value={course.schedule}
        />
      </div>

      <section className="space-y-3 border-b border-[#eadbc9] py-5">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <Users size={17} className="text-[#df171d]" />
          Apprenants du cours
        </h3>
        {rosterError && <p role="alert" className="text-xs text-[#bd1117]">{rosterError}</p>}
        {rosterReady && learners.length === 0 && (
          <p className="text-xs text-[#686158]">Aucun apprenant dans ce cours.</p>
        )}
        {learners.length > 0 && (
          <ul className="space-y-2">
            {learners.map((learner) => (
              <CourseLearner
                key={learner.id}
                learner={learner}
                courses={destinationCourses}
                busy={rosterBusy}
                onChangeAssignment={(target) => onChangeAssignment(learner, target)}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="space-y-3 pt-5">
        <button
          type="button"
          onClick={onAssign}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#211f1c] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#3a3631]"
        >
          <UserPlus size={18} />
          Affecter un apprenant
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#bd1117]"
        >
          <Edit3 size={18} />
          Modifier la formation
        </button>
      </div>
    </aside>
  );
}

function CourseLearner({
  learner,
  courses,
  busy,
  onChangeAssignment,
}: {
  learner: RegistrationSummary;
  courses: Course[];
  busy: boolean;
  onChangeAssignment: (target: Course | null) => void;
}) {
  const [destinationId, setDestinationId] = useState("");
  const target = courses.find((course) => course.id === destinationId);

  return (
    <li className="space-y-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-3">
      <p className="break-words text-sm font-bold">{learner.candidate_name}</p>
      {learner.email && <p className="break-all text-xs text-[#686158]">{learner.email}</p>}
      <label className="block text-xs font-semibold">
        Cours de destination
        <select
          value={destinationId}
          onChange={(event) => setDestinationId(event.target.value)}
          disabled={busy || courses.length === 0}
          className="mt-1 w-full rounded-lg border border-[#e4d1bb] bg-white px-2 py-2"
        >
          <option value="">Sélectionner un autre cours</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title} · {course.level} · {course.format}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2 text-xs font-bold">
        <button
          type="button"
          disabled={!target || busy}
          onClick={() => { if (target) onChangeAssignment(target); }}
          className="rounded-lg bg-[#30261f] px-3 py-2 text-white disabled:opacity-50"
        >
          Transférer
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onChangeAssignment(null)}
          className="rounded-lg border border-[#df171d] px-3 py-2 text-[#bd1117] disabled:opacity-50"
        >
          Retirer du cours
        </button>
      </div>
    </li>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Coins;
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

function CourseModal({
  draft,
  isEditing,
  saving,
  onDraftChange,
  onClose,
  onSave,
}: {
  draft: Course | null;
  isEditing: boolean;
  saving: boolean;
  onDraftChange: (course: Course | null) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const [imageError, setImageError] = useState("");

  if (!draft) return null;

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    if (!draft) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Veuillez sélectionner une image valide.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError("L'image ne doit pas dépasser 2 Mo.");
      return;
    }

    setImageError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onDraftChange({ ...draft, image: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">
            {isEditing ? "Modifier le cours" : "Ajouter un cours"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Titre du cours"
              value={draft.title}
              onChange={(value) => onDraftChange({ ...draft, title: value })}
            />
          </div>

          <label className="text-sm font-bold">
            Niveau
            <select
              value={draft.level}
              onChange={(event) => {
                const nextLevel = event.target.value;
                onDraftChange({
                  ...draft,
                  level: nextLevel,
                  family: inferFamily(nextLevel),
                });
              }}
              className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-semibold outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            >
              {!levelOptions.includes(draft.level) && (
                <option value={draft.level}>{draft.level}</option>
              )}
              {levelOptions.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <Input
            label="Prix (TND)"
            type="number"
            value={String(draft.price)}
            onChange={(value) =>
              onDraftChange({ ...draft, price: Number(value) })
            }
          />

          <Input
            label="Durée (heures)"
            type="number"
            value={String(draft.hours)}
            onChange={(value) =>
              onDraftChange({ ...draft, hours: Number(value) })
            }
          />

          <Input
            label="Date de début"
            value={draft.start_date}
            onChange={(value) =>
              onDraftChange({ ...draft, start_date: value })
            }
          />

          <div className="sm:col-span-2">
            <span className="block text-sm font-bold">Format</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {formatOptions.map((fmt) => {
                const selected = draft.format === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onDraftChange({ ...draft, format: fmt })}
                    className={`h-11 rounded-xl border text-xs font-bold transition ${
                      selected
                        ? "border-[#e9151d] bg-[#e9151d] text-white"
                        : "border-[#e4d1bb] bg-white text-[#51473f] hover:border-[#e9151d]"
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2 rounded-xl border border-[#e4d1bb] bg-[#f8eee1] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold">
                <ImagePlus size={17} className="text-[#e9151d]" />
                Image
              </span>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#e4d1bb] bg-[#fffaf4] px-3 py-1.5 text-xs font-bold hover:border-[#e9151d]">
                <Upload size={14} />
                Choisir une image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            <input
              type="text"
              value={draft.image.startsWith("data:") ? "" : draft.image}
              onChange={(event) => {
                setImageError("");
                onDraftChange({ ...draft, image: event.target.value });
              }}
              placeholder="Ou saisissez une URL d'image (ex. /images/cours-a1.jpg)"
              className="mt-2.5 h-10 w-full rounded-lg border border-[#e4d1bb] bg-white px-3 text-xs font-normal outline-none focus:border-[#e9151d]"
            />

            {imageError && (
              <p className="mt-1.5 text-xs font-medium text-[#df171d]">
                {imageError}
              </p>
            )}

            {draft.image && (
              <div className="relative mt-2.5 overflow-hidden rounded-lg border border-[#e4d1bb] bg-white">
                <img
                  src={draft.image}
                  alt="Aperçu du cours"
                  className="h-32 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onDraftChange({ ...draft, image: "" })}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white hover:bg-[#e9151d]"
                  aria-label="Supprimer l'image"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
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
            disabled={saving}
            onClick={onSave}
            className="flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white hover:bg-[#bd1117] disabled:opacity-60"
          >
            <Check size={18} />
            {saving ? "Enregistrement..." : "Enregistrer"}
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
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="text-sm font-bold">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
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