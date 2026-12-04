"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CalendarDays,
  FileText,
  FolderOpen,
  Loader2,
  Mail,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const LEVEL_COLORS = {
  A1: "#e9151d",
  A2: "#4a382e",
  B1: "#f4b335",
  B2: "#e4d1bb",
  C1: "#7c3aed",
} as const;

type Level = keyof typeof LEVEL_COLORS;

type RegistrationStatus = "Confirmée" | "En attente" | "À contacter";
type ConsultationStatus =
  | "Confirmée"
  | "En attente"
  | "À contacter"
  | "Refusée";

type Registration = {
  id: string;
  name: string;
  initials: string;
  course: string;
  level: Level;
  format: string;
  date: string;
  rawDate: string;
  status: RegistrationStatus;
};

type DossierItem = {
  id: string;
  name: string;
  project: string;
  progress: number;
  status: string;
};

type ConsultationSummary = {
  id: string;
  reference: string;
  candidateName: string;
  course: string;
  dateLabel: string;
  timeLabel: string;
  status: ConsultationStatus;
};

type DashboardEvent = {
  id: string | number;
  title?: string | null;
  date?: string | null;
  category?: string | null;
  status?: string | null;
  registered?: number | null;
  capacity?: number | null;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function extractLevel(course: string, rawLevel?: unknown): Level {
  const levelPattern = /\b(A[12]|B[12]|C1)\b/i;
  const match = String(rawLevel ?? "").match(levelPattern) ?? course.match(levelPattern);
  return (match?.[1].toUpperCase() as Level | undefined) ?? "A1";
}

function normalizeConsultationStatus(raw: unknown): ConsultationStatus {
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

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseRegistrationDayKey(rawValue: string): string | null {
  if (!rawValue) return null;
  const isoMatch = rawValue.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  const parsed = new Date(rawValue);
  if (!Number.isNaN(parsed.getTime())) {
    return toDayKey(parsed);
  }
  return null;
}

export default function AdminDashboardPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [dossiers, setDossiers] = useState<DossierItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationSummary[]>([]);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        const [regsRes, dossiersRes, msgsRes, consRes] = await Promise.all([
          fetch("/api/registrations", { cache: "no-store" }),
          fetch("/api/dossiers", { cache: "no-store" }).catch(() => null),
          fetch("/api/messages", { cache: "no-store" }).catch(() => null),
          fetch("/api/consultations", { cache: "no-store" }).catch(() => null),
        ]);

        if (regsRes.ok) {
          const regsData = await regsRes.json();
          const list = Array.isArray(regsData.registrations)
            ? regsData.registrations
            : [];
          setRegistrations(
            list.map((row: Record<string, unknown>) => {
              const name = String(row.name ?? row.candidate_name ?? "Candidat");
              const course = String(row.course ?? "Allemand A1.1");
              const rawStatus = String(row.status ?? "En attente");
              const status: RegistrationStatus =
                rawStatus === "Confirmée" || rawStatus === "À contacter"
                  ? rawStatus
                  : "En attente";

              return {
                id: String(row.id ?? ""),
                name,
                initials: String(row.initials ?? getInitials(name)),
                course,
                level: extractLevel(course, row.level),
                format: String(row.format ?? "Présentiel"),
                date: String(row.date_label ?? row.date ?? ""),
                rawDate: String(
                  row.created_at ?? row.date ?? row.date_label ?? ""
                ),
                status,
              };
            })
          );
        }

        if (dossiersRes && dossiersRes.ok) {
          const dossiersData = await dossiersRes.json();
          if (Array.isArray(dossiersData.dossiers)) {
            setDossiers(
              dossiersData.dossiers
                .slice(0, 4)
                .map((d: Record<string, unknown>) => ({
                  id: String(d.id ?? ""),
                  name: String(d.name ?? d.candidate_name ?? "Candidat"),
                  project: String(d.project ?? d.type ?? "Ausbildung"),
                  progress: Number(d.progress ?? 50),
                  status: String(d.status ?? "En cours"),
                }))
            );
          }
        }

        if (msgsRes && msgsRes.ok) {
          const msgsData = await msgsRes.json();
          if (Array.isArray(msgsData.messages)) {
            setUnreadMessagesCount(
              msgsData.messages.filter(
                (m: { unread?: boolean }) => Boolean(m.unread)
              ).length
            );
          }
        }

        if (consRes && consRes.ok) {
          const consData = await consRes.json();
          const list = Array.isArray(consData.consultations)
            ? consData.consultations
            : [];
          setConsultations(
            list.slice(0, 4).map((c: Record<string, unknown>) => ({
              id: String(c.id ?? ""),
              reference: String(c.reference ?? "CONS-000"),
              candidateName: String(
                c.candidate_name ?? c.candidateName ?? "Candidat"
              ),
              course: String(c.course ?? "Orientation Allemand A1"),
              dateLabel: String(c.date_label ?? c.date ?? "Aujourd’hui"),
              timeLabel: String(c.time_label ?? c.time ?? "À planifier"),
              status: normalizeConsultationStatus(c.status),
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const evolutionByDay = useMemo(() => {
    const daysCount = 14;
    const now = new Date();
    const buckets: Array<{
      key: string;
      day: string;
      inscriptions: number;
      demandes: number;
    }> = [];

    for (let offset = daysCount - 1; offset >= 0; offset -= 1) {
      const date = new Date(now);
      date.setDate(now.getDate() - offset);
      const label = date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
      });
      buckets.push({
        key: toDayKey(date),
        day: label,
        inscriptions: 0,
        demandes: 0,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]));

    registrations.forEach((reg) => {
      const dayKey = parseRegistrationDayKey(reg.rawDate);
      if (!dayKey) return;
      const target = bucketMap.get(dayKey);
      if (!target) return;
      target.inscriptions += 1;
      if (reg.status === "En attente") {
        target.demandes += 1;
      }
    });

    return buckets.map(({ day, inscriptions, demandes }) => ({
      day,
      inscriptions,
      demandes,
    }));
  }, [registrations]);

  const statistics = useMemo(() => {
    const pendingCount = registrations.filter(
      (r) => r.status === "En attente"
    ).length;

    return [
      {
        label: "Total inscriptions",
        value: String(registrations.length),
        description: "Inscriptions enregistrées",
        icon: Users,
        tone: "red" as const,
      },
      {
        label: "Nouvelles demandes",
        value: String(pendingCount),
        description: "En attente de confirmation",
        icon: FileText,
        tone: "gold" as const,
      },
      {
        label: "Dossiers en cours",
        value: String(dossiers.length),
        description: "Suivi administratif actif",
        icon: FolderOpen,
        tone: "green" as const,
      },
      {
        label: "Messages non lus",
        value: String(unreadMessagesCount),
        description: "Boîte de réception",
        icon: Mail,
        tone: "pink" as const,
      },
    ];
  }, [registrations, dossiers.length, unreadMessagesCount]);

  const levelsData = useMemo(() => {
    const total = registrations.length;
    const counts: Record<Level, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
    for (const registration of registrations) {
      counts[registration.level] += 1;
    }

    return (Object.keys(LEVEL_COLORS) as Level[]).map((name) => ({
      name,
      value: counts[name],
      percentage: total === 0 ? 0 : Math.round((counts[name] / total) * 100),
      color: LEVEL_COLORS[name],
    }));
  }, [registrations]);

  const visibleRegistrations = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? registrations.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.course.toLowerCase().includes(q) ||
            item.level.toLowerCase() === q ||
            item.format.toLowerCase().includes(q)
        )
      : registrations;

    return list.slice(0, 6);
  }, [registrations, search]);

  return (
    <div className="min-h-screen bg-[#f4eee5] text-[#211f1c]">
      {/* ================= EN-TÊTE ================= */}
      <header className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-base text-[#686158]">
            Bienvenue, voici l’activité de votre centre.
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
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="h-12 w-full rounded-xl border border-[#e4d1bb] bg-[#fffaf4] pl-11 pr-4 text-sm outline-none focus:border-[#e9151d] focus:ring-4 focus:ring-[#e9151d]/10"
            />
          </label>
        </div>
      </header>

      {/* ================= CARTES KPI ================= */}
      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;
          const iconStyle =
            stat.tone === "red"
              ? "bg-[#e9151d] text-white"
              : stat.tone === "gold"
              ? "bg-[#fbecd5] text-[#704419]"
              : stat.tone === "green"
              ? "bg-[#e4f3df] text-[#267329]"
              : "bg-[#f7d8da] text-[#e9151d]";

          return (
            <article
              key={stat.label}
              className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_28px_rgba(73,54,41,.07)]"
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconStyle}`}
              >
                <Icon size={26} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#211f1c]">{stat.label}</p>
                <p className="mt-1 text-3xl font-extrabold leading-none">
                  {loading ? "—" : stat.value}
                </p>
                <p className="mt-2 text-xs text-[#685b51]">
                  {stat.description}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* ================= GRAPHIQUES ================= */}
      <section className="mt-4 grid gap-4 2xl:grid-cols-[1.65fr_1fr]">
        <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-xl font-extrabold">
              <TrendingUp size={22} className="text-[#e9151d]" />
              Évolution des inscriptions (par jour)
            </h2>
            <div className="flex items-center gap-4 text-xs text-[#686158]">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e9151d]" />
                Inscriptions
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#f4b335]" />
                Nouvelles demandes
              </span>
            </div>
          </div>

          <div className="mt-5 h-[275px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={evolutionByDay}
                margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#eadbc9"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#686158", fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#686158", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ stroke: "#d4cbc2", strokeWidth: 1 }}
                  contentStyle={{
                    background: "#fffaf4",
                    border: "1px solid #e4d1bb",
                    borderRadius: 12,
                  }}
                />
                <Bar
                  name="inscriptions"
                  dataKey="inscriptions"
                  fill="#e9151d"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />
                <Line
                  name="demandes"
                  type="monotone"
                  dataKey="demandes"
                  stroke="#f4b335"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#f4b335",
                    stroke: "#fffaf4",
                    strokeWidth: 2,
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <h2 className="text-xl font-extrabold">Répartition par niveau</h2>
          <div className="mt-3 grid items-center gap-4 sm:grid-cols-[1fr_175px] 2xl:grid-cols-1">
            <div className="relative h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      registrations.length > 0
                        ? levelsData
                        : [
                            {
                              name: "Aucune",
                              value: 1,
                              percentage: 0,
                              color: "#eadbc9",
                            },
                          ]
                    }
                    dataKey="value"
                    innerRadius={62}
                    outerRadius={98}
                    paddingAngle={1}
                    stroke="#fffaf4"
                    strokeWidth={2}
                  >
                    {(registrations.length > 0
                      ? levelsData
                      : [
                          {
                            name: "Aucune",
                            value: 1,
                            percentage: 0,
                            color: "#eadbc9",
                          },
                        ]
                    ).map((level) => (
                      <Cell key={level.name} fill={level.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-2xl font-extrabold">
                  {registrations.length}
                </strong>
                <span className="text-xs text-[#686158]">inscriptions</span>
              </div>
            </div>

            <div className="space-y-4">
              {levelsData.map((level) => (
                <div
                  key={level.name}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: level.color }}
                    />
                    {level.name}
                  </span>
                  <span className="text-sm">
                    <strong>{level.percentage}%</strong>{" "}
                    <span className="text-[#686158]">({level.value})</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* ================= INSCRIPTIONS + WIDGETS LATÉRAUX ================= */}
      <section className="mt-4 grid gap-4 2xl:grid-cols-[1.65fr_1fr]">
        <article className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_10px_30px_rgba(77,55,36,.06)]">
          <div className="flex items-center justify-between border-b border-[#e6d8c7] px-5 py-4">
            <h2 className="flex items-center gap-3 text-xl font-extrabold">
              <Users size={22} className="text-[#e9151d]" />
              Inscriptions récentes
            </h2>
            <Link
              href="/admin/registrations"
              className="rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d] transition hover:bg-[#df171d] hover:text-white"
            >
              Voir toutes
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-[#686158]">
              <Loader2 className="animate-spin text-[#df171d]" size={19} />
              Chargement des inscriptions...
            </div>
          ) : (
            <div className="overflow-x-auto px-2 pb-2 pt-2">
              <table className="w-full min-w-[740px] table-fixed text-left text-sm xl:min-w-0">
                <thead className="bg-[#f2e6d7] text-[#51473f]">
                  <tr>
                    <th className="w-[26%] rounded-l-xl px-3 py-2.5">Nom</th>
                    <th className="w-[23%] px-3 py-2.5">Formation</th>
                    <th className="w-[15%] px-3 py-2.5">Format</th>
                    <th className="w-[16%] px-3 py-2.5">Date</th>
                    <th className="w-[20%] rounded-r-xl px-3 py-2.5">Statut</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleRegistrations.map((registration, index) => (
                    <tr
                      key={registration.id}
                      className={`border-b border-[#dfcebb] transition ${getRowColor(
                        registration.status,
                        index
                      )}`}
                    >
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
                      <td className="truncate px-3 py-3">
                        {registration.course}
                      </td>
                      <td className="truncate px-3 py-3">
                        {registration.format}
                      </td>
                      <td className="truncate px-3 py-3">
                        {registration.date}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={registration.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {visibleRegistrations.length === 0 && (
                <div className="py-10 text-center text-sm text-[#686158]">
                  Aucune inscription récente.
                </div>
              )}
            </div>
          )}
        </article>

        <div className="space-y-4">
          <EventsOverview />

          <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-3 text-xl font-extrabold">
                <CalendarClock size={22} className="text-[#e9151d]" />
                Consultations récentes
              </h2>
              <Link
                href="/admin/consultations"
                className="rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d] transition hover:bg-[#df171d] hover:text-white"
              >
                Voir toutes
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#eadbc9]">
              {consultations.length === 0 ? (
                <p className="py-4 text-xs text-[#686158]">
                  Aucune consultation enregistrée pour le moment.
                </p>
              ) : (
                consultations.map((consultation) => (
                  <div
                    key={consultation.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {consultation.candidateName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#686158]">
                        {consultation.course} · {consultation.dateLabel} (
                        {consultation.timeLabel})
                      </p>
                    </div>
                    <ConsultationBadge status={consultation.status} />
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-3 text-xl font-extrabold">
                <FileText size={22} className="text-[#e9151d]" />
                Demandes de dossier
              </h2>
              <Link
                href="/admin/dossiers"
                className="text-xs font-bold text-[#df171d] hover:underline"
              >
                Voir toutes
              </Link>
            </div>

            <div className="mt-4 space-y-4">
              {dossiers.length === 0 ? (
                <p className="text-xs text-[#686158]">
                  Aucun dossier enregistré pour le moment.
                </p>
              ) : (
                dossiers.map((dossier) => (
                  <div
                    key={dossier.id}
                    className="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold">{dossier.name}</p>
                      <p className="mt-1 text-[#686158]">{dossier.project}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e4ddd4]">
                        <div
                          className="h-full rounded-full bg-[#e9151d]"
                          style={{ width: `${dossier.progress}%` }}
                        />
                      </div>
                      <span className="font-bold">{dossier.progress}%</span>
                    </div>
                    <DossierBadge status={dossier.status} />
                  </div>
                ))
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

function EventsOverview() {
  const [events, setEvents] = useState<DashboardEvent[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        const response = await fetch("/api/events", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.events)) throw new Error();
        if (!controller.signal.aborted) setEvents(data.events);
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      }
    }

    void loadEvents();
    return () => controller.abort();
  }, []);

  return (
    <article className="rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5 shadow-[0_10px_30px_rgba(77,55,36,.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-extrabold">
          <CalendarDays size={22} className="text-[#e9151d]" />
          Événements
        </h2>
        <Link
          href="/admin/events"
          className="rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d] transition hover:bg-[#df171d] hover:text-white"
        >
          Gérer les événements
        </Link>
      </div>

      {loadError && (
        <p role="alert" className="mt-4 text-sm text-[#bd1117]">
          Impossible de charger les événements.
        </p>
      )}
      {!events && !loadError && (
        <p role="status" className="mt-4 text-sm text-[#686158]">Chargement des événements…</p>
      )}
      {events?.length === 0 && (
        <p className="mt-4 text-sm text-[#686158]">Aucun événement enregistré.</p>
      )}
      {events && events.length > 0 && (
        <ul className="mt-4 max-h-80 divide-y divide-[#eadbc9] overflow-y-auto">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-bold">{event.title || "Événement"}</p>
                <p className="mt-0.5 text-xs text-[#686158]">
                  {[event.date, event.category, event.status].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="shrink-0 text-xs font-bold text-[#51473f]">
                {event.registered ?? 0}
                {event.capacity && event.capacity > 0 ? ` / ${event.capacity}` : ""}
                {" inscrits"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function StatusBadge({ status }: { status: RegistrationStatus }) {
  const style =
    status === "Confirmée"
      ? "bg-[#e4f4e8] text-[#24723d]"
      : status === "En attente"
      ? "bg-[#fff1c9] text-[#946b00]"
      : "bg-[#fde1df] text-[#bd1117]";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${style}`}
    >
      {status}
    </span>
  );
}

function ConsultationBadge({ status }: { status: ConsultationStatus }) {
  const style =
    status === "Confirmée"
      ? "bg-[#e4f4e8] text-[#24723d]"
      : status === "En attente"
      ? "bg-[#fff1c9] text-[#946b00]"
      : status === "À contacter"
      ? "bg-[#fde1df] text-[#bd1117]"
      : "bg-[#ebe7e2] text-[#686158]";

  return (
    <span
      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${style}`}
    >
      {status}
    </span>
  );
}

function getRowColor(status: RegistrationStatus, index: number) {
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

  return index % 2 === 0
    ? "bg-[#fdebea] hover:bg-[#f8ddda]"
    : "bg-[#f8e2df] hover:bg-[#f2d4d0]";
}

function getAvatarColor(status: RegistrationStatus) {
  if (status === "Confirmée") return "bg-[#cfe9d4] text-[#24723d]";
  if (status === "En attente") return "bg-[#f7dfa3] text-[#815b00]";
  return "bg-[#f4c9c5] text-[#a91218]";
}

function DossierBadge({ status }: { status: string }) {
  const style =
    status === "Presque prêt"
      ? "bg-[#e4f4e8] text-[#24723d]"
      : status === "En cours"
      ? "bg-[#fff1c9] text-[#946b00]"
      : "bg-[#fde1df] text-[#bd1117]";

  return (
    <span
      className={`justify-self-end whitespace-nowrap rounded-full px-3 py-1 text-center text-[11px] font-bold ${style}`}
    >
      {status}
    </span>
  );
}