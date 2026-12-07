"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Ban, CalendarDays, Loader2, Search, ShieldCheck, Users } from "lucide-react";
import { card, endpoint, Feedback, initials, post, request, StatusBadge, type ManagedCandidate } from "./candidate-ui";

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<ManagedCandidate[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [workingId, setWorkingId] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    const legacyId = new URLSearchParams(window.location.search).get("candidat");
    if (legacyId) {
      router.replace(`/admin/apprenants/${encodeURIComponent(legacyId)}`);
      return;
    }

    const controller = new AbortController();
    request(endpoint, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) {
        setCandidates(data.candidates);
      }
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause.message);
    });
    return () => controller.abort();
  }, [router]);

  const query = search.trim().toLocaleLowerCase("fr");
  const visibleCandidates = candidates?.filter((item) =>
    (status === "all" || item.suspended === (status === "suspended")) &&
    [item.full_name, item.email, item.phone, item.city].some((value) =>
      value.toLocaleLowerCase("fr").includes(query)
    )
  );

  async function toggleSuspension(item: ManagedCandidate) {
    if (workingId) return;
    if (!item.suspended && !window.confirm(`Suspendre l’accès de ${item.full_name} ?`)) return;

    setWorkingId(item.id);
    setSuccess("");
    setError("");
    try {
      const result = await post({
        action: item.suspended ? "unban" : "ban",
        candidateId: item.id,
      });
      if (typeof result.suspended !== "boolean") throw new Error("Statut du compte indisponible.");
      setCandidates((current) => current?.map((row) =>
        row.id === item.id ? { ...row, suspended: result.suspended } : row
      ) ?? null);
      setSuccess(result.suspended ? "Le compte a été suspendu." : "Le compte a été réactivé.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de modifier l’accès au compte.");
    } finally {
      setWorkingId("");
    }
  }

  const suspendedCount = candidates?.filter((item) => item.suspended).length ?? 0;

  return (
    <div className="min-h-screen space-y-4 bg-[#f4eee5] text-[#211f1c]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">Gestion des candidats</h1>
          <p className="mt-1 text-sm text-[#686158]">Gère les accès, les documents, les séances et les notes des candidats.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/apprenants/calendrier" className="inline-flex items-center gap-2 rounded-xl bg-[#df171d] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(223,23,29,.2)] hover:bg-[#bd1117]">
            <CalendarDays size={17} aria-hidden="true" /> Calendrier de coaching
          </Link>
          <Link href="/admin/consultations" className="inline-flex items-center gap-2 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-4 py-2.5 text-sm font-bold hover:border-[#bd1117]">
            Voir les consultations <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {candidates && (
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            { label: "Total candidats", value: candidates.length, icon: Users, tone: "bg-[#e9151d] text-white" },
            { label: "Non suspendus", value: candidates.length - suspendedCount, icon: ShieldCheck, tone: "bg-[#e4f3df] text-[#267329]" },
            { label: "Suspendus", value: suspendedCount, icon: Ban, tone: "bg-[#f7d8da] text-[#e9151d]" },
          ]).map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className={`flex min-h-28 items-center gap-4 p-5 ${card}`}>
              <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={26} aria-hidden="true" /></span>
              <div><p className="text-sm font-bold text-[#211f1c]">{label}</p><p className="mt-1 text-3xl font-extrabold leading-none tabular-nums">{value}</p></div>
            </div>
          ))}
        </div>
      )}

      <Feedback error={error} success={success} />
      <section className={`overflow-hidden ${card}`} aria-label="Liste des candidats">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eadbc9] bg-[#f8eee1] px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold">Liste des candidats</h2>
            {candidates && <p className="mt-0.5 text-xs text-[#686158]">{visibleCandidates?.length ?? 0} sur {candidates.length}</p>}
          </div>
          {Boolean(candidates?.length) && (
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#e4d1bb] bg-white px-3 focus-within:border-[#bd1117]">
                <Search size={17} aria-hidden="true" className="shrink-0 text-[#686158]" />
                <input type="search" aria-label="Rechercher un candidat" placeholder="Rechercher un candidat"
                  value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 py-2.5 text-sm outline-none" />
              </label>
              <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Statut des comptes"
                className="min-w-0 rounded-xl border border-[#e4d1bb] bg-[#fffaf4] px-3 py-2 text-sm">
                <option value="all">Tous les statuts</option>
                <option value="active">Non suspendus</option>
                <option value="suspended">Suspendus</option>
              </select>
            </div>
          )}
        </div>

        {!candidates && !error && <p role="status" className="flex justify-center gap-2 p-10 text-sm text-[#686158]"><Loader2 size={17} className="animate-spin" />Chargement…</p>}
        {candidates?.length === 0 && <p className="p-8 text-center text-sm text-[#686158]">Aucun compte candidat. Crée un compte depuis une consultation confirmée.</p>}
        {candidates?.length !== 0 && visibleCandidates?.length === 0 && (
          <p className="p-8 text-center text-sm text-[#686158]">Aucun candidat ne correspond à la recherche.</p>
        )}
        {Boolean(visibleCandidates?.length) && (
          <>
            <div aria-hidden="true" className="hidden items-center gap-4 border-b border-[#eadbc9] bg-[#f2e6d7] px-5 py-2.5 text-xs font-bold text-[#51473f] xl:grid xl:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)_8rem_15rem]">
              <span>Candidat</span><span>Coordonnées</span><span>Statut</span><span className="text-right">Actions</span>
            </div>
            <ul className="divide-y divide-[#eadbc9]">
              {visibleCandidates?.map((item) => (
                <li key={item.id} className="grid gap-3 px-5 py-4 transition-colors even:bg-[#fcf5ec] hover:bg-[#f8eee1] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)_8rem_15rem] xl:items-center xl:gap-4">
                  <Link href={`/admin/apprenants/${encodeURIComponent(item.id)}`} className="group flex min-w-0 items-center gap-3 rounded-lg">
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#fbecd5] text-sm font-extrabold text-[#704419]">{initials(item.full_name)}</span>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-extrabold group-hover:text-[#9f1118]">{item.full_name}</p>
                      <p className="break-all text-xs text-[#686158]">{item.email}</p>
                    </div>
                  </Link>
                  <div className="min-w-0 text-xs text-[#686158]">
                    {item.phone && <p className="break-words font-semibold text-[#51473f]">{item.phone}</p>}
                    {item.city && <p className="break-words">{item.city}</p>}
                    {!item.phone && !item.city && <span>Non renseignées</span>}
                  </div>
                  <div><StatusBadge suspended={item.suspended} /></div>
                  <div className="flex flex-wrap gap-2 xl:justify-end">
                    <Link href={`/admin/apprenants/${encodeURIComponent(item.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#df171d] px-3 py-2 text-xs font-bold text-white hover:bg-[#bd1117]">
                      Voir le suivi <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                    <button type="button" disabled={Boolean(workingId)} onClick={() => void toggleSuspension(item)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50 ${item.suspended ? "border-[#cfe9d4] bg-[#e4f3df] text-[#267329]" : "border-[#efb5b7] bg-[#fdebea] text-[#9f1118]"}`}>
                      {item.suspended ? <ShieldCheck size={15} aria-hidden="true" /> : <Ban size={15} aria-hidden="true" />}
                      {workingId === item.id ? "En cours…" : item.suspended ? "Réactiver" : "Suspendre"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

    </div>
  );
}
