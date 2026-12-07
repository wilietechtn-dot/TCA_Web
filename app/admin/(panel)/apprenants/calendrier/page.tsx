"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { card, Feedback, request } from "../candidate-ui";

type Session = {
  id: string;
  candidate_id: string;
  title: string;
  scheduled_at: string;
  candidate_profiles: { full_name: string } | null;
};

const dateKey = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Tunis", dateStyle: "short" });
const time = new Intl.DateTimeFormat("fr-TN", { timeZone: "Africa/Tunis", timeStyle: "short" });
const monthTitle = new Intl.DateTimeFormat("fr", { timeZone: "UTC", month: "long", year: "numeric" });
const weekdayTitle = new Intl.DateTimeFormat("fr", { timeZone: "UTC", weekday: "long" });
const weekdays = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];
const navigationButton = "rounded-xl border border-[#e4d1bb] bg-white p-2 font-bold hover:border-[#bd1117] disabled:opacity-40";

const fullDate = new Intl.DateTimeFormat("fr", { timeZone: "UTC", dateStyle: "full" });
const weekDate = new Intl.DateTimeFormat("fr", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const views = ["Mois", "Semaine", "Jour"] as const;
const firstAllowed = "1900-01-01";
const lastAllowed = "9998-12-31";

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function shiftDay(date: Date, offset: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset));
}

export default function CoachingCalendar() {
  const [selected, setSelected] = useState(() => dateKey.format(new Date()));
  const [view, setView] = useState<(typeof views)[number]>("Mois");
  const [result, setResult] = useState<{ months: string; sessions: Session[]; error: string } | null>(null);
  const date = new Date(`${selected}T00:00:00Z`);
  const month = selected.slice(0, 7);
  const firstDay = new Date(`${month}-01T00:00:00Z`);
  const monthEnd = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  const monday = shiftDay(date, -((date.getUTCDay() + 6) % 7));
  const sunday = shiftDay(monday, 6);
  const start = view === "Mois" ? firstDay : view === "Semaine" ? monday : date;
  const end = view === "Mois" ? monthEnd : view === "Semaine" ? sunday : date;
  const keys = [];
  for (let cursor = start; cursor <= end; cursor = shiftDay(cursor, 1)) {
    keys.push(dayKey(cursor));
  }
  const months = [...new Set(keys.filter((key) => key >= firstAllowed && key <= lastAllowed)
    .map((key) => key.slice(0, 7)))].join(",");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(months.split(",").map((month) =>
      request(`/api/admin/espace-candidat/coaching?month=${month}`, { signal: controller.signal })
    )).then((responses) => {
      if (!controller.signal.aborted) {
        setResult({ months, sessions: responses.flatMap(({ sessions }) => sessions), error: "" });
      }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setResult({ months, sessions: [], error: cause instanceof Error ? cause.message : "Chargement impossible." });
      }
    });
    return () => controller.abort();
  }, [months]);

  const current = result?.months === months ? result : null;
  const sessionsByDay = new Map<string, Session[]>();
  for (const session of current?.sessions ?? []) {
    const key = dateKey.format(new Date(session.scheduled_at));
    const daySessions = sessionsByDay.get(key) ?? [];
    daySessions.push(session);
    sessionsByDay.set(key, daySessions);
  }
  const empty = current && !current.error && !keys.some((key) => sessionsByDay.has(key));
  const heading = view === "Mois" ? monthTitle.format(firstDay)
    : view === "Semaine" ? weekDate.formatRange(monday, sunday) : fullDate.format(date);
  const padding = view === "Mois" ? (firstDay.getUTCDay() + 6) % 7 : 0;
  const today = dateKey.format(new Date());

  function adjacent(offset: number) {
    if (view !== "Mois") return dayKey(shiftDay(date, offset * (view === "Semaine" ? 7 : 1)));
    const adjacentMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
    const lastDay = new Date(Date.UTC(adjacentMonth.getUTCFullYear(), adjacentMonth.getUTCMonth() + 1, 0));
    return dayKey(shiftDay(adjacentMonth, Math.min(date.getUTCDate(), lastDay.getUTCDate()) - 1));
  }

  return (
    <div className="min-h-screen space-y-4 bg-[#f4eee5] text-[#211f1c]">
      <Link href="/admin/apprenants" className="inline-flex items-center gap-2 py-2 text-sm font-bold text-[#9f1118] hover:underline">
        <ArrowLeft size={17} aria-hidden="true" /> Retour aux candidats
      </Link>
      <section className={`overflow-hidden ${card}`} aria-labelledby="calendar-title">
        <header className="flex items-center gap-3 border-b border-[#eadbc9] bg-[#fffaf4] p-5 sm:p-7">
          <CalendarDays className="shrink-0 text-[#df171d]" aria-hidden="true" />
          <div>
            <h1 id="calendar-title" className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">Calendrier de coaching</h1>
            <p className="text-sm text-[#686158]">Heure de Tunis</p>
          </div>
        </header>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold capitalize" aria-live="polite">{heading}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button className={navigationButton} type="button" aria-label="Période précédente" disabled={adjacent(-1) < firstAllowed} onClick={() => setSelected(adjacent(-1))}><ChevronLeft size={18} /></button>
              <button className={`${navigationButton} text-sm`} type="button" onClick={() => setSelected(today)}>Aujourd’hui</button>
              <button className={navigationButton} type="button" aria-label="Période suivante" disabled={adjacent(1) > lastAllowed} onClick={() => setSelected(adjacent(1))}><ChevronRight size={18} /></button>
              <input type="date" aria-label="Aller à une date" value={selected} min={firstAllowed} max={lastAllowed}
                className={`${navigationButton} text-sm`} onChange={(event) => {
                  const value = event.target.value;
                  if (value >= firstAllowed && value <= lastAllowed) setSelected(value);
                }} />
            </div>
          </div>
          <div role="group" aria-label="Vue du calendrier" className="flex flex-wrap gap-2">
            {views.map((option) => (
              <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}
                className={`rounded-xl border px-4 py-2 text-sm font-bold ${view === option ? "border-[#df171d] bg-[#df171d] text-white" : "border-[#e4d1bb] bg-white hover:border-[#bd1117]"}`}>
                {option}
              </button>
            ))}
          </div>
          {!current && <p role="status" className="text-sm">Chargement des séances…</p>}
          <Feedback error={current?.error ?? ""} success="" />
          {empty && <p className="text-sm text-[#686158]">Aucune séance pour cette période.</p>}
          <div className={`grid gap-2 ${view === "Jour" ? "" : "lg:grid-cols-7"}`}>
            {view !== "Jour" && weekdays.map((day) => <div key={day} className="hidden px-2 text-xs font-bold text-[#686158] lg:block">{day}</div>)}
            {Array.from({ length: padding }, (_, index) => <div key={`blank-${index}`} aria-hidden="true" className="hidden lg:block" />)}
            {keys.map((key) => {
              const day = Number(key.slice(8));
              const sessions = sessionsByDay.get(key) ?? [];
              return (
                <div key={key} className={`min-w-0 rounded-xl border p-2 ${key === today ? "border-[#e7aa18] bg-[#fff4da]" : "border-[#eadbc9] bg-[#fbf4ea]"} ${view === "Jour" ? (sessions.length ? "" : "hidden") : "lg:min-h-24"} ${view === "Mois" && !sessions.length ? "hidden lg:block" : ""}`}>
                  {view !== "Jour" && (
                    <button type="button" className="rounded px-1 text-left text-xs font-bold capitalize text-[#51473f] hover:underline"
                      aria-label={`Afficher le ${fullDate.format(new Date(`${key}T00:00:00Z`))}`}
                      disabled={key < firstAllowed || key > lastAllowed}
                      onClick={() => { setSelected(key); setView("Jour"); }}>
                      <span className="lg:hidden">{weekdayTitle.format(new Date(`${key}T00:00:00Z`))} </span>{day}
                    </button>
                  )}
                  <ul className="mt-1 space-y-1">
                    {sessions.map((session) => (
                      <li key={session.id}>
                        <Link href={`/admin/apprenants/${encodeURIComponent(session.candidate_id)}?onglet=coaching`} className={`block break-words rounded-lg border border-[#eadbc9] bg-[#fffaf4] hover:border-[#bd1117] ${view === "Jour" ? "p-3 text-sm" : "p-2 text-xs"}`}>
                          <time dateTime={session.scheduled_at} className="font-extrabold text-[#9f1118]">{time.format(new Date(session.scheduled_at))}</time>
                          <span className="block font-bold">{session.title}</span>
                          <span className="block text-[#686158]">{session.candidate_profiles?.full_name ?? "Fiche candidat"}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
