"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  ImagePlus,
  Loader2,
  MapPin,
  Megaphone,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

type Category = "Formation" | "Culture" | "Atelier" | "Orientation";
type Status = "Publié" | "Masqué";

const CATEGORIES: Category[] = [
  "Formation",
  "Culture",
  "Atelier",
  "Orientation",
];

type EventItem = {
  id: string;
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
  imageUrl?: string | null;
};

type ApiEvent = {
  id: string | number;
  day?: number | null;
  month?: string | null;
  month_label?: string | null;
  title?: string | null;
  date?: string | null;
  time?: string | null;
  time_range?: string | null;
  place?: string | null;
  location?: string | null;
  speaker?: string | null;
  category?: string | null;
  status?: string | null;
  registered?: number | null;
  capacity?: number | null;
  price?: string | null;
  color?: string | null;
  image_url?: string | null;
  imageUrl?: string | null;
};

const MONTH_ABBR = [
  "JAN",
  "FÉV",
  "MAR",
  "AVR",
  "MAI",
  "JUIN",
  "JUIL",
  "AOÛT",
  "SEP",
  "OCT",
  "NOV",
  "DÉC",
];

const MONTH_SHORT_FR = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

const WEEK_DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const MONTH_INDEX_MAP: Record<string, number> = {
  JAN: 0,
  "JAN.": 0,
  "FÉV": 1,
  "FÉV.": 1,
  FEV: 1,
  "FEV.": 1,
  MAR: 2,
  "MAR.": 2,
  AVR: 3,
  "AVR.": 3,
  MAI: 4,
  JUIN: 5,
  JUIL: 6,
  "JUIL.": 6,
  "AOÛT": 7,
  AOUT: 7,
  SEP: 8,
  "SEP.": 8,
  OCT: 9,
  "OCT.": 9,
  NOV: 10,
  "NOV.": 10,
  "DÉC": 11,
  "DÉC.": 11,
  DEC: 11,
  "DEC.": 11,
};

const PAGE_SIZE = 10;

function normalizeCategory(raw?: string | null): Category {
  if (
    raw === "Formation" ||
    raw === "Culture" ||
    raw === "Atelier" ||
    raw === "Orientation"
  ) {
    return raw;
  }
  return "Atelier";
}

function normalizeStatus(raw?: string | null): Status {
  return raw === "Masqué" ? "Masqué" : "Publié";
}

function normalizeColor(raw?: string | null): EventItem["color"] {
  if (raw === "gold" || raw === "beige" || raw === "dark") return raw;
  return "red";
}

function formatDateFromIso(isoDate: string): {
  day: number;
  month: string;
  formatted: string;
} {
  const parts = isoDate.split("-");
  const year = Number(parts[0]) || 2026;
  const monthIndex = Math.min(11, Math.max(0, (Number(parts[1]) || 1) - 1));
  const day = Math.min(31, Math.max(1, Number(parts[2]) || 1));

  return {
    day,
    month: MONTH_ABBR[monthIndex],
    formatted: `${String(day).padStart(2, "0")} ${MONTH_SHORT_FR[monthIndex]} ${year}`,
  };
}

function parseDateToIso(dateStr: string, day: number, monthAbbr: string): string {
  const yearMatch = dateStr.match(/\b(20\d{2})\b/);
  const year = yearMatch ? yearMatch[1] : "2026";

  const cleanMonth = monthAbbr.replace(/\.$/, "").toUpperCase();
  const idx = MONTH_ABBR.indexOf(cleanMonth);
  const month = String((idx >= 0 ? idx : 10) + 1).padStart(2, "0");
  const safeDay = String(Math.min(31, Math.max(1, day || 1))).padStart(2, "0");

  return `${year}-${month}-${safeDay}`;
}

function formatTimeRange(startTime: string, endTime: string): string {
  const s = (startTime || "09:00").replace(":", "h");
  const e = (endTime || "12:00").replace(":", "h");
  return `${s} – ${e}`;
}

function parseTimeRange(timeStr: string): { start: string; end: string } {
  const matches = timeStr.match(/(\d{1,2})\s*h\s*(\d{2})/gi);
  const toHHMM = (raw: string, fallback: string) => {
    const m = raw.match(/(\d{1,2})\s*h\s*(\d{2})/i);
    if (!m) return fallback;
    return `${String(Number(m[1])).padStart(2, "0")}:${m[2]}`;
  };

  return {
    start: matches?.[0] ? toHHMM(matches[0], "09:00") : "09:00",
    end: matches?.[1] ? toHHMM(matches[1], "12:00") : "12:00",
  };
}

function getEventDate(event: EventItem): Date {
  const yearMatch = event.date.match(/\b(20\d{2})\b/);
  const year = yearMatch ? Number(yearMatch[1]) : 2026;
  const monthIdx = MONTH_INDEX_MAP[event.month.toUpperCase()] ?? 10;
  const day = Math.min(31, Math.max(1, event.day || 1));
  return new Date(year, monthIdx, day);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

function buildApiPayload(event: Partial<EventItem>) {
  const month = (event.month ?? "NOV").toUpperCase();
  const time = event.time ?? "09h00 – 12h00";
  const place = event.place ?? "TCA Monplaisir, Tunis";
  const imageUrl = event.imageUrl ?? null;

  return {
    ...event,
    month,
    month_label: month,
    time,
    time_range: time,
    place,
    location: place,
    imageUrl,
    image_url: imageUrl,
  };
}

function mapApiEvent(row: ApiEvent): EventItem {
  const rawMonth = row.month ?? row.month_label ?? "NOV";
  const rawTime = row.time ?? row.time_range ?? "";
  const rawPlace = row.place ?? row.location ?? "";

  return {
    id: String(row.id),
    day: typeof row.day === "number" ? row.day : 1,
    month: String(rawMonth).toUpperCase(),
    title: row.title ?? "Événement",
    date: row.date ?? "",
    time: String(rawTime),
    place: String(rawPlace),
    speaker: row.speaker ?? "",
    category: normalizeCategory(row.category),
    status: normalizeStatus(row.status),
    registered: typeof row.registered === "number" ? row.registered : 0,
    capacity:
      typeof row.capacity === "number" && row.capacity > 0 ? row.capacity : 30,
    price: row.price ?? "Participation gratuite",
    color: normalizeColor(row.color),
    imageUrl: row.image_url ?? row.imageUrl ?? null,
  };
}

async function compressImageToDataUrl(
  file: File,
  maxWidth = 1000,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture image impossible"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [status, setStatus] = useState("Tous");
  const [activeTab, setActiveTab] = useState<"Tous" | "Publié" | "Masqué">("Tous");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [actionId, setActionId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<EventItem | null>(null);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/events", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          if (active) {
            setErrorMsg(data.error ?? "Impossible de charger les événements.");
          }
          return;
        }
        if (active && Array.isArray(data.events)) {
          setEvents(data.events.map((row: ApiEvent) => mapApiEvent(row)));
        }
      } catch {
        if (active) {
          setErrorMsg("Erreur réseau lors du chargement des événements.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const selected = useMemo(
    () =>
      selectedId === null
        ? null
        : events.find((event) => event.id === selectedId) ?? null,
    [events, selectedId]
  );

  const kpis = useMemo(() => {
    const total = events.length;
    const registered = events.reduce((sum, item) => sum + item.registered, 0);
    const published = events.filter((item) => item.status === "Publié").length;
    const hidden = events.filter((item) => item.status === "Masqué").length;
    return { total, registered, published, hidden };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.place.toLowerCase().includes(query) ||
        event.speaker.toLowerCase().includes(query);
      const matchesTab = activeTab === "Tous" || event.status === activeTab;
      const matchesCategory = category === "Tous" || event.category === category;
      const matchesStatus = status === "Tous" || event.status === status;
      return matchesSearch && matchesTab && matchesCategory && matchesStatus;
    });
  }, [events, search, activeTab, category, status]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedEvents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredEvents.slice(start, start + PAGE_SIZE);
  }, [filteredEvents, currentPage]);

  const allVisibleSelected =
    paginatedEvents.length > 0 &&
    paginatedEvents.every((item) => selectedIds.includes(item.id));

  function toggleOne(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(paginatedEvents.map((item) => item.id));
      setSelectedIds((current) => current.filter((id) => !visibleIds.has(id)));
    } else {
      setSelectedIds((current) =>
        Array.from(new Set([...current, ...paginatedEvents.map((item) => item.id)]))
      );
    }
  }

  async function changePublication(id: string, status: Status) {
    const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error ?? "Erreur lors de la mise à jour.");

    const updated = data?.event ? mapApiEvent(data.event) : null;
    setEvents((current) =>
      current.map((event) => event.id === id ? updated ?? { ...event, status } : event)
    );
  }

  async function deleteEvent(id: string) {
    const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error ?? "Erreur lors de la suppression.");
    }

    setEvents((current) => current.filter((event) => event.id !== id));
    setSelectedIds((current) => current.filter((item) => item !== id));
    setSelectedId((current) => current === id ? null : current);
  }

  async function performEventAction(
    ids: string[],
    action: (id: string) => Promise<void>,
    successMessage: string
  ) {
    if (ids.length === 0) return;
    setActionId(null);
    setErrorMsg(null);
    setSuccessMsg(null);

    const results = await Promise.allSettled(ids.map(action));
    const succeeded = ids.filter((_, index) => results[index].status === "fulfilled");
    setSelectedIds((current) => current.filter((id) => !succeeded.includes(id)));

    const failure = results.find((result) => result.status === "rejected");
    if (failure) {
      const message = failure.reason instanceof Error
        ? failure.reason.message
        : "L’action n’a pas pu être effectuée.";
      setErrorMsg(ids.length > 1 ? `${succeeded.length} sur ${ids.length} opérations réussies. ${message}` : message);
      return;
    }

    setSuccessMsg(successMessage);
  }

  function removeEvent(id: string) {
    return performEventAction([id], deleteEvent, "L’événement a bien été supprimé.");
  }

  function publishSelected() {
    return performEventAction(
      selectedIds,
      (id) => changePublication(id, "Publié"),
      selectedIds.length === 1 ? "L’événement a bien été publié." : `${selectedIds.length} événements ont bien été publiés.`
    );
  }

  function deleteSelected() {
    return performEventAction(
      selectedIds,
      deleteEvent,
      selectedIds.length === 1 ? "L’événement a bien été supprimé." : `${selectedIds.length} événements ont bien été supprimés.`
    );
  }

  async function duplicateEvent(event: EventItem) {
    setActionId(null);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = buildApiPayload({
      day: event.day,
      month: event.month,
      title: `${event.title} — copie`,
      date: event.date,
      time: event.time,
      place: event.place,
      speaker: event.speaker,
      category: event.category,
      status: "Publié" as Status,
      registered: 0,
      capacity: event.capacity,
      price: event.price,
      color: event.color,
      imageUrl: event.imageUrl ?? null,
    });

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erreur lors de la duplication.");
        return;
      }
      if (data.event) {
        const created = mapApiEvent(data.event);
        setEvents((current) => [...current, created]);
        setSelectedId(created.id);
        setSuccessMsg("L'événement a été dupliqué avec succès.");
      }
    } catch {
      setErrorMsg("Erreur réseau lors de la duplication.");
    }
  }

  async function togglePublication(id: string) {
    const target = events.find((event) => event.id === id);
    if (!target) return;
    const nextStatus: Status = target.status === "Publié" ? "Masqué" : "Publié";
    await performEventAction(
      [id],
      (eventId) => changePublication(eventId, nextStatus),
      nextStatus === "Publié" ? "L’événement a bien été publié." : "L’événement a bien été masqué."
    );
  }

  async function saveEvent() {
    if (!draft || !draft.title.trim() || saving) return;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const isCreation = !draft.id;

    try {
      const payload = buildApiPayload(draft);

      if (isCreation) {
        const res = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error ?? "Erreur lors de la création.");
          return;
        }
        if (data.event) {
          const created = mapApiEvent(data.event);
          setEvents((current) => [...current, created]);
          setSelectedId(created.id);
        }
        setModalOpen(false);
        setDraft(null);
        setSuccessMsg("L'événement a été ajouté avec succès.");
      } else {
        const res = await fetch(
          `/api/events/${encodeURIComponent(draft.id)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error ?? "Erreur lors de la modification.");
          return;
        }
        if (data.event) {
          const updated = mapApiEvent(data.event);
          setEvents((current) =>
            current.map((event) => (event.id === updated.id ? updated : event))
          );
          setSelectedId(updated.id);
        }
        setModalOpen(false);
        setDraft(null);
        setSuccessMsg("L'événement a été modifié avec succès.");
      }
    } catch {
      setErrorMsg("Erreur réseau lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  function openCreate() {
    setErrorMsg(null);
    setDraft({
      id: "",
      day: 1,
      month: "NOV",
      title: "",
      date: "01 nov. 2026",
      time: "09h00 – 12h00",
      place: "TCA Monplaisir, Tunis",
      speaker: "Équipe TCA",
      category: "Formation",
      status: "Publié",
      registered: 0,
      capacity: 30,
      price: "Participation gratuite",
      color: "red",
      imageUrl: null,
    });
    setModalOpen(true);
  }

  const startIndex =
    filteredEvents.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredEvents.length);

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      {/* ================= EN-TÊTE ================= */}
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Gestion des événements
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Créez, publiez et suivez les événements de votre centre.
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
              placeholder="Rechercher un événement..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <button
            type="button"
            onClick={openCreate}
            className="flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#e9151d] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(233,21,29,.22)] transition hover:bg-[#bd1117]"
          >
            <Plus size={18} />
            Créer un événement
          </button>
        </div>
      </header>

      {successMsg && (
        <div className="fixed bottom-5 right-5 z-[110] flex w-[calc(100%-2.5rem)] max-w-sm items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#1e6b38] shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-[#1e6b38]" />
            <span role="status">{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="rounded-lg p-1 hover:bg-emerald-100"
            aria-label="Fermer le message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#bd1117]">
          {errorMsg}
        </div>
      )}

      {/* ================= CARTES KPI ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          icon={CalendarDays}
          label="Total des événements"
          value={String(kpis.total)}
          note="Enregistrés dans la base"
          tone="red"
        />
        <StatCard
          icon={Users}
          label="Participants inscrits"
          value={String(kpis.registered)}
          note="Sur tous les événements"
          tone="gold"
        />
        <StatCard
          icon={Megaphone}
          label="Événements publiés"
          value={String(kpis.published)}
          note="Visibles pour les candidats"
          tone="green"
        />
        <StatCard
          icon={EyeOff}
          label="Événements masqués"
          value={String(kpis.hidden)}
          note="En brouillon ou archivés"
          tone="pink"
        />
      </section>

      {/* ================= CALENDRIER ================= */}
      <section className="mt-4">
        <Calendar events={events} onSelect={setSelectedId} />
      </section>

      {/* ================= TABLEAU PRINCIPAL ================= */}
      <section className="mt-4 grid grid-cols-1 items-start gap-4">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          {/* Onglets */}
          <div className="overflow-x-auto border-b border-[#e6d8c7] px-4">
            <div className="flex min-w-max gap-6">
              {(["Tous", "Publié", "Masqué"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setPage(1);
                  }}
                  className={`border-b-2 px-1 py-3 text-xs font-bold transition ${
                    activeTab === tab
                      ? "border-[#df171d] text-[#df171d]"
                      : "border-transparent text-[#686158] hover:text-[#211f1c]"
                  }`}
                >
                  {tab === "Tous" ? `Tous (${events.length})` : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Barre de filtres */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
            <FilterSelect
              label="Catégorie"
              value={category}
              onChange={(val) => {
                setCategory(val);
                setPage(1);
              }}
              options={["Tous", ...CATEGORIES]}
            />
            <FilterSelect
              label="Statut"
              value={status}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
              options={["Tous", "Publié", "Masqué"]}
            />
            <button
              type="button"
              onClick={() => {
                setCategory("Tous");
                setStatus("Tous");
                setActiveTab("Tous");
                setSearch("");
                setPage(1);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e4d1bb] bg-[#fffaf4] hover:border-[#e9151d]"
              title="Réinitialiser les filtres"
            >
              <X size={16} />
            </button>
          </div>

          <h2 className="px-4 pb-2 pt-3 text-base font-extrabold">
            Liste des événements ({filteredEvents.length})
          </h2>

          {/* Table */}
          <div className="overflow-x-auto px-2 pb-2">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-[#686158]">
                <Loader2 size={20} className="animate-spin text-[#e9151d]" />
                Chargement des événements...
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
                      <th className="w-[26%] px-2 py-2.5">Événement</th>
                      <th className="w-[14%] px-2 py-2.5">Catégorie</th>
                      <th className="w-[20%] px-2 py-2.5">Capacité</th>
                      <th className="w-[14%] px-2 py-2.5">Tarif</th>
                      <th className="w-[12%] px-2 py-2.5">Statut</th>
                      <th className="w-12 rounded-r-xl px-2 py-2.5 text-center">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedEvents.map((event, index) => {
                      const isSelectedRow = selectedIds.includes(event.id);
                      const isFocused = selected?.id === event.id;
                      const percent =
                        event.capacity > 0
                          ? Math.min(
                              100,
                              Math.round((event.registered / event.capacity) * 100)
                            )
                          : 0;

                      return (
                        <tr
                          key={event.id}
                          onClick={() => setSelectedId(event.id)}
                          className={`cursor-pointer border-b border-[#dfcebb] transition ${
                            isSelectedRow
                              ? "bg-[#efcbc6]"
                              : isFocused
                              ? "bg-[#f8e7e4]"
                              : getRowColor(event.status, index)
                          }`}
                        >
                          <td
                            className="px-3 py-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <CheckBox
                              checked={isSelectedRow}
                              onChange={() => toggleOne(event.id)}
                            />
                          </td>

                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              {event.imageUrl ? (
                                <img
                                  src={event.imageUrl}
                                  alt={event.title}
                                  className="h-11 w-11 shrink-0 rounded-xl border border-[#e4d1bb] object-cover"
                                />
                              ) : (
                                <DateBox event={event} />
                              )}
                              <div className="min-w-0">
                                <p className="truncate font-bold">{event.title}</p>
                                <p className="mt-0.5 truncate text-xs text-[#686158]">
                                  {event.date} • {event.time} • {event.place}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-3">
                            <CategoryBadge category={event.category} />
                          </td>

                          <td className="px-3 py-3">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span>
                                  {event.registered} / {event.capacity}
                                </span>
                                <span>{percent}%</span>
                              </div>
                              <Progress value={percent} />
                            </div>
                          </td>

                          <td className="truncate px-3 py-3 text-xs font-bold">
                            {event.price}
                          </td>

                          <td className="px-3 py-3">
                            <StatusBadge status={event.status} />
                          </td>

                          <td
                            className="relative px-3 py-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setActionId((current) =>
                                  current === event.id ? null : event.id
                                )
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#efe4d5]"
                              aria-label={`Actions pour ${event.title}`}
                            >
                              <MoreVertical size={19} />
                            </button>

                            {actionId === event.id && (
                              <div
                                className={`absolute right-8 z-30 w-48 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,.18)] ${
                                  index >= paginatedEvents.length - 2
                                    ? "bottom-10"
                                    : "top-10"
                                }`}
                              >
                                <ActionButton
                                  icon={Eye}
                                  label="Voir les détails"
                                  onClick={() => {
                                    setSelectedId(event.id);
                                    setActionId(null);
                                  }}
                                />
                                <ActionButton
                                  icon={Edit3}
                                  label="Modifier"
                                  onClick={() => {
                                    setDraft({ ...event });
                                    setModalOpen(true);
                                    setActionId(null);
                                  }}
                                />
                                <ActionButton
                                  icon={Copy}
                                  label="Dupliquer"
                                  onClick={() => duplicateEvent(event)}
                                />
                                <ActionButton
                                  icon={
                                    event.status === "Publié"
                                      ? EyeOff
                                      : Megaphone
                                  }
                                  label={
                                    event.status === "Publié"
                                      ? "Masquer"
                                      : "Publier"
                                  }
                                  onClick={() => togglePublication(event.id)}
                                />
                                <ActionButton
                                  icon={Trash2}
                                  label="Supprimer"
                                  danger
                                  onClick={() => removeEvent(event.id)}
                                />
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filteredEvents.length === 0 && (
                  <div className="py-14 text-center text-sm text-[#686158]">
                    Aucun événement trouvé dans la base de données.
                  </div>
                )}
              </>
            )}
          </div>

          {/* Pied de tableau avec actions groupées & pagination */}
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
                    onClick={publishSelected}
                    className="flex items-center gap-2 rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Check size={15} />
                    Marquer publiés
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
                {filteredEvents.length}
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
      </section>

      {/* ================= PANNEAU LATÉRAL DÉTAILS ================= */}
      {selected && (
        <EventDetails
          event={selected}
          onSuccess={setSuccessMsg}
          onRegisteredChange={(registered) =>
            setEvents((current) =>
              current.map((event) =>
                event.id === selected.id ? { ...event, registered } : event
              )
            )
          }
          onClose={() => setSelectedId(null)}
          onEdit={() => {
            setDraft({ ...selected });
            setModalOpen(true);
          }}
        />
      )}

      {modalOpen && draft && (
        <EventModal
          draft={draft}
          saving={saving}
          onChange={setDraft}
          onClose={() => {
            setModalOpen(false);
            setDraft(null);
          }}
          onSave={saveEvent}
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
  icon: typeof CalendarDays;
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

const CALENDAR_CATEGORY_COLORS: Record<Category, string> = {
  Formation: "bg-blue-100 text-blue-900",
  Culture: "bg-violet-100 text-violet-900",
  Atelier: "bg-amber-100 text-amber-900",
  Orientation: "bg-emerald-100 text-emerald-900",
};

function Calendar({
  events,
  onSelect,
}: {
  events: EventItem[];
  onSelect: (id: string) => void;
}) {
  const [view, setView] = useState<"Mois" | "Semaine" | "Liste">("Mois");
  const [cursorDate, setCursorDate] = useState<Date>(new Date(2026, 11, 1));

  const year = cursorDate.getFullYear();
  const month = cursorDate.getMonth();

  const headerLabel = useMemo(() => {
    if (view === "Semaine") {
      const start = startOfWeekMonday(cursorDate);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const fmtStart = start.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
      });
      const fmtEnd = end.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      return `${fmtStart} – ${fmtEnd}`;
    }
    const raw = cursorDate.toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [cursorDate, view]);

  const monthCells = useMemo(() => {
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 35 }, (_, idx) => {
      const cellDate = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + idx
      );
      const inCurrentMonth = cellDate.getMonth() === month;
      const dayEvents = events.filter((ev) =>
        isSameDay(getEventDate(ev), cellDate)
      );
      return { date: cellDate, inCurrentMonth, dayEvents };
    });
  }, [year, month, events]);

  const weekDaysDates = useMemo(() => {
    const start = startOfWeekMonday(cursorDate);
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return {
        date: d,
        dayEvents: events.filter((ev) => isSameDay(getEventDate(ev), d)),
      };
    });
  }, [cursorDate, events]);

  const monthEventsSorted = useMemo(() => {
    return [...events]
      .filter((ev) => {
        const d = getEventDate(ev);
        return d.getFullYear() === year && d.getMonth() === month;
      })
      .sort((a, b) => getEventDate(a).getTime() - getEventDate(b).getTime());
  }, [events, year, month]);

  function handlePrev() {
    if (view === "Semaine") {
      setCursorDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7)
      );
    } else {
      setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    }
  }

  function handleNext() {
    if (view === "Semaine") {
      setCursorDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7)
      );
    } else {
      setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-4 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-xl font-extrabold">
          Calendrier des événements
        </h2>

        <button
          type="button"
          onClick={handlePrev}
          className="rounded-lg border border-[#e4d1bb] bg-[#fffaf4] p-2 hover:border-[#e9151d]"
          aria-label="Période précédente"
        >
          <ChevronLeft size={17} />
        </button>

        <strong className="min-w-32 text-center text-sm font-bold">
          {headerLabel}
        </strong>

        <button
          type="button"
          onClick={handleNext}
          className="rounded-lg border border-[#e4d1bb] bg-[#fffaf4] p-2 hover:border-[#e9151d]"
          aria-label="Période suivante"
        >
          <ChevronRight size={17} />
        </button>

        <div className="ml-2 flex rounded-lg border border-[#e4d1bb] bg-[#f8eee1] p-1">
          {(["Mois", "Semaine", "Liste"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`rounded-md px-4 py-1.5 text-xs font-bold transition ${
                view === mode
                  ? "bg-[#e9151d] text-white"
                  : "text-[#685b51] hover:text-[#211f1c]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <ul aria-label="Couleurs des catégories" className="mb-3 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <li
            key={category}
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${CALENDAR_CATEGORY_COLORS[category]}`}
          >
            {category}
          </li>
        ))}
      </ul>

      {view === "Mois" && (
        <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-[#eadbc9]">
          {WEEK_DAYS_FR.map((day) => (
            <div
              key={day}
              className="bg-[#f2e6d7] py-2 text-center text-xs font-bold text-[#51473f]"
            >
              {day}
            </div>
          ))}

          {monthCells.map(({ date, inCurrentMonth, dayEvents }, idx) => (
            <div
              key={idx}
              className="relative min-h-[76px] border-r border-t border-[#eadbc9] p-2 text-xs"
            >
              <span
                className={
                  inCurrentMonth ? "font-semibold text-[#211f1c]" : "text-[#b7aaa0]"
                }
              >
                {date.getDate()}
              </span>

              <div className="mt-1 space-y-1">
                {dayEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelect(ev.id)}
                    className={`block w-full truncate rounded-md px-2 py-1 text-left text-[10px] font-bold leading-tight transition hover:opacity-90 ${CALENDAR_CATEGORY_COLORS[ev.category]}`}
                    title={`${ev.title} · ${ev.category}`}
                  >
                    {ev.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "Semaine" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
          {weekDaysDates.map(({ date, dayEvents }, idx) => (
            <div
              key={idx}
              className="min-h-[120px] rounded-xl border border-[#eadbc9] bg-[#fbf7f0] p-2.5"
            >
              <div className="flex items-center justify-between border-b border-[#eadbc9] pb-1.5 text-xs">
                <span className="font-bold text-[#51473f]">
                  {WEEK_DAYS_FR[idx]}
                </span>
                <span className="font-extrabold">{date.getDate()}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {dayEvents.length === 0 ? (
                  <p className="text-[11px] text-[#9c9288]">Aucun événement</p>
                ) : (
                  dayEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelect(ev.id)}
                      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold ${CALENDAR_CATEGORY_COLORS[ev.category]}`}
                    >
                      <p className="truncate">{ev.title}</p>
                      <p className="truncate text-[10px]">{ev.category}</p>
                      <p className="mt-0.5 text-[10px] opacity-90">{ev.time}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "Liste" && (
        <div className="divide-y divide-[#eadbc9] rounded-xl border border-[#eadbc9]">
          {monthEventsSorted.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#686158]">
              Aucun événement programmé pour cette période.
            </div>
          ) : (
            monthEventsSorted.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelect(ev.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#f8eee1]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${CALENDAR_CATEGORY_COLORS[ev.category]}`}
                  >
                    {String(ev.day).padStart(2, "0")} {ev.month}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{ev.title}</p>
                    <p className="truncate text-xs text-[#686158]">
                      {ev.category} • {ev.time} • {ev.place}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#e9151d]">
                  Voir
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </article>
  );
}

function EventDetails({
  event,
  onClose,
  onEdit,
  onRegisteredChange,
  onSuccess,
}: {
  event: EventItem;
  onClose: () => void;
  onEdit: () => void;
  onRegisteredChange: (registered: number) => void;
  onSuccess: (message: string) => void;
}) {
  const percent =
    event.capacity > 0
      ? Math.min(100, Math.round((event.registered / event.capacity) * 100))
      : 0;

  return (
    <aside className="fixed bottom-4 right-4 top-4 z-50 w-[375px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_22px_70px_rgba(37,31,27,.28)]">
      <div className="flex items-center justify-between border-b border-[#eadbc9] pb-4">
        <h2 className="text-xl font-extrabold">Détails de l’événement</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-[#f2e6d7]"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>
      </div>

      {event.imageUrl && (
        <div className="mt-4 overflow-hidden rounded-xl border border-[#e4d1bb] bg-[#f8eee1]">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="h-44 w-full object-cover"
          />
        </div>
      )}

      <div className="mt-5 border-b border-[#eadbc9] pb-5">
        <h3 className="text-lg font-extrabold">{event.title}</h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <StatusBadge status={event.status} />
          <CategoryBadge category={event.category} />
        </div>
      </div>

      <div className="space-y-3.5 border-b border-[#eadbc9] py-4 text-sm">
        <Detail icon={CalendarDays} label="Date" value={event.date} />
        <Detail icon={Clock3} label="Horaire" value={event.time} />
        <Detail icon={MapPin} label="Lieu" value={event.place} />
        <Detail icon={Users} label="Intervenant" value={event.speaker} />
        <div>
          <Detail
            icon={Users}
            label="Capacité"
            value={`${event.registered} / ${event.capacity} participants`}
          />
          <div className="ml-[108px] mt-2 flex items-center gap-2">
            <Progress value={percent} />
            <span className="text-xs font-bold">{percent}%</span>
          </div>
        </div>
        <Detail icon={BarChart3} label="Tarif" value={event.price} />
      </div>

      <EventParticipants
        key={event.id}
        eventId={event.id}
        onRegisteredChange={onRegisteredChange}
        onSuccess={onSuccess}
      />

      <div className="mt-5 grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#e9151d] px-4 text-sm font-bold text-white hover:bg-[#bd1117]"
        >
          <Edit3 size={17} />
          Modifier l’événement
        </button>
      </div>
    </aside>
  );
}

type Participant = {
  id: string | number;
  full_name: string;
  email: string;
  phone: string;
  created_at: string | null;
  confirmed_at: string | null;
};

const participantDate = new Intl.DateTimeFormat("fr-TN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Tunis",
});

function EventParticipants({
  eventId,
  onRegisteredChange,
  onSuccess,
}: {
  eventId: string;
  onRegisteredChange: (registered: number) => void;
  onSuccess: (message: string) => void;
}) {
  const [offset, setOffset] = useState(0);
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const endpoint = `/api/events/${encodeURIComponent(eventId)}/participants`;
  const [result, setResult] = useState<{
    offset: number;
    participants: Participant[];
    nextOffset: number | null;
    error?: string;
    needsLogin?: boolean;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadParticipants() {
      try {
        const response = await fetch(
          `${endpoint}?offset=${offset}`,
          { signal: controller.signal }
        );
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setResult({ offset, participants: [], nextOffset: null, needsLogin: true });
          return;
        }
        if (response.status === 404) {
          throw new Error("Route introuvable. Vérifie le fichier app/api/events/[id]/participants/route.ts.");
        }
        if (!response.headers.get("content-type")?.includes("application/json")) {
          throw new Error(`Réponse inattendue du serveur (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? "Impossible de charger la liste des participants.");
        }
        if (!controller.signal.aborted) {
          setResult({ offset, participants: data.participants, nextOffset: data.nextOffset });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            offset,
            participants: [],
            nextOffset: null,
            error: error instanceof Error && error.message
              ? error.message
              : "Impossible de charger la liste des participants.",
          });
        }
      }
    }

    void loadParticipants();
    return () => controller.abort();
  }, [endpoint, offset, reload]);

  const page = result?.offset === offset ? result : null;

  async function decide(participant: Participant, action: "confirm" | "reject") {
    if (saving) return;
    if (action === "reject" && !window.confirm(
      `Refuser et supprimer l’inscription de ${participant.full_name} ?`
    )) return;

    setSaving(true);
    setActionError(null);
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: participant.id, action }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Impossible de modifier l’inscription.");
      }

      if (action === "reject") {
        onRegisteredChange(data.registered);
        setResult(null);
        if (page?.participants.length === 1 && offset > 0) {
          setOffset(Math.max(0, offset - 50));
        } else {
          setReload((current) => current + 1);
        }
      } else {
        setResult((current) => current && {
          ...current,
          participants: current.participants.map((row) =>
            row.id === participant.id ? { ...row, confirmed_at: data.confirmedAt } : row
          ),
        });
      }
      onSuccess(action === "reject"
        ? "L’inscription a été refusée et supprimée."
        : "L’inscription a bien été confirmée.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Impossible de modifier l’inscription.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-4 border-b border-[#eadbc9] pb-4">
      <h3 className="mb-2 text-sm font-extrabold">Participants inscrits</h3>
      {!page && <p role="status" className="text-sm">Chargement…</p>}
      {page?.needsLogin && (
        <p role="alert" className="text-sm text-[#bd1117]">
          Connecte-toi à l’administration pour voir les participants.{" "}
          <Link href="/admin/login" className="font-bold underline">Se connecter</Link>
        </p>
      )}
      {actionError && <p role="alert" className="text-sm text-[#bd1117]">{actionError}</p>}
      {page?.error && <p role="alert" className="text-sm text-[#bd1117]">{page.error}</p>}
      {page && !page.error && !page.needsLogin && page.participants.length === 0 && (
        <p className="text-sm text-[#686158]">Aucun participant inscrit.</p>
      )}
      {page && page.participants.length > 0 && (
        <ul className="divide-y divide-[#eadbc9] rounded-xl border border-[#eadbc9]">
          {page.participants.map((participant) => (
            <li key={participant.id} className="space-y-1 p-3 text-sm">
              <p className="font-bold">{participant.full_name}</p>
              <p className="break-all text-[#686158]">{participant.email}</p>
              <p className="text-[#686158]">{participant.phone}</p>
              <p className="text-xs text-[#686158]">
                {participant.created_at ? (
                  <>Inscrit le <time dateTime={participant.created_at}>
                    {participantDate.format(new Date(participant.created_at))}
                  </time></>
                ) : "Date d’inscription indisponible"}
              </p>
              <p className="text-xs font-bold">
                {participant.confirmed_at ? "Confirmé" : "En attente"}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {!participant.confirmed_at && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void decide(participant, "confirm")}
                    className="rounded-lg bg-emerald-100 px-3 py-1.5 font-bold text-emerald-900 disabled:opacity-50"
                  >
                    Confirmer
                  </button>
                )}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void decide(participant, "reject")}
                  className="rounded-lg bg-red-100 px-3 py-1.5 font-bold text-red-900 disabled:opacity-50"
                >
                  Refuser
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {page && (offset > 0 || page.nextOffset !== null) && (
        <div className="mt-3 flex justify-between gap-2 text-sm font-bold text-[#bd1117]">
          {offset > 0 && (
            <button type="button" disabled={saving} onClick={() => setOffset(Math.max(0, offset - 50))}>
              Précédents
            </button>
          )}
          {page.nextOffset !== null && (
            <button type="button" disabled={saving} className="ml-auto" onClick={() => setOffset(page.nextOffset ?? 0)}>
              Suivants
            </button>
          )}
        </div>
      )}
    </section>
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
    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e4ddd4]">
      <div
        className="h-full rounded-full bg-[#e9151d]"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function DateBox({ event }: { event: EventItem }) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl ${eventColor(
        event.color
      )}`}
    >
      <strong className="text-sm font-extrabold leading-none">
        {String(event.day).padStart(2, "0")}
      </strong>
      <span className="mt-0.5 text-[9px] font-bold uppercase">
        {event.month}
      </span>
    </div>
  );
}

function eventColor(color: EventItem["color"]) {
  if (color === "red") return "bg-[#e9151d] text-white";
  if (color === "gold") return "bg-[#f4b335] text-[#3b2a11]";
  if (color === "dark") return "bg-[#30261f] text-white";
  return "bg-[#eadbc9] text-[#3e3026]";
}

function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#f8eee1] px-3 py-1 text-xs font-bold text-[#51473f] ring-1 ring-[#e4d1bb]">
      <GraduationCap size={13} className="text-[#e9151d]" />
      {category}
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Publié: "bg-[#e4f4e8] text-[#24723d]",
    Masqué: "bg-[#fde1df] text-[#bd1117]",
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
  if (status === "Publié") {
    return index % 2 === 0
      ? "bg-[#edf7ee] hover:bg-[#dff0e2]"
      : "bg-[#e6f2e8] hover:bg-[#d9ebdc]";
  }
  return index % 2 === 0
    ? "bg-[#fdebea] hover:bg-[#f8ddda]"
    : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="grid grid-cols-[20px_82px_1fr] items-start gap-2">
      <Icon size={17} className="mt-0.5 text-[#686158]" />
      <span className="text-xs font-semibold text-[#685b51]">{label}</span>
      <strong className="text-xs font-bold text-[#211f1c]">{value}</strong>
    </div>
  );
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

function EventModal({
  draft,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  draft: EventItem;
  saving: boolean;
  onChange: (event: EventItem) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const isoDate = parseDateToIso(draft.date, draft.day, draft.month);
  const { start, end } = parseTimeRange(draft.time);

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    const compressed = await compressImageToDataUrl(file);
    onChange({ ...draft, imageUrl: compressed });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211f1c]/55 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#eadbc9] pb-4">
          <h2 className="text-2xl font-extrabold">
            {!draft.id ? "Créer un événement" : "Modifier l’événement"}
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
          <Field
            label="Titre"
            value={draft.title}
            onChange={(value) => onChange({ ...draft, title: value })}
            wide
          />

          <div className="sm:col-span-2">
            <span className="block text-sm font-bold">Catégorie</span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const active = draft.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onChange({ ...draft, category: cat })}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      active
                        ? "border-[#e9151d] bg-[#e9151d] text-white shadow-sm"
                        : "border-[#e4d1bb] bg-white text-[#211f1c] hover:border-[#e9151d] hover:text-[#e9151d]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2">
            <span className="block text-sm font-bold">Image de l’événement</span>
            <div className="mt-2 rounded-xl border border-dashed border-[#d9c4ad] bg-[#fbf7f0] p-4">
              {draft.imageUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={draft.imageUrl}
                    alt="Aperçu de l’événement"
                    className="h-24 w-36 shrink-0 rounded-xl border border-[#e4d1bb] object-cover"
                  />
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e4d1bb] bg-white px-4 py-2.5 text-xs font-bold hover:border-[#e9151d] hover:text-[#e9151d]">
                      <ImagePlus size={15} />
                      Changer l’image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleFileChange(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => onChange({ ...draft, imageUrl: null })}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#e9151d]/30 bg-white px-3.5 py-2.5 text-xs font-bold text-[#e9151d] hover:bg-[#fdebea]"
                    >
                      <Trash2 size={14} />
                      Retirer
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 py-3 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fbecd5] text-[#a66a08]">
                    <ImagePlus size={20} />
                  </span>
                  <span className="text-xs font-bold text-[#211f1c]">
                    Cliquez pour importer une image
                  </span>
                  <span className="text-[11px] text-[#686158]">
                    PNG, JPG ou WEBP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleFileChange(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          <label className="text-sm font-bold">
            Date (calendrier)
            <input
              type="date"
              value={isoDate}
              onChange={(event) => {
                if (!event.target.value) return;
                const parsed = formatDateFromIso(event.target.value);
                onChange({
                  ...draft,
                  day: parsed.day,
                  month: parsed.month,
                  date: parsed.formatted,
                });
              }}
              className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm font-bold">
              Début
              <input
                type="time"
                value={start}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    time: formatTimeRange(event.target.value || "09:00", end),
                  })
                }
                className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-2.5 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
              />
            </label>
            <label className="text-sm font-bold">
              Fin
              <input
                type="time"
                value={end}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    time: formatTimeRange(start, event.target.value || "12:00"),
                  })
                }
                className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-2.5 font-normal outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
              />
            </label>
          </div>

          <Field
            label="Lieu"
            value={draft.place}
            onChange={(value) => onChange({ ...draft, place: value })}
          />
          <Field
            label="Intervenant"
            value={draft.speaker}
            onChange={(value) => onChange({ ...draft, speaker: value })}
          />
          <Field
            label="Capacité"
            type="number"
            value={String(draft.capacity)}
            onChange={(value) =>
              onChange({ ...draft, capacity: Math.max(1, Number(value) || 1) })
            }
          />
          <Field
            label="Tarif"
            value={draft.price}
            onChange={(value) => onChange({ ...draft, price: value })}
          />
          <ModalSelect
            label="Catégorie"
            value={draft.category}
            options={CATEGORIES}
            onChange={(value) =>
              onChange({ ...draft, category: value as Category })
            }
          />
          <ModalSelect
            label="Publication"
            value={draft.status}
            options={["Publié", "Masqué"]}
            onChange={(value) =>
              onChange({ ...draft, status: value as Status })
            }
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-5 py-3 text-sm font-bold hover:bg-[#f2e6d7] disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="inline-flex items-center gap-2 rounded-xl bg-[#e9151d] px-5 py-3 text-sm font-bold text-white hover:bg-[#bd1117] disabled:opacity-50"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  wide?: boolean;
}) {
  return (
    <label className={`text-sm font-bold ${wide ? "sm:col-span-2" : ""}`}>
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

function ModalSelect({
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
    <label className="text-sm font-bold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-xl border border-[#e4d1bb] bg-white px-3 font-normal outline-none focus:border-[#e9151d]"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}