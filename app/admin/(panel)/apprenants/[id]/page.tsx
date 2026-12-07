"use client";

import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, CalendarClock, CheckCircle2, Download, FileText, Globe2, KeyRound, Loader2, Mail, MapPin, NotebookPen, Phone, UserRound } from "lucide-react";
import { documentLabel, formatCoachingDate, type CandidateFollowup } from "@/lib/candidate-portal";
import { actionButton, card, endpoint, Feedback, field, initials, post, request, StatusBadge, type ManagedCandidate } from "../candidate-ui";

import CourseAssignment from "./CourseAssignment";

const consultationFiles = [
  { id: "cv", label: "CV" },
  { id: "diploma", label: "Diplôme" },
] as const;

type ConsultationFile = (typeof consultationFiles)[number]["id"];
type CandidateDetailsProfile = ManagedCandidate & {
  nationality: string | null;
  address: string | null;
  birth_date: string | null;
};

type PreparationDossier = {
  birthDate: string | null;
  nationality: string | null;
  projects: string[];
  domain: string | null;
  hasPassport: boolean;
};

const birthDateFormatter = new Intl.DateTimeFormat("fr-TN", { dateStyle: "long", timeZone: "UTC" });

const dossierSections = [
  { id: "profile", label: "Profil", icon: UserRound },
  { id: "courses", label: "Cours", icon: BookOpen },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "session", label: "Coaching", icon: CalendarClock },
  { id: "note", label: "Notes", icon: NotebookPen },
  { id: "password", label: "Mot de passe", icon: KeyRound },
] as const;

export default function CandidatePage() {
  return <Suspense fallback={<p role="status">Chargement du suivi…</p>}><CandidateFromRoute /></Suspense>;
}

function CandidateFromRoute() {
  const { id } = useParams<{ id: string }>();
  const coaching = useSearchParams().get("onglet") === "coaching";
  return <CandidateDetails key={`${id}:${coaching}`} id={id} initialSection={coaching ? "session" : "profile"} />;
}

function CandidateDetails({ id, initialSection }: { id: string; initialSection: "profile" | "session" }) {
  const [section, setSection] = useState<(typeof dossierSections)[number]["id"]>(initialSection);
  const [followups, setFollowups] = useState<CandidateFollowup[]>([]);
  const [documents, setDocuments] = useState<string[]>([]);
  const [dossier, setDossier] = useState<PreparationDossier | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [originals, setOriginals] = useState({ cv: false, diploma: false });
  const [loading, setLoading] = useState(true);
  const [candidate, setCandidate] = useState<CandidateDetailsProfile | null>(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    request(`${endpoint}?candidateId=${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setCandidate(data.candidate);
          setFollowups(data.followups);
          setDocuments(data.documents);
          setDossier(data.preparationDossier ?? null);
          setOriginals(data.consultationDocuments ?? { cv: false, diploma: false });
        }
      })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  async function save(event: FormEvent<HTMLFormElement>, action: "session" | "note") {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const date = String(data.get("scheduledAt") ?? "");
      const result = await post({
        action,
        candidateId: id,
        title: String(data.get("title") ?? ""),
        description: String(data.get("description") ?? ""),
        // Le champ de planification correspond à l’heure tunisienne.
        scheduledAt: date ? `${date}:00+01:00` : "",
      });
      setFollowups((items) => [result.followup, ...items]);
      form.reset();
      setSuccess(action === "session" ? "La séance a été planifiée." : "La note a été partagée avec le candidat.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d’enregistrer le suivi.");
    } finally {
      setBusy(false);
    }
  }

  async function generateResetLink() {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    setResetLink("");
    try {
      const result = await post({ action: "reset-password", candidateId: id });
      if (typeof result.link !== "string") throw new Error("Le lien n’a pas été généré.");
      setResetLink(result.link);
      setSuccess("Lien de réinitialisation prêt à être copié.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de générer le lien.");
    } finally {
      setBusy(false);
    }
  }

  async function download(file: { name: string } | { document: ConsultationFile | "passport" }) {
    const key = "name" in file ? file.name : file.document;
    setError("");
    setSuccess("");
    setDownloading(key);
    try {
      const action = "document" in file
        ? (file.document === "passport" ? "dossier-passport" : "consultation-document")
        : "document";
      const { url } = await post({ action, candidateId: id, ...file });
      if (typeof url !== "string" || !url) throw new Error("Lien de téléchargement indisponible.");
      const link = document.createElement("a");
      link.href = url;
      link.download = "";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setSuccess("Le téléchargement du document a été lancé.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Téléchargement impossible.");
    } finally {
      setDownloading(null);
    }
  }

  async function downloadAll() {
    setError("");
    setSuccess("");
    setExporting(true);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "download-all", candidateId: id }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Impossible de préparer l’archive.");
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "documents-candidat.zip";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      setSuccess("Le téléchargement de l’archive ZIP a été lancé.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Téléchargement impossible.");
    } finally {
      setExporting(false);
    }
  }

  const birthDate = candidate?.birth_date || dossier?.birthDate;
  const parsedBirthDate = birthDate ? new Date(`${birthDate}T00:00:00Z`) : null;
  const birthDateLabel = parsedBirthDate && !Number.isNaN(parsedBirthDate.getTime())
    ? birthDateFormatter.format(parsedBirthDate) : null;

  const selectedFollowups = followups.filter((item) => item.kind === section);
  if (section === "session") {
    selectedFollowups.sort((a, b) => (a.scheduled_at ?? "").localeCompare(b.scheduled_at ?? ""));
  }

  return (
    <div className="min-h-screen space-y-4 bg-[#f4eee5] text-[#211f1c]">
      <Link href="/admin/apprenants" className="inline-flex items-center gap-2 rounded-lg px-1 py-2 text-sm font-bold text-[#9f1118] hover:underline">
        <ArrowLeft size={17} aria-hidden="true" /> Retour aux candidats
      </Link>
      {loading && <p role="status" className={`flex items-center gap-2 p-5 text-sm ${card}`}><Loader2 size={17} className="animate-spin" />Chargement du suivi…</p>}
      {!candidate && <Feedback error={error} success="" />}
      {candidate && (
        <section className={`overflow-hidden ${card}`} aria-labelledby="candidate-heading">
          <header className="flex min-w-0 flex-wrap items-center gap-4 border-b border-[#eadbc9] bg-[#fffaf4] p-5 sm:p-7">
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-full bg-[#fbecd5] text-lg font-extrabold text-[#704419]">{initials(candidate.full_name)}</span>
            <div className="min-w-0 flex-1">
              <h1 id="candidate-heading" className="break-words text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">{candidate.full_name}</h1>
              <p className="mt-1 break-all text-sm text-[#686158]">{candidate.email}</p>
            </div>
            <StatusBadge suspended={candidate.suspended} />
          </header>
          <div className="flex flex-wrap gap-x-5 gap-y-1 border-b border-[#eadbc9] bg-[#f8eee1] px-5 sm:px-7" aria-label="Sections du suivi">
            {dossierSections.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setSection(id)} aria-pressed={section === id}
                className={`inline-flex min-h-11 items-center gap-1.5 border-b-2 px-1 text-xs font-bold ${section === id ? "border-[#df171d] text-[#bd1117]" : "border-transparent text-[#51473f] hover:text-[#bd1117]"}`}>
                <Icon size={15} aria-hidden="true" />{label}
              </button>
            ))}
          </div>
          <div className="space-y-5 p-5 sm:p-7">
            <Feedback error={error} success="" />
            {success && (
              <div className="fixed bottom-5 right-5 z-[80] flex w-[calc(100%-2.5rem)] max-w-sm items-center gap-3 rounded-xl border border-[#cfe9d4] bg-[#e4f4e8] px-4 py-3 text-sm font-semibold text-[#246038] shadow-lg">
                <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" />
                <p role="status" className="flex-1">{success}</p>
                <button type="button" onClick={() => setSuccess("")} aria-label="Fermer la confirmation" className="rounded px-2 py-1 hover:bg-[#cfe9d4]">×</button>
              </div>
            )}
            {section === "profile" && (
              <div className="space-y-4">
                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                  <Subsection title="Informations personnelles" icon={UserRound}>
                    <dl className="divide-y divide-[#eadbc9] overflow-hidden rounded-xl border border-[#eadbc9] bg-[#fffaf4]">
                      <ProfileField label="Nom complet" value={candidate.full_name} icon={UserRound} />
                      <ProfileField label="Nationalité" value={candidate.nationality || dossier?.nationality} icon={Globe2} />
                      <ProfileField label="Date de naissance" value={birthDateLabel} icon={CalendarClock} />
                    </dl>
                  </Subsection>
                  <Subsection title="Coordonnées" icon={Mail}>
                    <dl className="grid gap-px overflow-hidden rounded-xl border border-[#eadbc9] bg-[#eadbc9] sm:grid-cols-2">
                      <ProfileField label="E-mail de connexion" value={candidate.email} icon={Mail} />
                      <ProfileField label="Téléphone" value={candidate.phone} icon={Phone} />
                      <ProfileField label="Adresse" value={candidate.address} icon={MapPin} />
                      <ProfileField label="Ville" value={candidate.city} icon={MapPin} />
                    </dl>
                  </Subsection>
                </div>
                {dossier && (
                  <Subsection title="Projet en Allemagne" icon={BookOpen}>
                    {dossier.projects.length ? (
                      <ul className="flex flex-wrap gap-2">
                        {dossier.projects.map((project, index) => (
                          <li key={`${project}-${index}`} className="rounded-full border border-[#e4d1bb] bg-[#fbecd5] px-3 py-1.5 text-sm font-bold text-[#704419]">{project}</li>
                        ))}
                      </ul>
                    ) : <p className="text-sm text-[#686158]">Aucun projet renseigné.</p>}
                    <dl className="text-sm">
                      <dt className="text-xs text-[#686158]">Domaine souhaité</dt>
                      <dd className="mt-1 font-bold">{dossier.domain || "Non renseigné"}</dd>
                    </dl>
                  </Subsection>
                )}
              </div>
            )}
            {section === "password" && (
              <Subsection title="Réinitialiser le mot de passe" icon={KeyRound}>
                {candidate.suspended ? (
                  <p className="text-sm text-[#686158]">Réactive le compte pour générer un lien de réinitialisation.</p>
                ) : (
                  <>
                    <button type="button" className={actionButton} disabled={busy} onClick={() => void generateResetLink()}>
                      <KeyRound size={16} aria-hidden="true" /> Générer un lien de réinitialisation
                    </button>
                    {resetLink && (
                      <label className="block text-xs font-bold">
                        Lien privé à copier et à remettre au candidat
                        <input className={field} readOnly value={resetLink} onFocus={(event) => event.currentTarget.select()} />
                      </label>
                    )}
                  </>
                )}
              </Subsection>
            )}
            {section === "courses" && (
              <Subsection title="Affectation à un cours" icon={BookOpen}>
                <CourseAssignment candidateId={id} />
              </Subsection>
            )}
            {section === "documents" && (
              <div className="space-y-4">
                <button type="button" onClick={() => void downloadAll()} className={actionButton}
                  disabled={loading || exporting || downloading !== null || (!documents.length && !originals.cv && !originals.diploma && !dossier?.hasPassport)}>
                  {exporting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
                  {exporting ? "Préparation de l’archive…" : "Tout télécharger (ZIP)"}
                </button>
                <Subsection title="Documents de la consultation" icon={FileText}>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {consultationFiles.map(({ id: document, label }) => (
                      <li key={document} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e4d1bb] bg-white p-3 text-sm">
                        <span className="font-bold">{label}</span>
                        {originals[document] ? (
                          <button type="button" onClick={() => void download({ document })} disabled={downloading !== null || exporting} className={actionButton} aria-label={`Télécharger ${label}`}>
                            <Download size={16} aria-hidden="true" /> Télécharger
                          </button>
                        ) : <span className="text-[#686158]">Non disponible</span>}
                      </li>
                    ))}
                  </ul>
                </Subsection>
                {dossier && (
                  <Subsection title="Passeport du dossier" icon={FileText}>
                    {dossier.hasPassport ? (
                      <button type="button" onClick={() => void download({ document: "passport" })} disabled={downloading !== null || exporting} className={actionButton}>
                        <Download size={16} aria-hidden="true" /> Télécharger le passeport
                      </button>
                    ) : <p className="text-sm text-[#686158]">Passeport indisponible.</p>}
                  </Subsection>
                )}
                <Subsection title="Documents complémentaires" icon={FileText}>
                  {loading && <p role="status" className="text-sm">Chargement…</p>}
                  {!loading && !error && documents.length === 0 && <p className="text-sm text-[#686158]">Aucun document envoyé.</p>}
                  <ul className="space-y-2">
                    {documents.map((name) => (
                      <li key={name}>
                        <button type="button" onClick={() => void download({ name })} disabled={downloading !== null || exporting} className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#e4d1bb] bg-white px-3 py-2.5 text-left text-sm font-bold hover:border-[#bd1117] disabled:opacity-60">
                          <span className="flex min-w-0 items-center gap-2"><FileText size={17} aria-hidden="true" className="shrink-0 text-[#bd1117]" /><span className="break-all">{documentLabel(name)}</span></span>
                          <span className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#9f1118]">
                            {downloading === name
                              ? <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                              : <Download size={16} aria-hidden="true" />}
                            <span className="sr-only sm:not-sr-only">{downloading === name ? "Préparation…" : "Télécharger"}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </Subsection>
              </div>
            )}
            {(section === "session" || section === "note") && (
              <div className="grid gap-4 lg:grid-cols-2">
                <Subsection title={section === "session" ? "Planifier une séance" : "Partager une note"} icon={section === "session" ? CalendarClock : NotebookPen}>
                  <form key={section} onSubmit={(event) => void save(event, section)} className="space-y-3">
                    <label className="block text-sm font-bold">Titre<input name="title" className={field} required maxLength={150} /></label>
                    {section === "session" && (
                      <label className="block text-sm font-bold">Date et heure de Tunis<input name="scheduledAt" type="datetime-local" className={field} required /></label>
                    )}
                    <label className="block text-sm font-bold">{section === "note" ? "Note visible par le candidat" : "Informations de la séance"}
                      <textarea name="description" rows={3} className={field} maxLength={5000} required={section === "note"} />
                    </label>
                    <button disabled={busy || loading} className={actionButton}>{section === "session" ? "Planifier la séance" : "Partager la note"}</button>
                  </form>
                </Subsection>
                <Subsection title={section === "session" ? "Séances de coaching" : "Notes partagées"} icon={section === "session" ? CalendarClock : NotebookPen}>
                  {loading && <p role="status" className="text-sm">Chargement…</p>}
                  {!loading && !error && selectedFollowups.length === 0 && (
                    <p className="text-sm text-[#686158]">{section === "session" ? "Aucune séance planifiée." : "Aucune note partagée."}</p>
                  )}
                  <ul className="divide-y divide-[#e4d1bb]">
                    {selectedFollowups.map((item) => (
                      <li key={item.id} className="break-words py-3 first:pt-0 last:pb-0">
                        <p className="font-bold">{item.title}</p>
                        {item.scheduled_at && <time className="text-sm font-semibold text-[#9f1118]" dateTime={item.scheduled_at}>{formatCoachingDate(item.scheduled_at)}</time>}
                        {item.description && <p className="mt-1 whitespace-pre-wrap text-sm text-[#686158]">{item.description}</p>}
                      </li>
                    ))}
                  </ul>
                </Subsection>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function ProfileField({ label, value, icon: Icon }: {
  label: string;
  value?: string | null;
  icon: typeof UserRound;
}) {
  const text = value?.trim();
  return (
    <div className="flex min-w-0 items-start gap-3 bg-[#fffaf4] px-3 py-3.5 sm:px-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f8eee1] text-[#9f1118]">
        <Icon size={16} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-[#686158]">{label}</dt>
        <dd className={`mt-1 break-words text-sm ${text ? "font-bold text-[#30261f]" : "text-[#686158]"}`}>
          {text || "Non renseigné"}
        </dd>
      </div>
    </div>
  );
}

function Subsection({ title, icon: Icon, children }: { title: string; icon: typeof UserRound; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-3 rounded-xl border border-[#eadbc9] bg-[#fbf4ea] p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-sm font-extrabold">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f9dddd] text-[#9f1118]">
          <Icon size={17} aria-hidden="true" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
