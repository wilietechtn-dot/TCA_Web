"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
  GraduationCap,
  IdCard,
  LockKeyhole,
  MessageCircle,
  Search,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const steps = ["Coordonnées", "Votre projet", "Passeport", "Vérification"];

const projects = [
  { label: "Ausbildung", icon: GraduationCap },
  { label: "Études universitaires", icon: Building2 },
  { label: "Recherche d’emploi", icon: BriefcaseBusiness },
  { label: "Chancenkarte", icon: IdCard },
];

const MAX_PROJECTS = 3;

const faqs = [
  [
    "Quels formats de fichiers sont acceptés ?",
    "Les documents PDF, JPG et PNG sont acceptés, avec une taille maximale de 10 Mo par fichier.",
  ],
  [
    "Puis-je compléter mon dossier plus tard ?",
    "Oui. Votre demande peut être enregistrée et complétée après le premier échange avec notre équipe.",
  ],
  [
    "Comment mon passeport sera-t-il utilisé ?",
    "Il est uniquement utilisé pour analyser et préparer votre projet. Il reste confidentiel.",
  ],
  [
    "Quand serai-je contacté après l’envoi ?",
    "Un conseiller TCA vous contactera généralement dans un délai de 24 à 48 heures ouvrables.",
  ],
];

const MAX_PASSPORT_BYTES = 10 * 1024 * 1024; // 10 Mo

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { tr } = useLanguage();
  return (
    <label className="space-y-2 text-sm font-semibold text-[#211f1c]">
      <span>{tr(label)}</span>
      <input
        {...props}
        className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none transition placeholder:text-[#9b9186] hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const { tr } = useLanguage();
  return (
    <label className="space-y-2 text-sm font-semibold text-[#211f1c]">
      <span>{tr(label)}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none transition focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
      >
        {children}
      </select>
    </label>
  );
}

function UploadBox({
  title,
  hint,
  files,
  onFilesChange,
  required = false,
  multiple = false,
}: {
  title: string;
  hint: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  required?: boolean;
  multiple?: boolean;
}) {
  const { tr } = useLanguage();
  return (
    <label className="group flex min-h-44 cursor-pointer flex-col justify-between rounded-2xl border border-dashed border-[#d9cbbb] bg-[#fffdf8] p-5 transition hover:border-[#df171d] hover:bg-[#fff9f3]">
      <input
        type="file"
        multiple={multiple}
        required={required && files.length === 0}
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => {
          const selected = Array.from(e.target.files ?? []);
          onFilesChange(selected);
        }}
      />
      <div>
        <FileText className="mb-4 text-[#df171d]" size={30} />
        <h4 className="font-serif text-lg font-bold">
          {tr(title)} {required && <span className="text-[#df171d]">*</span>}
        </h4>
        <p className="mt-2 text-sm text-[#686158]">{tr(hint)}</p>
        <p className="mt-1 text-xs text-[#8f867d]">
          {tr("PDF, JPG ou PNG • 10 Mo maximum")}
        </p>
        {files.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs font-semibold text-[#24723d]">
            {files.map((file) => (
              <li key={file.name} className="truncate">
                ✓ {file.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-[#df171d] px-4 py-2 text-sm font-semibold text-[#df171d] group-hover:bg-[#df171d] group-hover:text-white">
        <Upload size={16} />{" "}
        {files.length > 0
          ? tr("Modifier")
          : tr(multiple ? "Choisir des fichiers" : "Choisir un fichier")}
      </span>
    </label>
  );
}

export default function PreparationDossierPage() {
  const { tr } = useLanguage();
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Étape 1 : Coordonnées
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [nationality, setNationality] = useState("");

  // Étape 2 : Votre projet (1 à 3 choix)
  const [selectedProjects, setSelectedProjects] = useState<string[]>([
    "Ausbildung",
  ]);
  const [domain, setDomain] = useState("");
  const [germanLevel, setGermanLevel] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [motivation, setMotivation] = useState("");

  // Étape 3 : Passeport obligatoire
  const [passportFiles, setPassportFiles] = useState<File[]>([]);

  // Étape 4 : Validation
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  function toggleProject(label: string) {
    setErrorMsg(null);
    setSelectedProjects((prev) => {
      if (prev.includes(label)) {
        return prev.filter((item) => item !== label);
      }
      if (prev.length >= MAX_PROJECTS) {
        setErrorMsg("Vous pouvez sélectionner jusqu’à {max} choix maximum.");
        return prev;
      }
      return [...prev, label];
    });
  }

  function scrollToForm() {
    const el = document.getElementById("formulaire");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function handlePassportChange(selected: File[]) {
    setErrorMsg(null);
    const file = selected[0];
    if (file && file.size > MAX_PASSPORT_BYTES) {
      setErrorMsg("Le passeport ne doit pas dépasser 10 Mo.");
      setPassportFiles([]);
      return;
    }
    setPassportFiles(selected);
  }

  async function isEmailAlreadyUsed(normalizedEmail: string): Promise<boolean> {
    const checkRes = await fetch("/api/dossiers", { cache: "no-store" }).catch(
      () => null
    );
    if (!checkRes || !checkRes.ok) return false;

    const existingData = await checkRes.json().catch(() => ({}));
    const list: Array<Record<string, unknown>> = Array.isArray(
      existingData.dossiers
    )
      ? existingData.dossiers
      : [];

    return list.some(
      (item) =>
        String(item.email ?? "").trim().toLowerCase() === normalizedEmail
    );
  }

  async function nextStep() {
    setErrorMsg(null);

    if (step === 1) {
      const normalizedEmail = email.trim().toLowerCase();

      if (
        !fullName.trim() ||
        !birthDate ||
        !normalizedEmail ||
        !phone.trim() ||
        !address.trim() ||
        !nationality.trim()
      ) {
        setErrorMsg("Veuillez remplir toutes vos coordonnées.");
        return;
      }

      setCheckingEmail(true);
      try {
        const duplicate = await isEmailAlreadyUsed(normalizedEmail);
        if (duplicate) {
          setErrorMsg(
            "Cette adresse e-mail a déjà été utilisée pour un dossier. Un seul dossier par adresse e-mail est autorisé."
          );
          return;
        }
      } finally {
        setCheckingEmail(false);
      }
    }

    if (step === 2) {
      if (selectedProjects.length === 0) {
        setErrorMsg("Veuillez sélectionner au moins 1 projet (3 maximum).");
        return;
      }

      if (selectedProjects.length > MAX_PROJECTS) {
        setErrorMsg("Vous pouvez sélectionner jusqu’à {max} choix maximum.");
        return;
      }

      if (!domain || !germanLevel) {
        setErrorMsg(
          "Veuillez sélectionner votre domaine souhaité et votre niveau d’allemand."
        );
        return;
      }
    }

    if (step === 3) {
      if (passportFiles.length === 0) {
        setErrorMsg("Veuillez importer votre passeport obligatoire.");
        return;
      }
    }

    setStep((value) => Math.min(4, value + 1));
    scrollToForm();
  }

  function previousStep() {
    setErrorMsg(null);
    setStep((value) => Math.max(1, value - 1));
    scrollToForm();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    const normalizedEmail = email.trim().toLowerCase();

    if (selectedProjects.length === 0 || selectedProjects.length > MAX_PROJECTS) {
      setErrorMsg("Veuillez sélectionner entre 1 et 3 projets.");
      return;
    }

    if (passportFiles.length === 0) {
      setErrorMsg("Veuillez importer votre passeport obligatoire.");
      return;
    }

    if (!acceptedPrivacy) {
      setErrorMsg("Veuillez accepter la politique de confidentialité.");
      return;
    }

    setSubmitting(true);

    try {
      const duplicate = await isEmailAlreadyUsed(normalizedEmail);
      if (duplicate) {
        setErrorMsg(
          "Cette adresse e-mail a déjà été utilisée pour un dossier. Un seul dossier par adresse e-mail est autorisé."
        );
        setSubmitting(false);
        return;
      }

      const projectSummary = selectedProjects.join(", ");

      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("birthDate", birthDate);
      formData.append("email", normalizedEmail);
      formData.append("phone", phone.trim());
      formData.append("address", address.trim());
      formData.append("nationality", nationality.trim());
      formData.append("project", projectSummary);
      formData.append("projects", JSON.stringify(selectedProjects));
      formData.append("domain", domain);
      formData.append("germanLevel", germanLevel);
      if (departureDate) formData.append("departureDate", departureDate);
      if (motivation.trim()) formData.append("motivation", motivation.trim());
      formData.append("passport", passportFiles[0]);

      const response = await fetch("/api/dossiers", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 409) {
        setErrorMsg(
          data?.error ??
            "Cette adresse e-mail a déjà été utilisée pour un dossier."
        );
        setSubmitting(false);
        return;
      }

      if (!response.ok) {
        setErrorMsg(
          data?.error ?? "Une erreur est survenue lors de l’envoi du dossier."
        );
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      scrollToForm();
    } catch {
      setErrorMsg("Erreur réseau. Veuillez réessayer dans quelques instants.");
    } finally {
      setSubmitting(false);
    }
  }

  const projectSummary = selectedProjects.map((project) => tr(project)).join(", ");

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
      <Header />

      {/* HERO */}
      <section className="relative border-b border-[#e6d8c7] bg-[#fbf7f0]">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="relative flex min-h-[520px] flex-col justify-center px-6 py-20 lg:px-10">
            <div className="absolute -left-36 top-12 h-72 w-72 rounded-full border border-[#df171d]/15" />
            <div className="absolute left-20 top-24 h-80 w-80 rounded-full border border-[#e7aa18]/20" />
            <div className="relative max-w-xl">
              <h1 className="font-serif text-5xl font-bold leading-[1.08] md:text-6xl">
                {tr("Préparez")} <span className="text-[#df171d]">{tr("votre dossier")}</span>
                <br />
                {tr("pour l’Allemagne")}
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-[#686158]">
                {tr("Déposez vos informations et votre passeport. Notre équipe vous accompagne dans la préparation et la vérification de votre dossier.")}
              </p>
              <div className="mt-7 flex flex-wrap gap-6 text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <LockKeyhole className="text-[#df171d]" size={20} /> {tr("Données confidentielles")}
                </span>
                <span className="flex items-center gap-2">
                  <UserRound className="text-[#e7aa18]" size={20} /> {tr("Suivi personnalisé")}
                </span>
              </div>
              <Link
                href="#formulaire"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#df171d] px-6 py-3.5 font-bold text-white shadow-lg shadow-[#df171d]/15 transition hover:bg-[#bd1117]"
              >
                {tr("Commencer ma demande")} <ArrowRight size={19} />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[460px] overflow-hidden rounded-bl-[90px] lg:min-h-[520px]">
            <Image
              src="/images/preparation-dossier-hero.png"
              alt={tr("Conseillère TCA préparant un dossier avec un étudiant")}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#fbf7f0]/15 to-transparent" />
            <div className="absolute left-6 top-24 space-y-4 md:left-8">
              {[
                {
                  icon: FileCheck2,
                  title: "Dossier structuré",
                  text: "Nous organisons votre dossier étape par étape.",
                },
                {
                  icon: ShieldCheck,
                  title: "Passeport sécurisé",
                  text: "Votre document est traité en toute confidentialité.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="w-64 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8]/95 p-5 shadow-xl backdrop-blur"
                >
                  <div className="flex gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#df171d] text-white">
                      <Icon size={19} />
                    </span>
                    <div>
                      <h3 className="font-serif text-lg font-bold">{tr(title)}</h3>
                      <p className="mt-1 text-xs leading-5 text-[#686158]">
                        {tr(text)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex h-1 overflow-hidden rounded-full">
                    <span className="w-1/3 bg-[#211f1c]" />
                    <span className="w-1/3 bg-[#df171d]" />
                    <span className="w-1/3 bg-[#e7aa18]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FORMULAIRE ÉTAPE PAR ÉTAPE */}
      <section
        id="formulaire"
        className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 pb-20"
      >
        <div className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-xl md:p-8">
          <div className="grid grid-cols-4 gap-2">
            {steps.map((label, index) => {
              const number = index + 1;
              const isCompleted = submitted || step > number;
              const isActive = !submitted && step === number;
              return (
                <div
                  key={label}
                  className="relative flex flex-col items-center gap-3 text-center"
                >
                  {index < 3 && (
                    <span className="absolute left-[56%] top-5 hidden h-px w-[88%] border-t border-dashed border-[#cdbdaa] sm:block" />
                  )}
                  <span
                    className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border text-sm font-bold transition ${
                      isCompleted
                        ? "border-green-600 bg-green-600 text-white"
                        : isActive
                        ? "border-[#df171d] bg-[#df171d] text-white"
                        : "border-[#d9cbbb] bg-[#fbf7f0]"
                    }`}
                  >
                    {isCompleted ? <Check size={18} /> : number}
                  </span>
                  <span
                    className={`text-xs font-semibold sm:text-sm ${
                      isCompleted
                        ? "text-green-700"
                        : isActive
                        ? "text-[#df171d]"
                        : "text-[#686158]"
                    }`}
                  >
                    {number}. {tr(label)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {submitted ? (
          <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-green-200 bg-green-50 p-10 text-center shadow-sm">
            <CheckCircle2 size={60} className="mx-auto text-green-600" />
            <h2 className="mt-6 font-serif text-3xl font-bold text-green-800">
              {tr("Votre dossier a bien été envoyé !")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-green-700">
              {tr("Merci")} <span className="font-semibold">{fullName}</span>{tr(". Votre demande pour")}{" "}
              <span className="font-semibold">{projectSummary}</span> {tr("a bien été enregistrée. Un conseiller TCA vous contactera sous 24 à 48 heures.")}
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#df171d] px-7 py-3.5 font-bold text-white transition hover:bg-[#bd1117]"
            >
              {tr("Retour à l’accueil")} <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm md:p-8"
            >
              <div className="mb-7 flex items-center justify-between border-b border-[#e6d8c7] pb-5">
                <h2 className="font-serif text-2xl font-bold">
                  {step}. {steps[step - 1]}
                </h2>
                <span className="text-sm font-semibold text-[#686158]">
                  {tr("Étape")} {step} {tr("sur 4")}
                </span>
              </div>

              {errorMsg && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#bd1117]">
                  {tr(errorMsg, { max: MAX_PROJECTS })}
                </div>
              )}

              {/* ÉTAPE 1 : COORDONNÉES */}
              {step === 1 && (
                <section>
                  <h3 className="mb-5 font-serif text-xl font-bold">
                    {tr("Informations du candidat")}
                  </h3>
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field
                      label={tr("Nom et prénom")}
                      placeholder={tr("Entrez votre nom et prénom")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Field
                      label={tr("Date de naissance")}
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                    />
                    <Field
                      label={tr("Adresse e-mail (unique)")}
                      type="email"
                      placeholder="exemple@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Field
                      label={tr("Téléphone")}
                      type="tel"
                      placeholder="+216 XX XXX XXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <Field
                      label={tr("Adresse")}
                      placeholder={tr("Entrez votre adresse complète")}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                    <Field
                      label={tr("Nationalité")}
                      placeholder={tr("Ex. Tunisienne")}
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                    />
                  </div>
                </section>
              )}

              {/* ÉTAPE 2 : VOTRE PROJET */}
              {step === 2 && (
                <section className="space-y-6">
                  <div>
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-bold">
                        {tr("Votre projet en Allemagne")}
                      </h3>
                      <span className="text-xs font-semibold text-[#686158]">
                        {selectedProjects.length} / {MAX_PROJECTS} {tr("choix sélectionnés (1 à 3 choix possibles)")}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {projects.map(({ label, icon: Icon }) => {
                        const isSelected = selectedProjects.includes(label);
                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleProject(label)}
                            className={`relative flex min-h-24 items-center gap-3 rounded-xl border p-4 text-left font-semibold transition ${
                              isSelected
                                ? "border-[#df171d] bg-[#df171d]/5 text-[#df171d]"
                                : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#d6c4b0]"
                            }`}
                          >
                            <Icon size={26} /> {tr(label)}
                            {isSelected && (
                              <CheckCircle2
                                className="absolute right-2 top-2 fill-[#df171d] text-white"
                                size={19}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-3">
                    <SelectField
                      label={tr("Domaine souhaité")}
                      value={domain}
                      onChange={setDomain}
                    >
                      <option value="">{tr("Sélectionnez un domaine")}</option>
                      <option value="Informatique">{tr("Informatique")}</option>
                      <option value="Santé">{tr("Santé")}</option>
                      <option value="Hôtellerie">{tr("Hôtellerie")}</option>
                      <option value="Industrie">{tr("Industrie")}</option>
                    </SelectField>

                    <SelectField
                      label={tr("Niveau d’allemand actuel")}
                      value={germanLevel}
                      onChange={setGermanLevel}
                    >
                      <option value="">{tr("Sélectionnez votre niveau")}</option>
                      <option value="Débutant">{tr("Débutant")}</option>
                      <option value="A1">A1</option>
                      <option value="A2">A2</option>
                      <option value="B1">B1</option>
                      <option value="B2+">B2+</option>
                    </SelectField>

                    <Field
                      label={tr("Date de départ souhaitée")}
                      type="month"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                    />
                  </div>

                  <label className="block space-y-2 text-sm font-semibold">
                    <span>{tr("Parlez-nous brièvement de votre projet")}</span>
                    <textarea
                      rows={4}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder={tr("Décrivez vos objectifs et votre motivation...")}
                      className="w-full resize-none rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                    />
                  </label>
                </section>
              )}

              {/* ÉTAPE 3 : PASSEPORT OBLIGATOIRE */}
              {step === 3 && (
                <div>
                  <h3 className="mb-2 font-serif text-xl font-bold">
                    {tr("Ajoutez votre passeport")}{" "}
                    <span className="text-[#df171d]">*</span>
                  </h3>
                  <p className="mb-5 text-sm text-[#686158]">
                    {tr("La copie de votre passeport est obligatoire pour constituer et vérifier votre dossier.")}
                  </p>
                  <div className="max-w-md">
                    <UploadBox
                      title={tr("Passeport")}
                      hint="Déposez la copie obligatoire de votre passeport ici"
                      files={passportFiles}
                      onFilesChange={handlePassportChange}
                      required
                    />
                  </div>
                </div>
              )}

              {/* ÉTAPE 4 : VÉRIFICATION (LECTURE SEULE) */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#e6d8c7] bg-[#fbf7f0] p-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="text-[#df171d]" size={32} />
                      <div>
                        <h3 className="font-serif text-2xl font-bold">
                          {tr("Vérifiez votre demande")}
                        </h3>
                        <p className="text-sm text-[#686158]">
                          {tr("Relisez vos informations avant l’envoi définitif à l’équipe TCA.")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                      <div className="rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4">
                        <h4 className="font-serif text-base font-bold">
                          {tr("Coordonnées du candidat")}
                        </h4>
                        <dl className="mt-3 space-y-2 text-sm">
                          <SummaryRow label={tr("Nom complet")} value={fullName} />
                          <SummaryRow
                            label={tr("Date de naissance")}
                            value={birthDate}
                          />
                          <SummaryRow label={tr("E-mail")} value={email} />
                          <SummaryRow label={tr("Téléphone")} value={phone} />
                          <SummaryRow label={tr("Adresse")} value={address} />
                          <SummaryRow
                            label={tr("Nationalité")}
                            value={nationality}
                          />
                        </dl>
                      </div>

                      <div className="rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4">
                        <h4 className="font-serif text-base font-bold">
                          {tr("Projet & Passeport")}
                        </h4>
                        <dl className="mt-3 space-y-2 text-sm">
                          <SummaryRow
                            label={
                              selectedProjects.length > 1
                                ? tr("Projets")
                                : tr("Projet")
                            }
                            value={projectSummary}
                          />
                          <SummaryRow label={tr("Domaine")} value={tr(domain)} />
                          <SummaryRow
                            label={tr("Niveau d’allemand")}
                            value={tr(germanLevel)}
                          />
                          {departureDate && (
                            <SummaryRow
                              label={tr("Départ souhaité")}
                              value={departureDate}
                            />
                          )}
                          <SummaryRow
                            label={tr("Passeport")}
                            value={passportFiles[0]?.name ?? tr("Non ajouté")}
                          />
                        </dl>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 text-sm text-[#686158]">
                    <input
                      required
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                      className="mt-1 accent-[#df171d]"
                    />
                    <span>
                      {tr("Je confirme que les informations fournies sont exactes et j’accepte la")}{" "}
                      <Link
                        href="/politique-de-confidentialite"
                        className="font-semibold text-[#df171d] underline"
                      >
                        {tr("politique de confidentialité")}
                      </Link>
                      .
                    </span>
                  </label>
                </div>
              )}

              {/* BOUTONS DE NAVIGATION */}
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    disabled={submitting || checkingEmail}
                    onClick={previousStep}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d6c4b0] px-6 py-3 font-bold transition hover:border-[#df171d] hover:text-[#df171d] disabled:opacity-50"
                  >
                    <ArrowLeft size={18} /> {tr("Retour")}
                  </button>
                ) : (
                  <span />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    disabled={checkingEmail}
                    onClick={nextStep}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-7 py-3 font-bold text-white transition hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {checkingEmail ? (
                      tr("Vérification...")
                    ) : (
                      <>
                        {tr("Continuer")} <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-7 py-3 font-bold text-white transition hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      tr("Envoi en cours...")
                    ) : (
                      <>
                        {tr("Envoyer mon dossier")} <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>

            {/* RÉSUMÉ LATÉRAL */}
            <aside className="h-fit rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm lg:sticky lg:top-24">
              <h3 className="border-b border-[#e6d8c7] pb-4 font-serif text-xl font-bold">
                {tr("Votre dossier")}
              </h3>
              <div className="mt-5 space-y-5">
                {[
                  [
                    "Coordonnées",
                    step > 1
                      ? `${fullName} (${nationality})`
                      : tr("À compléter"),
                  ],
                  [
                    selectedProjects.length > 1 ? "Projets" : "Projet",
                    projectSummary || tr("À sélectionner (1 à 3 choix)"),
                  ],
                  [
                    "Passeport (obligatoire)",
                    passportFiles.length > 0
                      ? passportFiles[0].name
                      : tr("Non ajouté"),
                  ],
                ].map(([label, status], index) => (
                  <div key={label} className="flex gap-3">
                    <span
                      className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${
                        step > index + 1
                          ? "border-[#df171d] bg-[#df171d]"
                          : index === step - 1
                          ? "border-[#e7aa18]"
                          : "border-[#cfc7bc]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold">{tr(label)}</p>
                      <p className="truncate text-sm text-[#686158]">
                        {status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-[#ead9c4] bg-[#fbf2e5] p-4 text-sm text-[#686158]">
                <LockKeyhole className="mb-2 text-[#df171d]" size={20} />
                {tr("Votre passeport est utilisé uniquement pour l’étude de votre demande.")}
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* COMMENT ÇA FONCTIONNE */}
      <section className="bg-[#fbf7f0] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="text-center">
            <p className="font-semibold text-[#df171d]">{tr("Un parcours clair")}</p>
            <h2 className="mt-2 font-serif text-4xl font-bold">
              {tr("Comment ça fonctionne ?")}
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              [
                Upload,
                "1. Envoyez votre demande",
                "Remplissez le formulaire et déposez votre passeport.",
              ],
              [
                Search,
                "2. Analyse du dossier",
                "Notre équipe examine votre dossier avec attention.",
              ],
              [
                MessageCircle,
                "3. Échange avec un conseiller",
                "Nous vous contactons pour compléter si nécessaire.",
              ],
              [
                CheckCircle2,
                "4. Préparation et suivi",
                "Nous vous accompagnons jusqu’à votre départ.",
              ],
            ].map(([Icon, title, text], index) => {
              const StepIcon = Icon as React.ElementType;
              return (
                <div key={title as string} className="text-center">
                  <span
                    className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-white ${
                      index === 1
                        ? "bg-[#e7aa18]"
                        : index === 3
                        ? "bg-[#251f1b]"
                        : "bg-[#df171d]"
                    }`}
                  >
                    <StepIcon size={27} />
                  </span>
                  <h3 className="mt-5 font-serif text-lg font-bold">
                    {title as string}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#686158]">
                    {text as string}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-serif text-4xl font-bold">
            {tr("Questions fréquentes")}
          </h2>
          <div className="mt-8 space-y-3">
            {faqs.map(([question, answer]) => (
              <details
                key={question}
                className="group rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  {tr(question)}
                  <ChevronDown
                    className="transition group-open:rotate-180"
                    size={20}
                  />
                </summary>
                <p className="mt-4 max-w-3xl leading-7 text-[#686158]">
                  {tr(answer)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#df171d] py-7 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center md:flex-row md:text-left">
          <h2 className="font-serif text-2xl font-bold">
            {tr("Prêt à préparer votre projet en Allemagne ?")}
          </h2>
          <Link
            href="#formulaire"
            className="inline-flex items-center gap-2 rounded-xl border border-white px-5 py-3 font-bold"
          >
            {tr("Déposer mon dossier")} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const { tr } = useLanguage();
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-[#686158]">{tr(label)} :</dt>
      <dd className="text-right font-semibold text-[#211f1c]">{value}</dd>
    </div>
  );
}