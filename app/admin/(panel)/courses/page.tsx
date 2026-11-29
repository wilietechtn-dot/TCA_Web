"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Coins,
  Edit3,
  GraduationCap,
  Laptop,
  MoreHorizontal,
  Plus,
  Search,
  Ticket,
  Users,
  X,
} from "lucide-react";

type Course = {
  id: number;
  level: string;
  title: string;
  price: number;
  hours: number;
  students: number;
  startDate: string;
  teacher: string;
  family: "A" | "B1" | "B2";
};

const initialCourses: Course[] = [
  { id: 1, level: "A1.1", title: "Allemand débutant", price: 299, hours: 36, students: 18, startDate: "05 oct. 2026", teacher: "Mme. Ben Salem", family: "A" },
  { id: 2, level: "A1.2", title: "Allemand débutant +", price: 299, hours: 36, students: 16, startDate: "07 oct. 2026", teacher: "M. Trabelsi", family: "A" },
  { id: 3, level: "A2.1", title: "Allemand élémentaire", price: 420, hours: 40, students: 14, startDate: "09 oct. 2026", teacher: "Mme. Ben Salem", family: "A" },
  { id: 4, level: "A2.2", title: "Allemand élémentaire +", price: 420, hours: 40, students: 12, startDate: "10 oct. 2026", teacher: "M. Trabelsi", family: "A" },
  { id: 5, level: "B1.1", title: "Allemand intermédiaire", price: 445, hours: 55, students: 17, startDate: "11 oct. 2026", teacher: "Mme. Ben Salem", family: "B1" },
  { id: 6, level: "B1.2", title: "Allemand intermédiaire +", price: 445, hours: 55, students: 15, startDate: "11 oct. 2026", teacher: "M. Trabelsi", family: "B1" },
  { id: 7, level: "B2.1", title: "Allemand avancé", price: 490, hours: 60, students: 19, startDate: "12 oct. 2026", teacher: "Mme. Ben Salem", family: "B2" },
  { id: 8, level: "B2.2", title: "Allemand avancé +", price: 490, hours: 60, students: 15, startDate: "14 oct. 2026", teacher: "M. Trabelsi", family: "B2" },
];

const formatOptions = ["Présentiel", "En ligne", "Hybride"];

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState(initialCourses);
  const [selectedId, setSelectedId] = useState(7);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("Tous");
  const [formatFilter, setFormatFilter] = useState("Tous");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Course | null>(null);

  const selected = courses.find((course) => course.id === selectedId) ?? courses[0];

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesSearch = !query || course.level.toLowerCase().includes(query) || course.title.toLowerCase().includes(query);
      const matchesLevel = levelFilter === "Tous" || course.family === levelFilter;
      return matchesSearch && matchesLevel;
    });
  }, [courses, search, levelFilter]);

  function startEdit(course: Course) {
    setDraft({ ...course });
    setEditing(true);
  }

  function saveEdit() {
    if (!draft) return;
    setCourses((current) => current.map((course) => course.id === draft.id ? draft : course));
    setEditing(false);
    setDraft(null);
  }

  function addCourse() {
    if (!draft || !draft.title.trim()) return;
    const newCourse = { ...draft, id: Math.max(0, ...courses.map((course) => course.id)) + 1 };
    setCourses((current) => [...current, newCourse]);
    setSelectedId(newCourse.id);
    setModalOpen(false);
    setDraft(null);
  }

  return (
    <main className="min-h-screen bg-[#f4eee5] p-3 text-[#211f1c] sm:p-4 xl:p-5">
      <header className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.035em]">Gestion des cours</h1>
          <p className="mt-1 text-sm text-[#685b51] sm:text-base">Créez, organisez et suivez les formations de votre centre.</p>
        </div>

        <div className="flex w-full flex-col items-stretch gap-2 xl:w-auto xl:items-end">
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <label className="relative min-w-[230px] flex-1 sm:w-72 sm:flex-none">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786b61]" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un cours..." className="h-11 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none transition focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" />
            </label>
            <button className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4]" aria-label="Notifications"><Bell size={20} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e9151d]" /></button>
            <button className="hidden h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e9151d] text-xs font-bold text-white">TCA</span><span className="text-sm font-bold">Admin TCA</span><ChevronDown size={15} /></button>
          </div>
          <button onClick={() => setModalOpen(true)} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(233,21,29,.2)] transition hover:bg-[#bd1117] sm:ml-auto sm:w-fit"><Plus size={18} />Ajouter un cours</button>
        </div>
      </header>

      <section className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard icon={BookOpen} label="Formations actives" value="8" note="Sur l’ensemble des niveaux" tone="red" />
        <StatCard icon={Users} label="Apprenants inscrits" value="126" note="Sur tous les cours" tone="gold" />
        <StatCard icon={Laptop} label="Sessions en cours" value="6" note="Actuellement planifiées" tone="gold" />
        <StatCard icon={BarChart3} label="Formats proposés" value="3" note="Présentiel, en ligne et hybride" tone="gold" />
      </section>

      <section className="mt-3 grid gap-3 2xl:grid-cols-[minmax(0,1fr)_340px]">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#eadbc9] p-3">
            <div className="mr-auto rounded-xl bg-[#e9151d] px-4 py-2.5 text-sm font-bold text-white">Tous les cours ({filteredCourses.length})</div>
            <Select value={levelFilter} onChange={setLevelFilter} options={["Tous", "A", "B1", "B2"]} label="Niveau" />
            <Select value={formatFilter} onChange={setFormatFilter} options={["Tous", ...formatOptions]} label="Format" />
          </div>

          <div className="overflow-x-auto p-2">
            <table className="w-full min-w-[720px] table-fixed text-left text-xs 2xl:min-w-0">
              <thead className="bg-[#f2e6d7] text-[#5f544a]"><tr><th className="w-[12%] rounded-l-xl px-2 py-2.5">Niveau</th><th className="w-[13%] px-2 py-2.5">Tarif</th><th className="w-[10%] px-2 py-2.5">Durée</th><th className="w-[38%] px-2 py-2.5">Formats</th><th className="w-[16%] px-2 py-2.5">Inscrits</th><th className="w-[11%] rounded-r-xl px-2 py-2.5 text-center">Actions</th></tr></thead>
              <tbody>
                {filteredCourses.map((course, index) => (
                  <tr key={course.id} onClick={() => setSelectedId(course.id)} className={`cursor-pointer border-b border-[#eadbc9] transition ${selectedId === course.id ? "bg-[#f7d8da]" : index % 2 === 0 ? "bg-[#fffaf4] hover:bg-[#fbf3e9]" : "bg-[#faf2e8] hover:bg-[#f5e9dc]"}`}>
                    <td className="px-2 py-2"><LevelBadge course={course} /></td>
                    <td className="px-2 py-2 font-semibold">{course.price} TND</td>
                    <td className="px-2 py-2">{course.hours} h</td>
                    <td className="px-2 py-2"><div className="flex gap-1">{formatOptions.map((format) => <span key={format} className="whitespace-nowrap rounded-md bg-[#fbecd5] px-1.5 py-1 text-[10px] text-[#594536]">{format}</span>)}</div></td>
                    <td className="px-2 py-2"><div className="flex items-center gap-1.5"><strong>{course.students}</strong><AvatarStack extra={Math.max(course.students - 3, 0)} /></div></td>
                    <td className="px-2 py-2"><div className="flex justify-center gap-1"><button onClick={(event) => { event.stopPropagation(); startEdit(course); }} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]" aria-label={`Modifier ${course.level}`}><Edit3 size={14} /></button><button onClick={(event) => event.stopPropagation()} className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]" aria-label="Plus d’actions"><MoreHorizontal size={16} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <aside className="space-y-4">
          <CourseDetails course={selected} onEdit={() => startEdit(selected)} />
          <LevelChart courses={courses} />
        </aside>
      </section>

      <section className="mt-3 flex flex-col gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.05)] xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f7d8da] text-[#e9151d]"><GraduationCap size={28} /></span><div><h2 className="text-xl font-extrabold">Cours individuels & préparation aux examens</h2><p className="mt-1 text-sm text-[#685b51]">Des séances personnalisées pour une progression rapide et un accompagnement sur mesure.</p></div></div>
        <Offer icon={Coins} title="50 DT / heure" note="Cours individuel" />
        <Offer icon={Ticket} title="Pack 5 heures" note="200 DT — soit 40 DT / heure" />
        <button className="rounded-xl bg-[#e9151d] px-7 py-3 text-sm font-bold text-white hover:bg-[#bd1117]">Gérer l’offre</button>
      </section>

      {(modalOpen || editing) && <CourseModal draft={draft} isEditing={editing} onDraftChange={setDraft} onClose={() => { setModalOpen(false); setEditing(false); setDraft(null); }} onSave={editing ? saveEdit : addCourse} />}
    </main>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }: { icon: typeof BookOpen; label: string; value: string; note: string; tone: "red" | "gold" }) {
  return <article className="flex min-h-24 items-center gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_28px_rgba(73,54,41,.07)]"><span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone === "red" ? "bg-[#e9151d] text-white" : "bg-[#fbecd5] text-[#a66a08]"}`}><Icon size={23} /></span><div><p className="text-xs font-bold">{label}</p><p className="mt-1 text-2xl font-extrabold leading-none">{value}</p><p className="mt-1.5 text-[11px] text-[#685b51]">{note}</p></div></article>;
}

function LevelBadge({ course }: { course: Course }) {
  const style = course.family === "A" ? "bg-[#f4b335] text-[#3b2a11]" : course.family === "B1" ? "bg-[#e9151d] text-white" : "bg-[#30261f] text-white";
  return <span className={`inline-flex min-w-12 justify-center rounded-lg px-2 py-1.5 text-xs font-extrabold ${style}`}>{course.level}</span>;
}

function AvatarStack({ extra }: { extra: number }) {
  return <div className="flex items-center"><span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#fffaf4] bg-[#e8c5a7] text-[8px] font-bold">MB</span><span className="-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#fffaf4] bg-[#bfdbce] text-[8px] font-bold">AT</span><span className="-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#fffaf4] bg-[#d8b8a5] text-[8px] font-bold">SK</span><span className="-ml-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#efe5da] px-1 text-[9px] font-bold text-[#685b51]">+{extra}</span></div>;
}

function Select({ value, onChange, options, label }: { value: string; onChange: (value: string) => void; options: string[]; label: string }) {
  return <label className="relative"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 appearance-none rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 pr-10 text-sm font-bold outline-none focus:border-[#e9151d]"><option value="Tous">{label}</option>{options.filter((item) => item !== "Tous").map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" /></label>;
}

function CourseDetails({ course, onEdit }: { course: Course; onEdit: () => void }) {
  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Cours sélectionné</h2><button className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e4d1bb]"><MoreHorizontal size={18} /></button></div><div className="mt-4 flex items-center gap-4"><LevelBadge course={course} /><h3 className="text-xl font-extrabold">{course.title}</h3></div><div className="mt-5 space-y-4"><Detail icon={Coins} label="Tarif" value={`${course.price} TND`} /><Detail icon={Clock3} label="Durée" value={`${course.hours} heures`} /><Detail icon={Users} label="Inscrits" value={`${course.students} inscrits`} /><div className="border-t border-[#eadbc9] pt-4"><Detail icon={Laptop} label="Formats" value="Présentiel · En ligne · Hybride" /></div><Detail icon={CalendarDays} label="Date de début" value={course.startDate} /><Detail icon={GraduationCap} label="Formateur" value={course.teacher} /></div><div className="mt-5 grid grid-cols-2 gap-3"><button className="flex items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-3 py-3 text-sm font-bold text-white hover:bg-[#bd1117]"><Users size={18} />Voir les inscrits</button><button onClick={onEdit} className="flex items-center justify-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 py-3 text-sm font-bold hover:border-[#e9151d]"><Edit3 size={17} />Modifier</button></div></article>;
}

function Detail({ icon: Icon, label, value }: { icon: typeof Coins; label: string; value: string }) {
  return <div className="grid grid-cols-[24px_92px_1fr] items-center gap-2"><Icon size={18} /><span className="text-sm text-[#685b51]">{label}</span><strong className="text-sm">{value}</strong></div>;
}

function LevelChart({ courses }: { courses: Course[] }) {
  const max = Math.max(...courses.map((course) => course.students));
  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><h2 className="flex items-center gap-2 text-lg font-extrabold"><BarChart3 className="text-[#e9151d]" />Inscriptions par niveau</h2><div className="mt-5 flex h-36 items-end justify-between gap-2 border-b border-[#d9c7b3] px-1">{courses.map((course) => <div key={course.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div title={`${course.students} inscrits`} className={`w-full max-w-9 rounded-t-md ${course.family === "A" ? "bg-[#f4b335]" : course.family === "B1" ? "bg-[#e9151d]" : "bg-[#30261f]"}`} style={{ height: `${Math.max((course.students / max) * 100, 10)}%` }} /><span className="text-[10px] font-bold text-[#685b51]">{course.level}</span></div>)}</div></article>;
}

function Offer({ icon: Icon, title, note }: { icon: typeof Coins; title: string; note: string }) {
  return <div className="flex min-w-[190px] items-center gap-3 border-[#eadbc9] xl:border-l xl:pl-6"><Icon size={27} className="text-[#e9151d]" /><div><p className="font-extrabold">{title}</p><p className="text-xs text-[#685b51]">{note}</p></div></div>;
}

function CourseModal({ draft, isEditing, onDraftChange, onClose, onSave }: { draft: Course | null; isEditing: boolean; onDraftChange: (course: Course | null) => void; onClose: () => void; onSave: () => void }) {
  const current = draft ?? { id: 0, level: "A1.1", title: "", price: 299, hours: 36, students: 0, startDate: "", teacher: "", family: "A" as const };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm"><div className="w-full max-w-lg rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold">{isEditing ? "Modifier le cours" : "Ajouter un cours"}</h2><button onClick={onClose} className="rounded-lg p-2 hover:bg-[#f2e6d7]"><X size={20} /></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Input label="Niveau" value={current.level} onChange={(value) => onDraftChange({ ...current, level: value })} /><Input label="Titre" value={current.title} onChange={(value) => onDraftChange({ ...current, title: value })} /><Input label="Tarif (TND)" type="number" value={String(current.price)} onChange={(value) => onDraftChange({ ...current, price: Number(value) })} /><Input label="Durée (heures)" type="number" value={String(current.hours)} onChange={(value) => onDraftChange({ ...current, hours: Number(value) })} /><Input label="Date de début" value={current.startDate} onChange={(value) => onDraftChange({ ...current, startDate: value })} /><Input label="Formateur" value={current.teacher} onChange={(value) => onDraftChange({ ...current, teacher: value })} /></div><div className="mt-6 flex justify-end gap-3"><button onClick={onClose} className="rounded-xl border border-[#e4d1bb] px-5 py-3 text-sm font-bold">Annuler</button><button onClick={onSave} className="flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white hover:bg-[#bd1117]"><Check size={18} />Enregistrer</button></div></div></div>;
}

function Input({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return <label className="text-sm font-bold">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" /></label>;
}
