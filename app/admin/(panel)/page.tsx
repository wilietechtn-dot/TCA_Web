"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  FolderOpen,
  Mail,
  MapPin,
  MoreHorizontal,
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

type RegistrationStatus = "Confirmée" | "En attente" | "À contacter";

type Registration = {
  id: number;
  name: string;
  course: string;
  format: string;
  date: string;
  status: RegistrationStatus;
};

const statistics = [
  { label: "Total inscriptions", value: "1 248", description: "+12% par rapport au mois dernier", icon: Users, tone: "red" },
  { label: "Nouvelles demandes", value: "38", description: "Cette semaine", icon: FileText, tone: "beige" },
  { label: "Dossiers en cours", value: "64", description: "+8% par rapport au mois dernier", icon: FolderOpen, tone: "beige" },
  { label: "Messages non lus", value: "12", description: "+3 depuis hier", icon: Mail, tone: "pink" },
];

const evolutionData = [
  { month: "Jan", inscriptions: 35, demandes: 10 },
  { month: "Fév", inscriptions: 44, demandes: 16 },
  { month: "Mar", inscriptions: 53, demandes: 22 },
  { month: "Avr", inscriptions: 65, demandes: 18 },
  { month: "Mai", inscriptions: 83, demandes: 17 },
  { month: "Juin", inscriptions: 101, demandes: 27 },
  { month: "Juil", inscriptions: 109, demandes: 36 },
  { month: "Août", inscriptions: 127, demandes: 33 },
  { month: "Sep", inscriptions: 153, demandes: 47 },
  { month: "Oct", inscriptions: 181, demandes: 47 },
  { month: "Nov", inscriptions: 153, demandes: 41 },
  { month: "Déc", inscriptions: 134, demandes: 35 },
];

const levelsData = [
  { name: "A1", value: 351, percentage: 28, color: "#df171d" },
  { name: "A2", value: 325, percentage: 26, color: "#4a382e" },
  { name: "B1", value: 349, percentage: 28, color: "#e7aa18" },
  { name: "B2", value: 223, percentage: 18, color: "#e6d8c7" },
];

const initialRegistrations: Registration[] = [
  { id: 1, name: "Emma Ben Ali", course: "Allemand A1.1", format: "Présentiel", date: "12 déc. 2024", status: "Confirmée" },
  { id: 2, name: "Youssef Kchouk", course: "Allemand A2.1", format: "En ligne", date: "11 déc. 2024", status: "En attente" },
  { id: 3, name: "Sarra Mansouri", course: "Allemand B1.1", format: "Hybride", date: "10 déc. 2024", status: "Confirmée" },
  { id: 4, name: "Amine Haddad", course: "Allemand A1.2", format: "Présentiel", date: "9 déc. 2024", status: "À contacter" },
  { id: 5, name: "Nour Chabane", course: "Allemand B2.1", format: "En ligne", date: "8 déc. 2024", status: "Confirmée" },
  { id: 6, name: "Karim Trabelsi", course: "Allemand A2.2", format: "Hybride", date: "7 déc. 2024", status: "En attente" },
];

const events = [
  { day: "14", month: "DÉC.", title: "Initiation aux premiers secours", time: "15h00 – 17h00", location: "TCA Tunis", registrations: 10 },
  { day: "18", month: "DÉC.", title: "Séance d’information Ausbildung", time: "10h00 – 12h00", location: "En ligne", registrations: 24 },
  { day: "22", month: "DÉC.", title: "Atelier : Préparer son dossier de visa", time: "14h00 – 16h00", location: "TCA Tunis", registrations: 18 },
];

const dossiers = [
  { name: "Rania Boughanmi", project: "Ausbildung", progress: 70, status: "En cours" },
  { name: "Omar Jelassi", project: "Études", progress: 40, status: "À compléter" },
  { name: "Lina Khemiri", project: "Visa étudiant", progress: 90, status: "Presque prêt" },
];

export default function AdminDashboardPage() {
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [openedAction, setOpenedAction] = useState<number | null>(null);

  function changeStatus(id: number, status: RegistrationStatus) {
    setRegistrations((current) =>
      current.map((registration) =>
        registration.id === id ? { ...registration, status } : registration,
      ),
    );
    setOpenedAction(null);
  }

  return (
    <div className="min-h-screen bg-[#f6f1e9] text-[#211f1c] [font-family:Arial,Helvetica,sans-serif]">
      <header className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Tableau de bord</h1>
          <p className="mt-1 text-sm text-[#686158] sm:text-base">Bienvenue, voici l’activité de votre centre.</p>
        </div>

        <div className="flex items-center justify-end gap-3">
          <label className="relative hidden w-[260px] md:block">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#81786f]" />
            <input type="search" placeholder="Rechercher..." className="h-12 w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] pl-11 pr-4 text-sm outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10" />
          </label>
          <button type="button" className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-[#e6d8c7] bg-[#fffdf8]" aria-label="Notifications">
            <Bell size={21} />
            <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#df171d] px-1 text-xs font-bold text-white">3</span>
          </button>
          <button type="button" className="flex h-12 items-center gap-3 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-3 sm:px-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#efe4d5] text-sm font-bold">AT</span>
            <span className="hidden text-sm font-bold sm:block">Admin TCA</span>
            <ChevronDown size={16} />
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;
          const iconStyle = stat.tone === "red" ? "bg-[#df171d] text-white" : stat.tone === "pink" ? "bg-[#f9dddd] text-[#df171d]" : "bg-[#faeedb] text-[#6b431d]";
          return (
            <article key={stat.label} className="flex min-h-32 items-center gap-5 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
              <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${iconStyle}`}><Icon size={30} /></div>
              <div>
                <p className="text-sm font-bold">{stat.label}</p>
                <p className="mt-1 text-3xl font-extrabold leading-none">{stat.value}</p>
                <p className="mt-2 text-xs leading-5 text-[#686158]">{stat.description}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="mt-5 grid gap-5 2xl:grid-cols-[1.65fr_1fr]">
        <article className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-xl font-extrabold"><TrendingUp size={23} className="text-[#df171d]" />Évolution des inscriptions</h2>
            <div className="flex items-center gap-4 text-xs text-[#686158]"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#df171d]" />Inscriptions</span><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#e7aa18]" />Nouvelles demandes</span></div>
          </div>
          <div className="mt-5 h-[275px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={evolutionData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid vertical={false} stroke="#eadfd2" strokeDasharray="3 3" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#686158", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#686158", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#fffdf8", border: "1px solid #e6d8c7", borderRadius: 12 }} />
                <Bar dataKey="inscriptions" fill="#df171d" radius={[5, 5, 0, 0]} maxBarSize={42} />
                <Line type="monotone" dataKey="demandes" stroke="#e7aa18" strokeWidth={3} dot={{ r: 4, fill: "#e7aa18", stroke: "#fffdf8", strokeWidth: 2 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
          <h2 className="text-xl font-extrabold">Répartition par niveau</h2>
          <div className="mt-3 grid items-center gap-4 sm:grid-cols-[1fr_175px] 2xl:grid-cols-1">
            <div className="relative h-[230px]">
              <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={levelsData} dataKey="value" innerRadius={62} outerRadius={98} paddingAngle={1} stroke="#fffdf8" strokeWidth={2}>{levelsData.map((level) => <Cell key={level.name} fill={level.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><strong className="text-2xl">1 248</strong><span className="text-xs text-[#686158]">inscriptions</span></div>
            </div>
            <div className="space-y-4">{levelsData.map((level) => <div key={level.name} className="flex items-center justify-between gap-4"><span className="flex items-center gap-2 text-sm font-bold"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: level.color }} />{level.name}</span><span className="text-sm"><strong>{level.percentage}%</strong> <span className="text-[#686158]">({level.value})</span></span></div>)}</div>
          </div>
        </article>
      </section>

      <section className="mt-5 grid gap-5 2xl:grid-cols-[1.65fr_1fr]">
        <article className="overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
          <div className="flex items-center justify-between border-b border-[#e6d8c7] px-5 py-4">
            <h2 className="flex items-center gap-3 text-xl font-extrabold"><Users size={23} className="text-[#df171d]" />Inscriptions récentes</h2>
            <Link href="/admin/registrations" className="rounded-lg border border-[#df171d] px-4 py-2 text-xs font-bold text-[#df171d] hover:bg-[#df171d] hover:text-white">Voir toutes</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#f3ece3] text-[#686158]"><tr><th className="px-5 py-3">Nom</th><th className="px-5 py-3">Formation</th><th className="px-5 py-3">Format</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3">Action</th></tr></thead>
              <tbody>
                {registrations.map((registration, index) => (
                  <tr key={registration.id} className="border-t border-[#eee4d8] hover:bg-[#fbf7f0]">
                    <td className="px-5 py-3 font-bold">{registration.name}</td>
                    <td className="px-5 py-3">{registration.course}</td>
                    <td className="px-5 py-3">{registration.format}</td>
                    <td className="px-5 py-3">{registration.date}</td>
                    <td className="px-5 py-3"><StatusBadge status={registration.status} /></td>
                    <td className="relative px-5 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => setOpenedAction((current) => current === registration.id ? null : registration.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-[#efe4d5]"
                        aria-label={`Modifier le statut de ${registration.name}`}
                        aria-expanded={openedAction === registration.id}
                      >
                        <MoreHorizontal size={20} />
                      </button>

                      {openedAction === registration.id && (
                        <div
                          className={`absolute right-5 z-30 w-48 overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-1.5 text-left shadow-[0_14px_35px_rgba(37,31,27,0.18)] ${
                            index >= registrations.length - 2 ? "bottom-11" : "top-11"
                          }`}
                        >
                          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#8b8178]">
                            Modifier le statut
                          </p>
                          <StatusAction
                            label="Confirmée"
                            color="bg-[#29944f]"
                            active={registration.status === "Confirmée"}
                            onClick={() => changeStatus(registration.id, "Confirmée")}
                          />
                          <StatusAction
                            label="En attente"
                            color="bg-[#e7aa18]"
                            active={registration.status === "En attente"}
                            onClick={() => changeStatus(registration.id, "En attente")}
                          />
                          <StatusAction
                            label="À contacter"
                            color="bg-[#df171d]"
                            active={registration.status === "À contacter"}
                            onClick={() => changeStatus(registration.id, "À contacter")}
                          />
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="space-y-5">
          <article className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
            <div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-3 text-xl font-extrabold"><CalendarDays size={22} className="text-[#df171d]" />Prochains événements</h2><Link href="/admin/events" className="rounded-lg bg-[#df171d] px-4 py-2 text-xs font-bold text-white">Ajouter</Link></div>
            <div className="mt-4 divide-y divide-[#e6d8c7]">{events.map((event) => <div key={event.day} className="flex items-center gap-3 py-3"><div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#fbf0e6]"><strong className="text-lg leading-none text-[#df171d]">{event.day}</strong><span className="mt-1 text-[9px] font-bold text-[#686158]">{event.month}</span></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{event.title}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-[#686158]"><span className="flex items-center gap-1"><Clock3 size={13} />{event.time}</span><span className="flex items-center gap-1"><MapPin size={13} />{event.location}</span></div></div><span className="rounded-lg bg-[#f9dddd] px-2.5 py-1 text-xs font-bold text-[#bd1117]">{event.registrations} inscrits</span></div>)}</div>
          </article>

          <article className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-[0_8px_30px_rgba(37,31,27,0.05)]">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-3 text-xl font-extrabold"><FileText size={22} className="text-[#df171d]" />Demandes de dossier</h2><Link href="/admin/dossiers" className="text-xs font-bold text-[#df171d]">Voir toutes</Link></div>
            <div className="mt-4 space-y-4">{dossiers.map((dossier) => <div key={dossier.name} className="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-3 text-xs"><div><p className="font-bold">{dossier.name}</p><p className="mt-1 text-[#686158]">{dossier.project}</p></div><div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e8ded2]"><div className="h-full rounded-full bg-[#df171d]" style={{ width: `${dossier.progress}%` }} /></div><span>{dossier.progress}%</span></div><DossierBadge status={dossier.status} /></div>)}</div>
          </article>
        </div>
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: RegistrationStatus }) {
  const style = status === "Confirmée" ? "bg-[#e4f4e8] text-[#24723d]" : status === "En attente" ? "bg-[#fff1c9] text-[#946b00]" : "bg-[#fde1df] text-[#bd1117]";
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${style}`}><span className="h-2 w-2 rounded-full bg-current" />{status}</span>;
}

function StatusAction({
  label,
  color,
  active,
  onClick,
}: {
  label: RegistrationStatus;
  color: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
        active ? "bg-[#efe4d5]" : "hover:bg-[#fbf7f0]"
      }`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
      {active && <span className="ml-auto text-[#df171d]">✓</span>}
    </button>
  );
}

function DossierBadge({ status }: { status: string }) {
  const style = status === "Presque prêt" ? "bg-[#e4f4e8] text-[#24723d]" : status === "En cours" ? "bg-[#fff1c9] text-[#946b00]" : "bg-[#fde1df] text-[#bd1117]";
  return <span className={`justify-self-end rounded-full px-3 py-1 text-center text-[11px] font-bold ${style}`}>{status}</span>;
}
