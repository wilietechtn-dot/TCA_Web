"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Edit3,
  EyeOff,
  FileText,
  GraduationCap,
  MapPin,
  Megaphone,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

type Category = "Formation" | "Atelier" | "Orientation" | "Culture";
type Status = "Publié" | "Brouillon";

type EventItem = {
  id: number;
  day: number;
  month: string;
  title: string;
  date: string;
  time: string;
  place: string;
  speaker: string;
  category: Category;
  status: Status;
  registered: number;
  capacity: number;
  price: string;
  color: "red" | "gold" | "beige" | "dark";
};

const initialEvents: EventItem[] = [
  { id: 1, day: 3, month: "OCT", title: "Initiation aux premiers secours", date: "03 oct. 2026", time: "09h00 – 13h00", place: "TCA Monplaisir, Tunis", speaker: "Croissant-Rouge Tunisien", category: "Formation", status: "Publié", registered: 32, capacity: 40, price: "Participation gratuite", color: "red" },
  { id: 2, day: 10, month: "OCT", title: "Atelier CV & lettre de motivation", date: "10 oct. 2026", time: "10h00 – 12h00", place: "TCA Monplaisir, Tunis", speaker: "Équipe TCA", category: "Atelier", status: "Publié", registered: 28, capacity: 35, price: "Participation gratuite", color: "gold" },
  { id: 3, day: 17, month: "OCT", title: "Réussir son entretien en allemand", date: "17 oct. 2026", time: "14h00 – 16h00", place: "En ligne (Zoom)", speaker: "Mme. Ben Salem", category: "Formation", status: "Publié", registered: 41, capacity: 50, price: "30 TND", color: "beige" },
  { id: 4, day: 24, month: "OCT", title: "Découvrir les parcours Ausbildung", date: "24 oct. 2026", time: "09h00 – 12h00", place: "TCA Monplaisir, Tunis", speaker: "Conseiller TCA", category: "Orientation", status: "Brouillon", registered: 36, capacity: 40, price: "Participation gratuite", color: "dark" },
  { id: 5, day: 31, month: "OCT", title: "Journée culturelle allemande", date: "31 oct. 2026", time: "10h00 – 15h00", place: "TCA Monplaisir, Tunis", speaker: "Équipe TCA", category: "Culture", status: "Publié", registered: 27, capacity: 40, price: "20 TND", color: "beige" },
];

const calendarWeeks = [
  [28, 29, 30, 1, 2, 3, 4],
  [5, 6, 7, 8, 9, 10, 11],
  [12, 13, 14, 15, 16, 17, 18],
  [19, 20, 21, 22, 23, 24, 25],
  [26, 27, 28, 29, 30, 31, 1],
];

export default function AdminEventsPage() {
  const [events, setEvents] = useState(initialEvents);
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [status, setStatus] = useState("Tous");
  const [activeTab, setActiveTab] = useState<"À venir" | "Passés" | "Brouillons">("À venir");
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<EventItem | null>(null);

  const selected = events.find((event) => event.id === selectedId) ?? events[0];
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesTab = activeTab === "Brouillons" ? event.status === "Brouillon" : activeTab === "Passés" ? false : true;
      return matchesTab && (!query || event.title.toLowerCase().includes(query) || event.place.toLowerCase().includes(query)) && (category === "Toutes" || event.category === category) && (status === "Tous" || event.status === status);
    });
  }, [events, search, category, status, activeTab]);

  function removeEvent(id: number) {
    setEvents((current) => current.filter((event) => event.id !== id));
    setActiveMenu(null);
  }

  function duplicateEvent(event: EventItem) {
    const copy = { ...event, id: Math.max(0, ...events.map((item) => item.id)) + 1, title: `${event.title} — copie`, status: "Brouillon" as const };
    setEvents((current) => [...current, copy]);
    setSelectedId(copy.id);
    setActiveTab("Brouillons");
    setActiveMenu(null);
  }

  function togglePublication(id: number) {
    setEvents((current) => current.map((event) => event.id === id ? { ...event, status: event.status === "Publié" ? "Brouillon" : "Publié" } : event));
    setActiveMenu(null);
  }

  function saveEvent() {
    if (!draft || !draft.title.trim()) return;
    if (draft.id === 0) {
      const created = { ...draft, id: Math.max(0, ...events.map((event) => event.id)) + 1 };
      setEvents((current) => [...current, created]);
      setSelectedId(created.id);
    } else {
      setEvents((current) => current.map((event) => event.id === draft.id ? draft : event));
    }
    setDraft(null);
    setModalOpen(false);
  }

  function openCreate() {
    setDraft({ id: 0, day: 1, month: "NOV", title: "", date: "01 nov. 2026", time: "09h00 – 12h00", place: "TCA Monplaisir, Tunis", speaker: "Équipe TCA", category: "Atelier", status: "Brouillon", registered: 0, capacity: 30, price: "Participation gratuite", color: "red" });
    setModalOpen(true);
  }

  return (
    <main className="min-h-screen bg-[#f4eee5] p-3 text-[#211f1c] sm:p-4 xl:p-5">
      <header className="mb-3 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div><h1 className="text-3xl font-extrabold tracking-[-0.035em]">Gestion des événements</h1><p className="mt-1 text-sm text-[#685b51] sm:text-base">Créez, publiez et suivez les événements de votre centre.</p></div>
        <div className="flex w-full flex-col items-stretch gap-2 xl:w-auto xl:items-end">
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <label className="relative min-w-[240px] flex-1 sm:w-72 sm:flex-none"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786b61]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un événement..." className="h-11 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" /></label>
            <button className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#e4d1bb] bg-[#fffaf4]" aria-label="Notifications"><Bell size={20} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e9151d]" /></button>
            <button className="hidden h-11 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 sm:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e9151d] text-xs font-bold text-white">TCA</span><span className="text-sm font-bold">Admin TCA</span><ChevronDown size={15} /></button>
          </div>
          <button onClick={openCreate} className="flex h-10 w-full items-center justify-center gap-2 self-end whitespace-nowrap rounded-xl bg-[#e9151d] px-4 text-sm font-bold text-white shadow-[0_8px_20px_rgba(233,21,29,.2)] hover:bg-[#bd1117] sm:w-[220px]"><Plus size={18} className="shrink-0" />Créer un événement</button>
        </div>
      </header>

      <section className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Événements à venir" value={String(events.length)} note="Au cours des prochains mois" tone="red" />
        <StatCard icon={Users} label="Participants inscrits" value={String(events.reduce((total, event) => total + event.registered, 0))} note="Sur tous les événements" tone="gold" />
        <StatCard icon={Megaphone} label="Événements publiés" value={String(events.filter((event) => event.status === "Publié").length)} note="Visibles pour les participants" tone="gold" />
        <StatCard icon={FileText} label="Brouillons" value={String(events.filter((event) => event.status === "Brouillon").length)} note="En cours de préparation" tone="gold" />
      </section>

      <section className="mt-3 grid gap-3 2xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-3">
          <Calendar events={events} onSelect={setSelectedId} />
          <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-3 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
            <div className="mb-3 flex flex-wrap items-center gap-2"><div className="mr-auto"><h2 className="text-xl font-extrabold">Tous les événements</h2><div className="mt-2 flex gap-1"><Tab active={activeTab === "À venir"} label={`À venir (${events.length})`} onClick={() => setActiveTab("À venir")} /><Tab active={activeTab === "Passés"} label="Passés (0)" onClick={() => setActiveTab("Passés")} /><Tab active={activeTab === "Brouillons"} label={`Brouillons (${events.filter((event) => event.status === "Brouillon").length})`} onClick={() => setActiveTab("Brouillons")} /></div></div><Select value={category} onChange={setCategory} label="Catégorie" options={["Toutes", "Formation", "Atelier", "Orientation", "Culture"]} /><Select value={status} onChange={setStatus} label="Statut" options={["Tous", "Publié", "Brouillon"]} /></div>
            <div className="space-y-1.5">{filtered.map((event) => <EventRow key={event.id} event={event} selected={event.id === selectedId} onSelect={() => setSelectedId(event.id)} menuOpen={activeMenu === event.id} onMenu={() => setActiveMenu((current) => current === event.id ? null : event.id)} onEdit={() => { setDraft({ ...event }); setModalOpen(true); setActiveMenu(null); }} onDuplicate={() => duplicateEvent(event)} onPublish={() => togglePublication(event.id)} onDelete={() => removeEvent(event.id)} />)}{filtered.length === 0 && <div className="rounded-xl bg-[#f2e6d7] py-10 text-center text-sm text-[#685b51]">Aucun événement dans cette catégorie.</div>}</div>
          </article>
        </div>

        <aside className="space-y-3">
          <EventDetails event={selected} onEdit={() => { setDraft({ ...selected }); setModalOpen(true); }} />
          <WeeklyChart />
        </aside>
      </section>

      {modalOpen && draft && <EventModal draft={draft} onChange={setDraft} onClose={() => { setModalOpen(false); setDraft(null); }} onSave={saveEvent} />}
    </main>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }: { icon: typeof CalendarDays; label: string; value: string; note: string; tone: "red" | "gold" }) {
  return <article className="flex min-h-24 items-center gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_28px_rgba(73,54,41,.07)]"><span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone === "red" ? "bg-[#e9151d] text-white" : "bg-[#fbecd5] text-[#a66a08]"}`}><Icon size={23} /></span><div><p className="text-xs font-bold">{label}</p><p className="mt-1 text-2xl font-extrabold leading-none">{value}</p><p className="mt-1.5 text-[11px] text-[#685b51]">{note}</p></div></article>;
}

function Calendar({ events, onSelect }: { events: EventItem[]; onSelect: (id: number) => void }) {
  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  return <article className="overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-3 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><div className="mb-3 flex flex-wrap items-center gap-3"><h2 className="mr-auto text-xl font-extrabold">Calendrier des événements</h2><button className="rounded-full border border-[#e4d1bb] p-2"><ChevronLeft size={17} /></button><strong className="text-sm">Octobre 2026</strong><button className="rounded-full border border-[#e4d1bb] p-2"><ChevronRight size={17} /></button><div className="ml-2 flex rounded-lg border border-[#e4d1bb] p-1"><button className="rounded-md bg-[#e9151d] px-5 py-1.5 text-xs font-bold text-white">Mois</button><button className="px-4 py-1.5 text-xs">Semaine</button><button className="px-4 py-1.5 text-xs">Liste</button></div></div><div className="grid grid-cols-7 overflow-hidden rounded-xl border border-[#eadbc9]">{weekDays.map((day) => <div key={day} className="bg-[#f2e6d7] py-2 text-center text-xs font-bold text-[#685b51]">{day}</div>)}{calendarWeeks.flatMap((week, weekIndex) => week.map((day, dayIndex) => { const event = events.find((item) => item.day === day && dayIndex === 5); const outside = (weekIndex === 0 && day > 20) || (weekIndex === 4 && day === 1); return <div key={`${weekIndex}-${dayIndex}`} className="relative min-h-[62px] border-r border-t border-[#eadbc9] p-2 text-xs"><span className={outside ? "text-[#b7aaa0]" : ""}>{day}</span>{event && <button onClick={() => onSelect(event.id)} className={`mt-1 block w-full rounded-md px-2 py-1 text-left text-[10px] font-bold leading-tight ${eventColor(event.color)}`}>{event.title}</button>}</div>; }))}</div></article>;
}

function EventRow({ event, selected, onSelect, menuOpen, onMenu, onEdit, onDuplicate, onPublish, onDelete }: { event: EventItem; selected: boolean; onSelect: () => void; menuOpen: boolean; onMenu: () => void; onEdit: () => void; onDuplicate: () => void; onPublish: () => void; onDelete: () => void }) {
  const percent = Math.round((event.registered / event.capacity) * 100);
  return <div onClick={onSelect} className={`relative grid cursor-pointer grid-cols-[58px_minmax(0,1fr)] items-center gap-3 rounded-xl border p-2 transition lg:grid-cols-[58px_minmax(210px,1fr)_100px_180px_125px_36px] ${selected ? "border-[#e9151d] bg-[#f7d8da]" : "border-[#eadbc9] bg-[#fffaf4] hover:bg-[#faf2e8]"}`}><DateBox event={event} /><div className="min-w-0"><p className="truncate text-xs font-extrabold">{event.title}</p><p className="mt-1 truncate text-[10px] text-[#685b51]">{event.place}　|　{event.time}</p></div><CategoryBadge category={event.category} /><div><p className="text-[10px] font-bold">{event.registered} / {event.capacity} inscrits</p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eadbc9]"><div className="h-full rounded-full bg-[#e9151d]" style={{ width: `${percent}%` }} /></div></div><StatusBadge status={event.status} /><div className="relative"><button onClick={(e) => { e.stopPropagation(); onMenu(); }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#efe4d5]"><MoreHorizontal size={17} /></button>{menuOpen && <div className="absolute bottom-9 right-0 z-20 w-40 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 shadow-xl"><Action icon={Edit3} label="Modifier" onClick={onEdit} /><Action icon={Copy} label="Dupliquer" onClick={onDuplicate} /><Action icon={EyeOff} label={event.status === "Publié" ? "Dépublier" : "Publier"} onClick={onPublish} /><Action icon={Trash2} label="Supprimer" danger onClick={onDelete} /></div>}</div></div>;
}

function EventDetails({ event, onEdit }: { event: EventItem; onEdit: () => void }) {
  const percent = Math.round((event.registered / event.capacity) * 100);
  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Événement sélectionné</h2><button className="rounded-lg border border-[#e4d1bb] p-2"><MoreHorizontal size={18} /></button></div><h3 className="mt-3 text-lg font-extrabold">{event.title}</h3><div className="mt-2 flex gap-2"><StatusBadge status={event.status} /><CategoryBadge category={event.category} /></div><div className="mt-5 space-y-3"><Detail icon={CalendarDays} label="Date" value={event.date} /><Detail icon={Clock3} label="Horaire" value={event.time} /><Detail icon={MapPin} label="Lieu" value={event.place} /><Detail icon={Users} label="Intervenant" value={event.speaker} /><div><Detail icon={Users} label="Capacité" value={`${event.registered} / ${event.capacity} participants`} /><div className="ml-[108px] mt-2 flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eadbc9]"><div className="h-full bg-[#e9151d]" style={{ width: `${percent}%` }} /></div><span className="text-[10px]">{percent}%</span></div></div><Detail icon={BarChart3} label="Tarif" value={event.price} /></div><div className="mt-5 grid grid-cols-2 gap-2"><button className="flex items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-3 py-3 text-xs font-bold text-white"><Users size={17} />Voir les inscrits</button><button onClick={onEdit} className="flex items-center justify-center gap-2 rounded-xl border border-[#e4d1bb] px-3 py-3 text-xs font-bold hover:border-[#e9151d]"><Edit3 size={16} />Modifier</button></div></article>;
}

function WeeklyChart() {
  const data = [
    { day: "Lun", red: 6, gold: 4 },
    { day: "Mar", red: 9, gold: 6 },
    { day: "Mer", red: 12, gold: 8 },
    { day: "Jeu", red: 16, gold: 9 },
    { day: "Ven", red: 19, gold: 10 },
    { day: "Sam", red: 20, gold: 18 },
    { day: "Dim", red: 11, gold: 16 },
  ];

  return <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
    <div className="flex items-start justify-between gap-3">
      <div><h2 className="flex items-center gap-2 text-lg font-extrabold"><BarChart3 className="text-[#e9151d]" />Inscriptions cette semaine</h2><p className="mt-0.5 text-[11px] text-[#685b51]">Par rapport à la semaine précédente</p></div>
      <span className="shrink-0 rounded-lg bg-[#e5f3e5] px-2.5 py-1.5 text-xs font-bold text-[#24723d]">+18% ↗</span>
    </div>

    <div className="mt-4 grid grid-cols-[25px_1fr] gap-2">
      <div className="flex h-44 flex-col justify-between pb-6 text-right text-[10px] text-[#796d63]"><span>40</span><span>30</span><span>20</span><span>10</span><span>0</span></div>
      <div className="relative h-44 border-b border-l border-[#d8c7b5]">
        {[0, 25, 50, 75].map((top) => <div key={top} className="pointer-events-none absolute inset-x-0 h-px bg-[#eadbc9]" style={{ top: `${top}%` }} />)}
        <div className="pointer-events-none absolute inset-y-0 left-[14.28%] w-px bg-[#f0e5d8]" /><div className="pointer-events-none absolute inset-y-0 left-[28.56%] w-px bg-[#f0e5d8]" /><div className="pointer-events-none absolute inset-y-0 left-[42.84%] w-px bg-[#f0e5d8]" /><div className="pointer-events-none absolute inset-y-0 left-[57.12%] w-px bg-[#f0e5d8]" /><div className="pointer-events-none absolute inset-y-0 left-[71.4%] w-px bg-[#f0e5d8]" /><div className="pointer-events-none absolute inset-y-0 left-[85.68%] w-px bg-[#f0e5d8]" />
        <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-between gap-2 px-2 pb-6">
          {data.map((item) => {
            const total = item.red + item.gold;
            return <div key={item.day} className="group relative flex h-full flex-1 flex-col items-center justify-end">
              <div className="invisible absolute z-10 whitespace-nowrap rounded-lg bg-[#30261f] px-2 py-1 text-[9px] font-bold text-white shadow-lg group-hover:visible" style={{ bottom: `calc(${(total / 40) * 100}% + 28px)` }}>{total} inscriptions</div>
              <div className="flex w-full max-w-7 flex-col-reverse overflow-hidden rounded-t-[3px] shadow-sm transition group-hover:-translate-y-0.5" style={{ height: `${(total / 40) * 100}%` }}>
                <div className="bg-[#f4b335]" style={{ height: `${(item.gold / total) * 100}%` }} />
                <div className="bg-[#e9151d]" style={{ height: `${(item.red / total) * 100}%` }} />
              </div>
              <span className="absolute -bottom-5 text-[10px] font-medium text-[#685b51]">{item.day}</span>
            </div>;
          })}
        </div>
      </div>
    </div>
  </article>;
}

function Tab({ label, active = false, onClick }: { label: string; active?: boolean; onClick: () => void }) { return <button onClick={onClick} className={`rounded-lg px-4 py-2 text-xs font-bold transition ${active ? "bg-[#e9151d] text-white" : "bg-[#f2e6d7] text-[#685b51] hover:bg-[#eadbc9]"}`}>{label}</button>; }
function DateBox({ event }: { event: EventItem }) { return <div className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg ${eventColor(event.color)}`}><strong className="text-base leading-none">{String(event.day).padStart(2, "0")}</strong><span className="text-[9px] font-bold">{event.month}</span></div>; }
function eventColor(color: EventItem["color"]) { return color === "red" ? "bg-[#e9151d] text-white" : color === "gold" ? "bg-[#f4b335] text-[#3b2a11]" : color === "dark" ? "bg-[#30261f] text-white" : "bg-[#eadbc9] text-[#3e3026]"; }
function CategoryBadge({ category }: { category: Category }) { return <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#f7d8da] px-2 py-1 text-[10px] font-bold text-[#bd1117]"><GraduationCap size={12} />{category}</span>; }
function StatusBadge({ status }: { status: Status }) { return <span className={`inline-flex w-fit items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${status === "Publié" ? "bg-[#e4f3df] text-[#24723d]" : "bg-[#fbecd5] text-[#8a581f]"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>; }
function Detail({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) { return <div className="grid grid-cols-[20px_82px_1fr] items-start gap-2"><Icon size={17} /><span className="text-xs text-[#685b51]">{label}</span><strong className="text-xs">{value}</strong></div>; }
function Action({ icon: Icon, label, onClick, danger = false }: { icon: typeof Edit3; label: string; onClick: () => void; danger?: boolean }) { return <button onClick={(e) => { e.stopPropagation(); onClick(); }} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-[#f2e6d7] ${danger ? "text-[#e9151d]" : ""}`}><Icon size={14} />{label}</button>; }
function Select({ value, onChange, label, options }: { value: string; onChange: (value: string) => void; label: string; options: string[] }) { return <label className="relative"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 appearance-none rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 pr-9 text-xs font-bold outline-none focus:border-[#e9151d]"><option value={options[0]}>{label}</option>{options.slice(1).map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" /></label>; }

function EventModal({ draft, onChange, onClose, onSave }: { draft: EventItem; onChange: (event: EventItem) => void; onClose: () => void; onSave: () => void }) {
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm"><div className="w-full max-w-xl rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold">{draft.id === 0 ? "Créer un événement" : "Modifier l’événement"}</h2><button onClick={onClose} className="rounded-lg p-2 hover:bg-[#f2e6d7]"><X size={20} /></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Titre" value={draft.title} onChange={(value) => onChange({ ...draft, title: value })} wide /><Field label="Date" value={draft.date} onChange={(value) => onChange({ ...draft, date: value })} /><Field label="Horaire" value={draft.time} onChange={(value) => onChange({ ...draft, time: value })} /><Field label="Lieu" value={draft.place} onChange={(value) => onChange({ ...draft, place: value })} /><Field label="Intervenant" value={draft.speaker} onChange={(value) => onChange({ ...draft, speaker: value })} /><Field label="Capacité" type="number" value={String(draft.capacity)} onChange={(value) => onChange({ ...draft, capacity: Number(value) })} /><Field label="Tarif" value={draft.price} onChange={(value) => onChange({ ...draft, price: value })} /><ModalSelect label="Catégorie" value={draft.category} options={["Formation", "Atelier", "Orientation", "Culture"]} onChange={(value) => onChange({ ...draft, category: value as Category })} /><ModalSelect label="Publication" value={draft.status} options={["Publié", "Brouillon"]} onChange={(value) => onChange({ ...draft, status: value as Status })} /></div><div className="mt-6 flex justify-end gap-3"><button onClick={onClose} className="rounded-xl border border-[#e4d1bb] px-5 py-3 text-sm font-bold">Annuler</button><button onClick={onSave} className="rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white hover:bg-[#bd1117]">Enregistrer</button></div></div></div>;
}
function Field({ label, value, onChange, type = "text", wide = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; wide?: boolean }) { return <label className={`text-sm font-bold ${wide ? "sm:col-span-2" : ""}`}>{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10" /></label>; }
function ModalSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { return <label className="text-sm font-bold">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d]">{options.map((option) => <option key={option}>{option}</option>)}</select></label>; }
