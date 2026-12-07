"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import {
  ArrowDownToLine, ArrowRight, BookOpen, CalendarDays, CheckCircle2, FileText, GraduationCap, KeyRound,
  House, Loader2, LockKeyhole, LogOut, Mail, MapPin, NotebookPen, Pencil, Save, Upload, UserRound,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  candidateBucket,
  type CandidateDocumentKind,
  documentLabel,
  formatCoachingDate,
  type CandidateFollowup,
  type CandidateProfile,
} from "@/lib/candidate-portal";

type EditableCandidateProfile = CandidateProfile & {
  nationality: string | null;
  address: string | null;
  birth_date: string | null;
};

const profileColumns = "id, full_name, email, phone, city, nationality, address, birth_date";
const birthDateFormatter = new Intl.DateTimeFormat("fr-TN", {
  dateStyle: "long",
  timeZone: "UTC",
});

const input = "mt-1.5 w-full rounded-xl border border-[#dfcdb9] bg-white px-3.5 py-3 text-sm text-[#211f1c] outline-none focus:border-[#bd1117] focus:ring-2 focus:ring-[#bd1117]/15";
const button = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#bd1117] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#9f1118] disabled:cursor-not-allowed disabled:opacity-50";
const fileTypes = ["application/pdf", "image/jpeg", "image/png"];
let client: SupabaseClient | undefined;

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("La connexion à l’espace candidat n’est pas configurée.");
  return client ??= createClient(url, key);
}

export type PortalSection = "accueil" | (typeof portalSections)[number]["id"];

export default function CandidatePortal({ section }: { section: PortalSection }) {
  const [session, setSession] = useState<Session | null | undefined>();
  const [passwordSignInId, setPasswordSignInId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const { data: { subscription } } = getClient().auth.onAuthStateChange((_event, next) => {
        setSession(next);
      });
      return () => subscription.unsubscribe();
    } catch (cause) {
      const timer = window.setTimeout(() => {
        setError(cause instanceof Error ? cause.message : "Impossible d’ouvrir l’espace candidat.");
        setSession(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { data: signedIn, error: signInError } = await getClient().auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (signInError) {
        setError("Connexion impossible. Vérifie tes identifiants ou ouvre le lien d’invitation.");
        return;
      }
      if (signedIn.user) {
        setPasswordSignInId(signedIn.user.id);
        if (signedIn.user.user_metadata.tca_password_configured !== true) {
          void getClient().auth.updateUser({ data: { tca_password_configured: true } }).catch(() => {});
        }
      }
    } catch {
      setError("Connexion indisponible pour le moment.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      const { error: signOutError } = await getClient().auth.signOut();
      if (signOutError) throw signOutError;
    } catch {
      setError("Impossible de fermer la session.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      {session === null && <Header />}
      <main className={`min-h-screen px-3 py-8 text-[#211f1c] sm:px-5 sm:py-14 ${
        session
          ? "bg-[#30261f] bg-[radial-gradient(ellipse_at_top,_#761b25_0%,_#42282a_40%,_#30261f_75%)] bg-fixed"
          : "bg-[#f6f1e9]"
      }`}>
        {session === undefined ? (
          <p role="status" className="mx-auto flex max-w-6xl items-center gap-2 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-6 text-sm">
            <Loader2 size={18} className="animate-spin text-[#bd1117]" aria-hidden="true" />
            Chargement de ton espace…
          </p>
        ) : session ? (
          <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-[#bc863d] border-t-4 border-t-[#9f1118] bg-[#fffcf7] p-3 shadow-[0_16px_48px_rgba(48,38,31,0.10)] ring-1 ring-[#e7aa18]/15 sm:p-6">
            <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-3 sm:p-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <Link href="/espace-candidat" aria-label="Accueil de l’espace candidat" className="shrink-0 rounded-xl">
                  <Image src="/images/logo-tca.png" alt="" width={48} height={48}
                    className="size-12 rounded-xl border border-[#eadbc9] bg-white object-contain" />
                </Link>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#686158]">Tunisian Careers Academy</p>
                  <h1 className="font-serif text-xl font-bold text-[#30261f] sm:text-2xl">Espace candidat</h1>
                </div>
              </div>
              <button type="button" onClick={() => void signOut()} disabled={signingOut}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-[#30261f] py-1.5 pl-1.5 pr-3.5 text-sm font-bold text-[#fffaf4] shadow-sm transition-colors enabled:hover:bg-[#4b382c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9f1118] disabled:cursor-wait disabled:opacity-70">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-[#f4b335]">
                  {signingOut ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : <LogOut size={17} aria-hidden="true" />}
                </span>
                <span role="status">{signingOut ? "Déconnexion…" : "Se déconnecter"}</span>
              </button>
            </header>
            <PortalFeedback error={error} />
            <CandidateDashboard key={session.user.id} candidateId={session.user.id} section={section}
              passwordConfigured={session.user.user_metadata.tca_password_configured === true || passwordSignInId === session.user.id} />
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_22px_65px_rgba(48,38,31,0.12)] md:grid-cols-[0.9fr_1.1fr]">
            <section className="flex flex-col justify-between gap-8 border-b-4 border-[#e7aa18] bg-[#30261f] p-6 text-[#fffaf4] sm:p-10 md:border-b-0 md:border-r-4">
              <div>
                <span className="grid size-11 place-items-center rounded-xl bg-[#fffaf4]/10 text-[#f4b335]">
                  <LockKeyhole size={21} aria-hidden="true" />
                </span>
                <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">Espace candidat</h1>
                <p className="mt-3 max-w-sm text-sm leading-6 text-[#eadbc9]">
                  Dépose tes pièces, retrouve tes séances de coaching et consulte les notes de ton accompagnement.
                </p>
              </div>
              <p className="text-xs font-bold text-[#eadbc9]">Tunisian Careers Academy</p>
            </section>
            <section className="min-w-0 p-6 sm:p-10" aria-labelledby="login-title">
              <h2 id="login-title" className="text-2xl font-extrabold">Connexion</h2>
              <PortalFeedback error={error} />
              <form onSubmit={signIn} className="mt-6 space-y-4">
                <label className="block text-sm font-bold">E-mail de connexion
                  <input className={input} name="email" type="email" autoComplete="email" required />
                </label>
                <label className="block text-sm font-bold">Mot de passe
                  <input className={input} name="password" type="password" autoComplete="current-password" required />
                </label>
                <button className={`w-full ${button}`} disabled={busy}>
                  {busy ? "Connexion…" : "Se connecter"}
                  {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </form>
              <p className="mt-5 rounded-xl bg-[#f8eee1] p-3 text-xs leading-5 text-[#51473f]">
                Première visite ? Ouvre le lien privé remis par TCA pour définir ton mot de passe.
              </p>
            </section>
          </div>
        )}
      </main>
      {session === null && (
        <>
          <Footer />
          <WhatsAppButton candidatePortal />
        </>
      )}
    </>
  );
}

const portalSections = [
  { id: "profil", title: "Profil", icon: UserRound },
  { id: "documents", title: "Documents", icon: FileText },
  { id: "coaching", title: "Coaching", icon: CalendarDays },
  { id: "notes", title: "Notes", icon: NotebookPen },
  { id: "mot-de-passe", title: "Mot de passe", icon: KeyRound },
] as const;

function PortalFeedback({ error, success }: { error: string; success?: string }) {
  return (
    <>
      {success && <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-[#cfe9d4] bg-[#e4f4e8] px-4 py-3 text-sm font-semibold text-[#246038]"><CheckCircle2 size={17} className="shrink-0" aria-hidden="true" />{success}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-[#efb5b7] bg-[#fdebea] px-4 py-3 text-sm font-semibold text-[#9f1118]">{error}</p>}
    </>
  );
}

function Panel({ id, title, icon: Icon, subtitle, action, children }: {
  id: string;
  title: string;
  icon: typeof UserRound;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] shadow-[0_8px_24px_rgba(48,38,31,0.06)]" aria-labelledby={`${id}-title`}>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-[#e7aa18] bg-[#30261f] p-5 text-[#fffaf4] sm:p-7">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-[#f4b335]">
            <Icon size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="font-serif text-2xl font-bold sm:text-3xl">{title}</h2>
            {subtitle && <p className="mt-1 break-words text-sm text-[#eadbc9]">{subtitle}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="space-y-5 p-5 sm:p-7">{children}</div>
    </section>
  );
}

function DocumentGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-[#eadbc9] bg-[#fbf4ea] p-4 sm:p-5">
      <h3 className="text-sm font-extrabold">{title}</h3>
      {children}
    </section>
  );
}

function CandidateDashboard({ candidateId, section, passwordConfigured }: { candidateId: string; section: PortalSection; passwordConfigured: boolean }) {
  const [now] = useState(Date.now);
  const [profile, setProfile] = useState<EditableCandidateProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [followups, setFollowups] = useState<CandidateFollowup[]>([]);
  const [documents, setDocuments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = getClient();
        const [p, f, d] = await Promise.all([
          supabase.from("candidate_profiles").select(profileColumns).eq("id", candidateId).maybeSingle(),
          supabase.from("candidate_followups").select("*").eq("candidate_id", candidateId).order("created_at", { ascending: false }),
          supabase.storage.from(candidateBucket).list(candidateId, { limit: 1000 }),
        ]);
        if (p.error || f.error || d.error) throw new Error("Impossible de charger ton espace.");
        if (!p.data) throw new Error("Ton compte doit être associé à une consultation par TCA.");
        if (active) {
          setProfile(p.data);
          setFollowups(f.data);
          setDocuments(d.data.filter((item) => item.id).map((item) => item.name));
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Impossible de charger ton espace.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [candidateId]);

  async function perform(action: () => Promise<void>, feedback: string) {
    if (busy) return;
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await action();
      setSuccess(feedback);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "L’action n’a pas abouti.");
    } finally {
      setBusy(false);
    }
  }

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const birthDate = String(data.get("birth_date") ?? "");
    const updated = {
      full_name: String(data.get("full_name")).trim(),
      phone: String(data.get("phone")).trim(),
      city: String(data.get("city")).trim(),
      nationality: String(data.get("nationality") ?? "").trim() || null,
      address: String(data.get("address") ?? "").trim() || null,
      birth_date: birthDate || null,
    };
    void perform(async () => {
      if (!updated.full_name) throw new Error("Indique ton nom complet.");
      const { error, data } = await getClient().from("candidate_profiles").update(updated)
        .eq("id", candidateId).select(profileColumns).single();
      if (error?.code === "23514") throw new Error("La date de naissance ne peut pas être dans le futur.");
      if (error) throw new Error("Le profil n’a pas été enregistré.");
      setProfile(data);
      setEditingProfile(false);
    }, "Profil enregistré.");
  }

  function upload(event: FormEvent<HTMLFormElement>, kind?: CandidateDocumentKind) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("document");
    void perform(async () => {
      if (!(file instanceof File) || !file.size || !fileTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error("Choisis un PDF, JPG ou PNG de 5 Mo maximum.");
      }
      const safeName = file.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_.-]/g, "_").slice(-120);
      const name = `${kind ? kind + "-" : ""}${crypto.randomUUID()}--${safeName}`;
      const { error } = await getClient().storage.from(candidateBucket)
        .upload(`${candidateId}/${name}`, file, { contentType: file.type });
      if (error) throw new Error("Le document n’a pas été envoyé.");
      setDocuments((current) => [name, ...current]);
      form.reset();
    }, "Document envoyé.");
  }

  function setPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    void perform(async () => {
      if (password !== data.get("confirmation")) throw new Error("Les mots de passe doivent correspondre.");
      const { error } = await getClient().auth.updateUser({ password, data: { tca_password_configured: true } });
      if (error) throw new Error("Impossible d’enregistrer ce mot de passe.");
      form.reset();
    }, "Mot de passe enregistré. Tu peux maintenant te reconnecter avec ton e-mail.");
  }

  async function openDocument(name: string) {
    try {
      const { data, error } = await getClient().storage.from(candidateBucket)
        .createSignedUrl(`${candidateId}/${name}`, 60, { download: documentLabel(name) });
      if (error) throw error;
      window.location.assign(data.signedUrl);
    } catch {
      setError("Impossible de télécharger ce document.");
    }
  }

  const sessions = followups.filter((item) => item.kind === "session")
    .sort((a, b) => (a.scheduled_at ?? "").localeCompare(b.scheduled_at ?? ""));
  const notes = followups.filter((item) => item.kind === "note");

  const nextSession = sessions.find((item) => item.scheduled_at && Date.parse(item.scheduled_at) >= now);

  const missingProfileFields = profile ? [
    ["Nom complet", profile.full_name],
    ["Téléphone", profile.phone],
    ["Adresse", profile.address],
    ["Ville", profile.city],
    ["Nationalité", profile.nationality],
    ["Date de naissance", profile.birth_date],
  ].filter(([, value]) => !value?.trim()).map(([label]) => label) : [];
  const complementaryDocuments = documents.filter((name) =>
    !consultationDocuments.some(({ id }) => name.startsWith(`${id}-`)));

  return (
    <>
      <PortalFeedback error={error} success={success} />
      {loading && <p role="status" className="mt-5 flex items-center gap-2 text-sm text-[#686158]"><Loader2 size={17} className="animate-spin text-[#bd1117]" aria-hidden="true" /> Chargement de ton suivi…</p>}
      {profile && (
        <>
          <nav aria-label="Pages de l’espace candidat" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-2 shadow-[0_4px_16px_rgba(48,38,31,0.05)] sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-2">
            {[{ id: "accueil", title: "Accueil", icon: House }, ...portalSections].map(({ id, title, icon: Icon }) => {
              const active = section === id;
              const href = id === "accueil" ? "/espace-candidat" : `/espace-candidat/${id}`;
              return (
                <Link key={id} href={href} aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9f1118] sm:px-3.5 ${
                    active ? "bg-[#30261f] text-[#fffaf4] shadow-sm" : "text-[#51473f] hover:bg-[#f8eee1] hover:text-[#9f1118]"
                  }`}>
                  <Icon size={17} className={`shrink-0 ${active ? "text-[#f4b335]" : "text-[#bd1117]"}`} aria-hidden="true" />
                  <span>{title}</span>
                </Link>
              );
            })}
          </nav>
          {section === "accueil" && (
            <>
              <section className="mt-5 overflow-hidden rounded-2xl border border-[#e4d1bb] bg-[#fffaf4]" aria-labelledby="candidate-welcome">
                <div className="grid gap-5 border-b-4 border-[#e7aa18] bg-[#30261f] p-5 text-[#fffaf4] sm:p-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
                  <div className="min-w-0">
                    <h2 id="candidate-welcome" className="break-words font-serif text-3xl font-bold sm:text-4xl">Bonjour, {profile.full_name}</h2>
                    <p className="mt-2 break-all text-sm text-[#eadbc9]">{profile.email}</p>
                  </div>
                  <Link href="/espace-candidat/coaching" className="group flex min-w-0 items-start gap-3 rounded-xl border border-white/20 bg-white/5 p-4 transition-colors hover:border-[#f4b335] hover:bg-white/10">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f4b335]/15 text-[#f4b335]">
                      <CalendarDays size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#f4b335]">Prochaine séance</p>
                      <p className="mt-1 break-words text-sm font-bold">{nextSession?.title ?? "Aucune séance à venir"}</p>
                      {nextSession?.scheduled_at && <time className="mt-1 block text-xs text-[#eadbc9]" dateTime={nextSession.scheduled_at}>{formatCoachingDate(nextSession.scheduled_at)}</time>}
                    </div>
                    <ArrowRight size={17} className="mt-1 shrink-0 text-[#f4b335]" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                  <DashboardLink href="/espace-candidat/profil" icon={UserRound}
                    title={missingProfileFields.length ? "Compléter mon profil" : "Consulter mon profil"}
                    detail={missingProfileFields.length
                      ? `${missingProfileFields.length} information${missingProfileFields.length > 1 ? "s à compléter" : " à compléter"}`
                      : "Coordonnées et informations personnelles"} />
                  <DashboardLink href="/espace-candidat/documents" icon={FileText}
                    title="Gérer mes documents" detail="Consulter ou ajouter les pièces du dossier" />
                </div>
              </section>

              <PreparationProject candidateId={candidateId} />

              {!passwordConfigured && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4d1bb] bg-[#fffaf4] p-5">
                  <p className="text-sm text-[#51473f]">Définis ton premier mot de passe pour te reconnecter à ton espace candidat.</p>
                  <Link href="/espace-candidat/mot-de-passe" className={button}>
                    <KeyRound size={16} aria-hidden="true" /> Définir mon mot de passe
                  </Link>
                </div>
              )}
            </>
          )}

          {section !== "accueil" && (
            <div className="mt-5">
              {section === "profil" && (
                <Panel id="profile" title="Mon profil" icon={UserRound} subtitle={profile.full_name}
                  action={!editingProfile && (
                      <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-[#fffaf4] px-4 py-2.5 text-sm font-bold text-[#30261f] hover:bg-[#f8eee1]" onClick={() => {
                        setError("");
                        setSuccess("");
                        setEditingProfile(true);
                      }}>
                        <Pencil size={16} aria-hidden="true" /> Modifier mon profil
                      </button>
                  )}>
                  <div className="flex items-start gap-3 rounded-xl border border-[#eadbc9] bg-[#f8eee1] px-4 py-3">
                    <Mail size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-[#bd1117]" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#686158]">E-mail de connexion</p>
                      <p className="mt-1 break-all text-sm font-bold">{profile.email}</p>
                    </div>
                  </div>

                  {missingProfileFields.length > 0 && (
                    <p className="rounded-xl border border-[#e7aa18] bg-[#fff4da] p-3 text-sm text-[#704419]">
                      <strong>Informations à compléter</strong> · {missingProfileFields.join(", ")}
                    </p>
                  )}
                  {editingProfile ? (
                    <form onSubmit={submitProfile} className="space-y-5">
                      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <legend className="mb-3 text-sm font-extrabold">Informations personnelles</legend>
                        <label className="block min-w-0 text-sm font-bold">Nom complet
                          <input className={input} name="full_name" autoComplete="name" defaultValue={profile.full_name} maxLength={150} required />
                        </label>
                        <label className="block min-w-0 text-sm font-bold">Nationalité
                          <input className={input} name="nationality" defaultValue={profile.nationality ?? ""} maxLength={100} />
                        </label>
                        <label className="block min-w-0 text-sm font-bold">Date de naissance
                          <input className={input} name="birth_date" type="date" autoComplete="bday" defaultValue={profile.birth_date ?? ""} />
                        </label>
                      </fieldset>

                      <fieldset className="grid min-w-0 gap-4 border-t border-[#eadbc9] pt-4 sm:grid-cols-2">
                        <legend className="pr-3 text-sm font-extrabold">Coordonnées</legend>
                        <label className="block min-w-0 text-sm font-bold">Téléphone
                          <input className={input} name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone} maxLength={40} />
                        </label>
                        <label className="block min-w-0 text-sm font-bold">Ville
                          <input className={input} name="city" autoComplete="address-level2" defaultValue={profile.city} maxLength={120} />
                        </label>
                        <label className="block min-w-0 text-sm font-bold sm:col-span-2">Adresse
                          <textarea className={input} name="address" autoComplete="street-address" rows={2} defaultValue={profile.address ?? ""} maxLength={300} />
                        </label>
                      </fieldset>
                      <div className="flex flex-wrap justify-end gap-2 border-t border-[#eadbc9] pt-4">
                        <button type="button" disabled={busy} onClick={() => setEditingProfile(false)}
                          className="rounded-xl border border-[#e4d1bb] px-4 py-2.5 text-sm font-bold hover:bg-[#f8eee1] disabled:opacity-50">Annuler</button>
                        <button className={button} disabled={busy}>
                          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
                          {busy ? "Enregistrement…" : "Enregistrer le profil"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      <ProfileInfo title="Informations personnelles" icon={UserRound} items={[
                        ["Nom complet", profile.full_name],
                        ["Nationalité", profile.nationality],
                        ["Date de naissance", profile.birth_date
                          ? birthDateFormatter.format(new Date(`${profile.birth_date}T00:00:00Z`))
                          : null],
                      ]} />
                      <ProfileInfo title="Coordonnées" icon={MapPin} items={[
                        ["Téléphone", profile.phone],
                        ["Ville", profile.city],
                        ["Adresse", profile.address],
                      ]} />
                    </div>
                  )}
                </Panel>
              )}
              {section === "documents" && (
                <Panel id="documents" title="Mes documents" icon={FileText}>
                  <ConsultationDocuments documents={documents} busy={busy} onUpload={upload} onOpen={openDocument} />
                  <DocumentGroup title="Documents complémentaires">
                    <form onSubmit={upload} className="space-y-3 rounded-xl border border-dashed border-[#cbb89f] bg-[#fbf4ea] p-4">
                      <label className="block text-sm font-bold">Ajouter un document
                        <input name="document" className={`${input} file:mr-2 file:rounded-lg file:border-0 file:bg-[#f8eee1] file:px-2 file:py-1 file:font-semibold`} type="file" accept={fileTypes.join(",")} required />
                      </label>
                      <p className="text-xs text-[#686158]">PDF, JPG ou PNG · 5 Mo maximum par fichier</p>
                      <button className={button} disabled={busy}><Upload size={16} aria-hidden="true" /> Envoyer le document</button>
                    </form>
                    {complementaryDocuments.length === 0 ? <p className="text-sm text-[#686158]">Aucun document envoyé.</p> : (
                      <ul className="space-y-2">
                        {complementaryDocuments.map((name) => (
                          <li key={name}>
                            <button type="button" className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#e4d1bb] bg-white px-3 py-2.5 text-left text-sm font-bold hover:border-[#bd1117]" onClick={() => void openDocument(name)}>
                              <span className="min-w-0 break-all">{documentLabel(name)}</span><ArrowDownToLine size={16} className="shrink-0 text-[#bd1117]" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </DocumentGroup>
                </Panel>
              )}
              {section === "coaching" && (
                <Panel id="coaching" title="Séances de coaching" icon={CalendarDays}>
                  {sessions.length === 0 ? (
                    <p className="rounded-xl border border-[#eadbc9] bg-[#fbf4ea] p-4 text-sm text-[#686158]">Aucune séance planifiée.</p>
                  ) : (
                    <ul className="divide-y divide-[#eadbc9] rounded-xl border border-[#eadbc9] bg-[#fbf4ea] px-4">
                      {sessions.map((item) => <Followup key={item.id} item={item} />)}
                    </ul>
                  )}
                </Panel>
              )}
              {section === "notes" && (
                <Panel id="notes" title="Notes de TCA" icon={NotebookPen}>
                  {notes.length === 0 ? (
                    <p className="rounded-xl border border-[#eadbc9] bg-[#fbf4ea] p-4 text-sm text-[#686158]">Aucune note partagée.</p>
                  ) : (
                    <ul className="divide-y divide-[#eadbc9] rounded-xl border border-[#eadbc9] bg-[#fbf4ea] px-4">
                      {notes.map((item) => <Followup key={item.id} item={item} />)}
                    </ul>
                  )}
                </Panel>
              )}
              {section === "mot-de-passe" && (
                <Panel id="mot-de-passe" title="Mot de passe" icon={KeyRound}>
                  <form onSubmit={setPassword} className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-bold">Nouveau mot de passe<input className={input} name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
                    <label className="block text-sm font-bold">Confirmer le mot de passe<input className={input} name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>
                    <div className="flex flex-wrap justify-end border-t border-[#eadbc9] pt-4 sm:col-span-2">
                      <button className={button} disabled={busy}>
                        {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
                        {busy ? "Enregistrement…" : "Enregistrer le mot de passe"}
                      </button>
                    </div>
                  </form>
                </Panel>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

const consultationDocuments = [
  { id: "cv", label: "CV", icon: FileText },
  { id: "diploma", label: "Diplôme", icon: GraduationCap },
  { id: "passport", label: "Passeport", icon: FileText },
] as const;

type ConsultationDocument = (typeof consultationDocuments)[number]["id"];

async function consultationDocumentRequest(document?: ConsultationDocument, signal?: AbortSignal, includeCourses = false) {
  const { data: { session } } = await getClient().auth.getSession();
  if (!session) throw new Error("Reconnecte-toi pour consulter tes documents.");
  const query = document ? `?document=${document}` : includeCourses ? "?include=courses" : "";
  const response = await fetch(`/api/espace-candidat/documents${query}`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
    cache: "no-store",
    signal,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Impossible de charger le document.");
  return data;
}

const projectOptions = ["Ausbildung", "Études universitaires", "Recherche d’emploi", "Chancenkarte"];
const domainOptions = [
  "Santé et Soins", "Informatique (IT) et Digitalisation",
  "Artisanat et Technique (Handwerk)", "Ingénierie et Industrie",
  "Transport et Logistique", "Éducation et Social", "Hôtellerie et Restauration",
];

function DashboardLink({ href, icon: Icon, title, detail }: {
  href: string;
  icon: typeof UserRound;
  title: string;
  detail: string;
}) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#eadbc9] bg-white p-3 transition-colors hover:border-[#bd1117] hover:bg-[#fff8ee]">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f9dddd] text-[#9f1118]">
        <Icon size={19} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-[#30261f]">{title}</p>
        <p className="mt-0.5 text-xs text-[#686158]">{detail}</p>
      </div>
      <ArrowRight size={16} className="shrink-0 text-[#9f1118]" aria-hidden="true" />
    </Link>
  );
}

function PreparationProject({ candidateId }: { candidateId: string }) {
  const [dossier, setDossier] = useState<{ projects: string[]; domain: string | null } | null>(null);
  const [courses, setCourses] = useState<{ id: string; course: string; level: string | null; format: string | null; status: string }[]>([]);
  const [coursesUnavailable, setCoursesUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    consultationDocumentRequest(undefined, controller.signal, true)
      .then((data) => {
        if (controller.signal.aborted) return;
        setDossier(data.preparationDossier ?? { projects: [], domain: null });
        setCourses(data.courses ?? []);
        setCoursesUnavailable(Boolean(data.coursesUnavailable));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Impossible de charger tes cours et ton projet en Allemagne.");
      });
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dossier || saving) return;
    const fields = new FormData(event.currentTarget);
    const projects = dossier.projects.length ? dossier.projects : fields.getAll("project").map(String);
    const domain = dossier.domain || String(fields.get("domain") ?? "");
    if (!projects.length || projects.length > 3 || !domain) {
      setError("Choisis de un à trois projets et un domaine souhaité.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const { error } = await getClient().from("candidate_profiles").update({
        ...(dossier.projects.length ? {} : { preferred_projects: projects }),
        ...(dossier.domain ? {} : { preferred_domain: domain }),
      }).eq("id", candidateId).select("id").single();
      if (error) throw error;
      setDossier({ projects, domain });
      setSuccess("Ton projet en Allemagne a bien été enregistré.");
    } catch {
      setError("Impossible d’enregistrer tes choix. Réessaie.");
    } finally {
      setSaving(false);
    }
  }

  if (!dossier) return error ? <p role="alert" className="mt-5 text-sm text-[#9f1118]">{error}</p> : null;

  return (
    <div className="mt-5 space-y-4">
      <Panel id="my-courses" title="Mes cours" icon={GraduationCap}>
        {coursesUnavailable ? (
          <p role="alert" className="text-sm text-[#9f1118]">Impossible de charger tes inscriptions.</p>
        ) : courses.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <li key={course.id} className="rounded-xl border border-[#eadbc9] bg-[#fbf4ea] p-4">
                <h3 className="font-extrabold">{course.course}</h3>
                <p className="mt-1 text-sm text-[#686158]">{[course.level, course.format].filter(Boolean).join(" · ")}</p>
                <p className="mt-2 text-xs font-bold text-[#704419]">{course.status}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#686158]">Aucune inscription à un cours pour le moment.</p>
        )}
      </Panel>
      <section className="space-y-4 rounded-2xl border border-[#e4d1bb] bg-[#fbf4ea] p-5" aria-labelledby="preparation-project-title">
        <h2 id="preparation-project-title" className="flex items-center gap-3 font-extrabold">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f9dddd] text-[#9f1118]">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          Votre projet en Allemagne
        </h2>
        <PortalFeedback error={error} success={success} />
        {dossier.projects.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {dossier.projects.map((project, index) => (
              <li key={`${project}-${index}`} className="rounded-lg border border-[#eadbc9] bg-white px-3 py-2 text-sm font-bold">{project}</li>
            ))}
          </ul>
        )}
        {dossier.domain && (
          <dl className="text-sm">
            <dt className="text-[#686158]">Domaine souhaité</dt>
            <dd className="mt-1 font-bold">{dossier.domain}</dd>
          </dl>
        )}
        {(!dossier.projects.length || !dossier.domain) && (
          <form onSubmit={save} className="space-y-4">
            <fieldset disabled={saving} className="space-y-4">
              {!dossier.projects.length && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-bold">Choisis de 1 à 3 projets</legend>
                  <div className="flex flex-wrap gap-2">
                    {projectOptions.map((project) => (
                      <label key={project} className="flex items-center gap-2 rounded-lg border border-[#eadbc9] bg-white px-3 py-2 text-sm font-bold">
                        <input type="checkbox" name="project" value={project} className="accent-[#bd1117]" />
                        {project}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {!dossier.domain && (
                <label className="block text-sm font-bold">Domaine souhaité
                  <select name="domain" required className={input} defaultValue="">
                    <option value="" disabled>Sélectionne un domaine</option>
                    {domainOptions.map((domain) => <option key={domain} value={domain}>{domain}</option>)}
                  </select>
                </label>
              )}
              <button className={button} disabled={saving}><Save size={16} aria-hidden="true" /> {saving ? "Enregistrement…" : "Enregistrer mes choix"}</button>
            </fieldset>
          </form>
        )}
      </section>
    </div>
  );
}

function ConsultationDocuments({ documents, busy, onUpload, onOpen }: {
  documents: string[];
  busy: boolean;
  onUpload: (event: FormEvent<HTMLFormElement>, kind: CandidateDocumentKind) => void;
  onOpen: (name: string) => Promise<void>;
}) {
  const [available, setAvailable] = useState<Record<ConsultationDocument, boolean> | null>(null);
  const [downloading, setDownloading] = useState<ConsultationDocument | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    consultationDocumentRequest(undefined, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setAvailable(data.documents); })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Impossible de charger le dossier.");
        }
      });
    return () => controller.abort();
  }, []);

  async function download(id: ConsultationDocument) {
    setDownloading(id);
    setError("");
    try {
      const { url } = await consultationDocumentRequest(id);
      window.location.assign(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Téléchargement impossible.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <DocumentGroup title="Pièces du dossier">
      <PortalFeedback error={error} />
      {!available && !error && <p role="status" className="text-sm text-[#686158]">Chargement des pièces…</p>}
      {available && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {consultationDocuments.map(({ id, label, icon: Icon }) => {
            const uploaded = documents.find((name) => name.startsWith(`${id}-`));
            return (
              <li key={id} className="space-y-3 rounded-xl border border-[#eadbc9] bg-[#fffaf4] p-4">
                <div className="flex items-center gap-3">
                  <Icon size={20} className="text-[#9f1118]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-extrabold">{label}</p>
                    <p className="text-xs text-[#686158]">{uploaded ? "Pièce envoyée" : available[id] ? "Déjà au dossier" : "Pièce manquante"}</p>
                  </div>
                </div>
                {uploaded || available[id] ? (
                  <button type="button" onClick={() => void (uploaded ? onOpen(uploaded) : download(id))}
                    disabled={downloading !== null} aria-label={`Télécharger ${label}`} className={button}>
                    {downloading === id ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={15} aria-hidden="true" />}
                    Télécharger
                  </button>
                ) : (
                  <form onSubmit={(event) => onUpload(event, id)} className="space-y-2">
                    <label className="block text-sm font-bold">{`Ajouter le ${label}`}
                      <input name="document" type="file" accept={fileTypes.join(",")} required disabled={busy} className={input} />
                    </label>
                    <p className="text-xs text-[#686158]">PDF, JPG ou PNG, 5 Mo maximum.</p>
                    <button className={button} disabled={busy}><Upload size={16} aria-hidden="true" /> Envoyer</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DocumentGroup>
  );
}

function ProfileInfo({ title, icon: Icon, items }: {
  title: string;
  icon: typeof UserRound;
  items: [string, string | null][];
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[#eadbc9] bg-white/70 p-4">
      <h3 className="flex items-center gap-2 border-b border-[#eadbc9] pb-3 text-sm font-extrabold">
        <Icon size={17} className="text-[#bd1117]" aria-hidden="true" />{title}
      </h3>
      <dl className="space-y-3 pt-3">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold text-[#686158]">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-bold">{value || "Non renseigné"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Followup({ item }: { item: CandidateFollowup }) {
  return (
    <li className="break-words py-3 first:pt-0 last:pb-0">
      <p className="font-bold">{item.title}</p>
      {item.scheduled_at && <time dateTime={item.scheduled_at} className="text-xs font-semibold text-[#9f1118]">{formatCoachingDate(item.scheduled_at)}</time>}
      {item.description && <p className="mt-1 whitespace-pre-wrap text-sm">{item.description}</p>}
    </li>
  );
}
