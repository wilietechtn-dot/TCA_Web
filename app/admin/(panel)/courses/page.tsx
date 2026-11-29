"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coins,
  Download,
  Edit3,
  Eye,
  Filter,
  GraduationCap,
  Laptop,
  Loader2,
  MoreVertical,
  Plus,
  Search,
  Ticket,
  Trash2,
  Users,
  X,
} from "lucide-react";

type Family = "A" | "B1" | "B2";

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
  teacher: string;
  family: Family;
  formats: string[];
  status: "Actif" | "Complet" | "Bientôt";
  description: string;
};

const tabs: Array<{ label: string; value: "Tous" | Family }> = [
  { label: "Tous les cours", value: "Tous" },
  { label: "Niveau A (A1 – A2)", value: "A" },
  { label: "Niveau B1", value: "B1" },
  { label: "Niveau B2", value: "B2" },
];

const formatOptions = ["Présentiel", "En ligne", "Hybride"];

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"Tous" | Family>("Tous");
  const [formatFilter, setFormatFilter] = useState("Tous");
  const [teacherFilter, setTeacherFilter] = useState("Tous");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Course | null>(null);

  async function loadCourses() {
    setLoading(true);
    try {
      const res = await fetch("/api/courses", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data.courses)) {
        setCourses(data.courses);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesSearch =
        !query ||
        course.level.toLowerCase().includes(query) ||
        course.title.toLowerCase().includes(query) ||
        course.teacher.toLowerCase().includes(query);
      const matchesTab = activeTab === "Tous" || course.family === activeTab;
      const matchesFormat =
        formatFilter === "Tous" || (course.formats ?? []).includes(formatFilter);
      const matchesTeacher =
        teacherFilter === "Tous" || course.teacher === teacherFilter;
      return matchesSearch && matchesTab && matchesFormat && matchesTeacher;
    });
  }, [courses, search, activeTab, formatFilter, teacherFilter]);

  const selectedCourse =
    courses.find((item) => item.id === detailId) ?? null;
  const allVisibleSelected =
    filteredCourses.length > 0 &&
    filteredCourses.every((item) => selectedIds.includes(item.id));

  const totalStudents = useMemo(
    () => courses.reduce((sum, item) => sum + (item.students_count || 0), 0),
    [courses]
  );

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
    setDraft({
      id: "",
      level: "A1.1",
      title: "",
      price: 299,
      hours: 36,
      students_count: 0,
      capacity: 20,
      start_date: "20 oct. 2026",
      schedule: "Lun · Mer · Ven (09h00 – 12h00)",
      teacher: "Mme. Ben Salem",
      family: "A",
      formats: ["Présentiel", "En ligne", "Hybride"],
      status: "Actif",
      description:
        "Formation complète d’allemand adaptée aux objectifs académiques et professionnels.",
    });
    setEditing(false);
    setModalOpen(true);
  }

  function startEdit(course: Course) {
    setDraft({ ...course });
    setEditing(true);
    setModalOpen(true);
    setActionId(null);
  }

  async function saveCourse() {
    if (!draft || !draft.title.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch(`/api/courses/${draft.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: draft.level,
            title: draft.title,
            price: draft.price,
            hours: draft.hours,
            startDate: draft.start_date,
            teacher: draft.teacher,
            status: draft.status,
          }),
        });
        const data = await res.json();
        if (data.course) {
          setCourses((current) =>
            current.map((item) => (item.id === draft.id ? data.course : item))
          );
        }
      } else {
        const res = await fetch("/api/courses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: draft.level,
            title: draft.title,
            price: draft.price,
            hours: draft.hours,
            students: draft.students_count,
            capacity: draft.capacity,
            startDate: draft.start_date,
            schedule: draft.schedule,
            teacher: draft.teacher,
            formats: draft.formats,
            status: draft.status,
            description: draft.description,
          }),
        });
        const data = await res.json();
        if (data.course) {
          setCourses((current) => [...current, data.course]);
        }
      }
      setModalOpen(false);
      setEditing(false);
      setDraft(null);
    } finally {
      setSaving(false);
    }
  }

  async function deleteOne(id: string) {
    await fetch(`/api/courses/${id}`, { method: "DELETE" });
    setCourses((current) => current.filter((item) => item.id !== id));
    setSelectedIds((current) => current.filter((item) => item !== id));
    if (detailId === id) setDetailId(null);
    setActionId(null);
  }

  async function deleteSelected() {
    await Promise.all(
      selectedIds.map((id) => fetch(`/api/courses/${id}`, { method: "DELETE" }))
    );
    setCourses((current) =>
      current.filter((item) => !selectedIds.includes(item.id))
    );
    if (detailId !== null && selectedIds.includes(detailId)) setDetailId(null);
    setSelectedIds([]);
  }

  function handleExportCsv() {
    const headers = [
      "Niveau",
      "Formation",
      "Tarif (TND)",
      "Durée (h)",
      "Inscrits",
      "Date de début",
      "Formateur",
      "Statut",
    ];
    const rows = filteredCourses.map((c) =>
      [
        `"${c.level}"`,
        `"${c.title}"`,
        `"${c.price}"`,
        `"${c.hours}"`,
        `"${c.students_count}/${c.capacity}"`,
        `"${c.start_date}"`,
        `"${c.teacher}"`,
        `"${c.status}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "cours-tca.csv");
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
            onClick={startCreate}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#df171d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
          >
            <Plus size={19} />
            Ajouter un cours
          </button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Formations actives"
          value={String(courses.length)}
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
            <FilterSelect
              label="Formateur"
              value={teacherFilter}
              onChange={setTeacherFilter}
              options={["Tous", "Mme. Ben Salem", "M. Trabelsi"]}
            />
            <button
              type="button"
              onClick={() => {
                setActiveTab("Tous");
                setFormatFilter("Tous");
                setTeacherFilter("Tous");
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
                    <th className="w-[19%] px-2 py-2.5">Formation</th>
                    <th className="w-[11%] px-2 py-2.5">Tarif</th>
                    <th className="w-[9%] px-2 py-2.5">Durée</th>
                    <th className="w-[21%] px-2 py-2.5">Formats</th>
                    <th className="w-[11%] px-2 py-2.5">Inscrits</th>
                    <th className="w-[11%] px-2 py-2.5">Statut</th>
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
                          <p className="truncate text-xs text-[#686158]">
                            {course.teacher}
                          </p>
                        </td>
                        <td className="px-3 py-3 font-bold">
                          {course.price} TND
                        </td>
                        <td className="px-3 py-3">{course.hours} h</td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(course.formats ?? []).map((format) => (
                              <span
                                key={format}
                                className="whitespace-nowrap rounded-md bg-[#fbecd5] px-2 py-0.5 text-[11px] font-bold text-[#594536]"
                              >
                                {format}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="font-bold">
                            {course.students_count}
                          </span>
                          <span className="text-xs text-[#686158]">
                            /{course.capacity}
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
                              className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                index >= filteredCourses.length - 2
                                  ? "bottom-10"
                                  : "top-10"
                              }`}
                            >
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
                Affichage de 1 à {filteredCourses.length} sur {courses.length}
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

      <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)] xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f7d8da] text-[#e9151d]">
            <GraduationCap size={28} />
          </span>
          <div>
            <h2 className="text-xl font-extrabold">
              Cours individuels &amp; préparation aux examens
            </h2>
            <p className="mt-1 text-sm text-[#685b51]">
              Des séances personnalisées pour une progression rapide et un
              accompagnement sur mesure.
            </p>
          </div>
        </div>
        <Offer icon={Coins} title="50 DT / heure" note="Cours individuel" />
        <Offer
          icon={Ticket}
          title="Pack 5 heures"
          note="200 DT — soit 40 DT / heure"
        />
        <button
          type="button"
          className="rounded-xl bg-[#df171d] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]"
        >
          Gérer l’offre
        </button>
      </section>

      {selectedCourse && (
        <DetailsPanel
          course={selectedCourse}
          onClose={() => setDetailId(null)}
          onEdit={() => startEdit(selectedCourse)}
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
    course.family === "A"
      ? "bg-[#f4b335] text-[#3b2a11]"
      : course.family === "B1"
      ? "bg-[#e9151d] text-white"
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
  if (family === "A") {
    return index % 2 === 0
      ? "bg-[#fff6dc] hover:bg-[#f9edc8]"
      : "bg-[#fcedcf] hover:bg-[#f5e2bb]";
  }

  if (family === "B1") {
    return index % 2 === 0
      ? "bg-[#fdebea] hover:bg-[#f8ddda]"
      : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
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
  onClose,
  onEdit,
}: {
  course: Course;
  onClose: () => void;
  onEdit: () => void;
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
          label="Inscrits"
          value={`${course.students_count} / ${course.capacity} apprenants`}
        />
        <Detail
          icon={Laptop}
          label="Formats"
          value={(course.formats ?? []).join(" · ")}
        />
        <Detail
          icon={CalendarDays}
          label="Créneaux"
          value={course.schedule}
        />
        <Detail
          icon={GraduationCap}
          label="Formateur"
          value={course.teacher}
        />
      </div>

      <div className="py-5">
        <p className="flex items-center gap-2 text-sm font-bold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f9dddd] text-[#df171d]">
            <BookOpen size={15} />
          </span>
          Description du programme
        </p>
        <p className="mt-3 rounded-xl bg-[#f2e6d7] p-4 text-sm leading-6 text-[#514940]">
          {course.description}
        </p>
      </div>

      <div className="space-y-3">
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

function Offer({
  icon: Icon,
  title,
  note,
}: {
  icon: typeof Coins;
  title: string;
  note: string;
}) {
  return (
    <div className="flex min-w-[190px] items-center gap-3 border-[#eadbc9] xl:border-l xl:pl-6">
      <Icon size={27} className="text-[#e9151d]" />
      <div>
        <p className="font-extrabold">{title}</p>
        <p className="text-xs text-[#685b51]">{note}</p>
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
  if (!draft) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl">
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
          <Input
            label="Niveau"
            value={draft.level}
            onChange={(value) => onDraftChange({ ...draft, level: value })}
          />
          <Input
            label="Titre"
            value={draft.title}
            onChange={(value) => onDraftChange({ ...draft, title: value })}
          />
          <Input
            label="Tarif (TND)"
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
            onChange={(value) => onDraftChange({ ...draft, start_date: value })}
          />
          <Input
            label="Formateur"
            value={draft.teacher}
            onChange={(value) => onDraftChange({ ...draft, teacher: value })}
          />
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