"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import {
  useEffect,
  useState,
  type ElementType,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileCheck2,
  Headphones,
  Laptop,
  Loader2,
  Mail,
  Moon,
  Phone,
  School,
  Sun,
  Users,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const levels = [
  "A1.1",
  "A1.2",
  "A2.1",
  "A2.2",
  "B1.1",
  "B1.2",
  "B2.1",
  "B2.2",
  "C1.1",
  "C1.2",
];

const formats = [
  {
    value: "Présentiel",
    description: "Apprenez en salle",
    icon: School,
  },
  {
    value: "En ligne",
    description: "Apprenez à distance",
    icon: Laptop,
  },
  {
    value: "Hybride",
    description: "Le meilleur des deux",
    icon: BookOpen,
  },
];

const availabilities = [
  { value: "Matin", icon: Sun },
  { value: "Après-midi", icon: Clock3 },
  { value: "Soir", icon: Moon },
  { value: "Week-end", icon: CalendarDays },
];

const frequentlyAskedQuestions = [
  {
    question: "Puis-je changer de niveau après le test ?",
    answer:
      "Oui. Le niveau sélectionné peut être modifié après l’évaluation de votre niveau d’allemand.",
  },
  {
    question: "Comment confirmer mon inscription ?",
    answer:
      "Après l’envoi du formulaire, notre équipe vous contactera pour vérifier votre demande et confirmer votre inscription.",
  },
  {
    question: "Quels sont les moyens de paiement ?",
    answer:
      "Les informations relatives au paiement vous seront communiquées après la validation de votre demande.",
  },
  {
    question: "Puis-je suivre les cours en ligne ?",
    answer:
      "Oui. TCA propose des cours en présentiel, entièrement en ligne et en mode hybride.",
  },
];

const stepItems = [
  { number: 1, label: "1. Vos informations" },
  { number: 2, label: "2. Votre formation" },
  { number: 3, label: "3. Confirmation" },
] as const;

export default function RegistrationPage() {
  const { tr } = useLanguage();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("");
  const [selectedAvailability, setSelectedAvailability] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const levelParam = params.get("level");
    if (!levelParam || !levels.includes(levelParam)) return;
    const timer = window.setTimeout(() => setSelectedLevel(levelParam), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function scrollToRegistration() {
    const el = document.getElementById("registration");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleNextStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    if (currentStep === 1) {
      if (
        !fullName.trim() ||
        !birthDate ||
        !email.trim() ||
        !phone.trim() ||
        !address.trim()
      ) {
        setErrorMsg("Veuillez remplir toutes vos informations personnelles.");
        return;
      }

      if (!/^[0-9]{8}$/.test(phone.trim())) {
        setErrorMsg("Veuillez saisir un numéro de téléphone valide (8 chiffres).");
        return;
      }

      setCurrentStep(2);
      scrollToRegistration();
      return;
    }

    if (currentStep === 2) {
      if (!selectedLevel) {
        setErrorMsg("Veuillez sélectionner un niveau.");
        return;
      }

      if (!selectedFormat) {
        setErrorMsg("Veuillez sélectionner un format de cours.");
        return;
      }

      if (!selectedAvailability) {
        setErrorMsg("Veuillez sélectionner une disponibilité.");
        return;
      }

      if (!acceptedPrivacy) {
        setErrorMsg("Veuillez accepter la politique de confidentialité.");
        return;
      }

      setCurrentStep(3);
      scrollToRegistration();
    }
  }

  async function submitRegistration() {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();

      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          birthDate,
          email: normalizedEmail,
          phone: phone.trim(),
          address: address.trim(),
          level: selectedLevel,
          format: selectedFormat,
          availability: selectedAvailability,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          setCurrentStep(1);
        }
        setErrorMsg(
          data.error ||
            (res.status === 409
              ? "Cette adresse e-mail est déjà utilisée pour une inscription."
              : "Erreur lors de l'envoi de votre inscription.")
        );
        scrollToRegistration();
        return;
      }

      setSubmitted(true);
      scrollToRegistration();
    } catch {
      setErrorMsg("Impossible de contacter le serveur. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}
        <section className="relative bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-48 top-20 h-[340px] w-[780px] rounded-[50%] border border-red-200" />
          <div className="pointer-events-none absolute -left-40 top-28 h-[370px] w-[850px] rounded-[50%] border border-yellow-300" />

          <div className="relative mx-auto grid min-h-[570px] max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div className="relative z-10">
              <h1 className="max-w-xl font-serif text-5xl font-bold leading-[1.06] text-[#211f1c] md:text-6xl">
                {tr("Commencez votre parcours")}{" "}
                <span className="text-[#df171d]">{tr("avec TCA")}</span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-[#686158]">
                {tr("Inscrivez-vous à nos cours d’allemand en présentiel, en ligne ou en mode hybride.")}
              </p>

              <div className="mt-7 space-y-4">
                {[
                  "Processus d’inscription simple et rapide",
                  "Accompagnement personnalisé",
                  "Choix flexible selon vos besoins",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm text-[#686158]"
                  >
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-[#e7aa18]"
                    />
                    <span>{tr(item)}</span>
                  </div>
                ))}
              </div>

              <a
                href="#registration"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
              >
                {tr("Commencer mon inscription")}
                <ArrowRight size={18} />
              </a>
            </div>

            <div className="relative min-h-[410px] md:min-h-[480px]">
              <div className="absolute inset-0 overflow-hidden rounded-[105px_18px_105px_18px]">
                <Image
                  src="/images/registration-hero.png"
                  alt={tr("Étudiant remplissant son inscription chez TCA")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute left-4 top-20 z-10 w-52 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-14">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
                    <FileCheck2 size={21} />
                  </div>

                  <div>
                    <p className="font-serif font-bold">{tr("Inscription simple")}</p>
                    <p className="mt-2 text-xs leading-5 text-[#746c63]">
                      {tr("Un formulaire clair et rapide à compléter")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex h-0.5 overflow-hidden">
                  <span className="w-1/3 bg-[#171717]" />
                  <span className="w-1/3 bg-[#df171d]" />
                  <span className="w-1/3 bg-[#e7aa18]" />
                </div>
              </div>

              <div className="absolute bottom-20 left-4 z-10 w-52 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-14">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
                    <Users size={21} />
                  </div>

                  <div>
                    <p className="font-serif font-bold">
                      {tr("Accompagnement personnalisé")}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#746c63]">
                      {tr("Nos équipes vous guident à chaque étape")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex h-0.5 overflow-hidden">
                  <span className="w-1/3 bg-[#171717]" />
                  <span className="w-1/3 bg-[#df171d]" />
                  <span className="w-1/3 bg-[#e7aa18]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ÉTAPES */}
        <section
          id="registration"
          className="mx-auto max-w-6xl px-5 pb-8 pt-16 lg:px-8"
        >
          <div className="text-center">
            <h2 className="font-serif text-4xl font-bold">
              {tr("Inscrivez-vous en quelques étapes")}
            </h2>

            <div className="mx-auto mt-4 flex h-0.5 w-20">
              <span className="w-1/3 bg-[#171717]" />
              <span className="w-1/3 bg-[#df171d]" />
              <span className="w-1/3 bg-[#e7aa18]" />
            </div>
          </div>

          <div className="relative mt-12 grid grid-cols-3 text-center">
            <div className="absolute left-[16.66%] right-[16.66%] top-6 border-t border-dashed border-[#d8c3ab]" />

            {stepItems.map((step) => {
              const isCompleted = submitted || currentStep > step.number;
              const isActive = !submitted && currentStep === step.number;

              return (
                <div key={step.number} className="relative z-10">
                  <span
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border font-bold transition ${
                      isCompleted
                        ? "border-green-600 bg-green-600 text-white"
                        : isActive
                        ? "border-[#df171d] bg-[#df171d] text-white"
                        : "border-[#d8c3ab] bg-[#fffdf8] text-[#746c63]"
                    }`}
                  >
                    {isCompleted ? <Check size={20} /> : step.number}
                  </span>

                  <p
                    className={`mt-4 text-sm font-semibold transition ${
                      isCompleted
                        ? "text-green-700"
                        : isActive
                        ? "text-[#df171d]"
                        : "text-[#686158]"
                    }`}
                  >
                    {tr(step.label)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FORMULAIRE MULTI-ÉTAPES */}
        <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          {submitted ? (
            <div className="mx-auto max-w-3xl rounded-3xl border border-green-200 bg-green-50 p-10 text-center shadow-sm">
              <CheckCircle2 size={60} className="mx-auto text-green-600" />

              <h2 className="mt-6 font-serif text-3xl font-bold text-green-800">
                {tr("Votre inscription a bien été enregistrée !")}
              </h2>

              <p className="mx-auto mt-4 max-w-xl leading-7 text-green-700">
                {tr("Merci")} <span className="font-semibold">{fullName}</span>{tr(". Votre demande d’inscription en niveau")}{" "}
                <span className="font-semibold">{selectedLevel}</span> (
                {tr(selectedFormat)}{tr(") a bien été transmise à notre équipe. Nous vous contacterons très prochainement pour la suite.")}
              </p>

              <Link
                href="/"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-7 py-3.5 font-semibold text-white transition hover:bg-[#bd1117]"
              >
                {tr("Retour à l’accueil")}
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_24px_70px_rgba(71,53,35,0.12)] lg:grid-cols-[1.4fr_0.6fr]">
              <div className="p-7 md:p-10">
                {errorMsg && (
                  <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#bd1117]">
                    {tr(errorMsg)}
                  </div>
                )}

                {/* ÉTAPE 1 : VOS INFORMATIONS */}
                {currentStep === 1 && (
                  <form onSubmit={handleNextStep}>
                    <h2 className="font-serif text-2xl font-bold">
                      {tr("1. Vos informations personnelles")}
                    </h2>
                    <p className="mt-1 text-sm text-[#746c63]">
                      {tr("Renseignez vos coordonnées pour préparer votre dossier.")}
                    </p>

                    <div className="mt-7 grid gap-5 md:grid-cols-2">
                      <FormField label={tr("Nom et prénom")}>
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={tr("Entrez votre nom et prénom")}
                          className="registration-input"
                        />
                      </FormField>

                      <FormField label={tr("Date de naissance")}>
                        <input
                          type="date"
                          name="birthDate"
                          required
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                          className="registration-input"
                        />
                      </FormField>

                      <FormField label={tr("Adresse e-mail")}>
                        <input
                          type="email"
                          name="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="exemple@email.com"
                          className="registration-input"
                        />
                      </FormField>

                      <FormField label={tr("Téléphone")}>
                        <div className="flex">
                          <span className="flex items-center rounded-l-lg border border-r-0 border-[#e6d8c7] bg-[#f1e7da] px-3 text-sm">
                            +216
                          </span>

                          <input
                            type="tel"
                            name="phone"
                            required
                            pattern="[0-9]{8}"
                            maxLength={8}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="XX XXX XXX"
                            className="w-full rounded-r-lg border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3.5 outline-none transition placeholder:text-[#9b9186] focus:border-[#df171d] focus:ring-2 focus:ring-[#df171d]/10"
                          />
                        </div>
                      </FormField>

                      <div className="md:col-span-2">
                        <FormField label={tr("Adresse")}>
                          <input
                            type="text"
                            name="address"
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder={tr("Entrez votre adresse complète")}
                            className="registration-input"
                          />
                        </FormField>
                      </div>
                    </div>

                    <div className="mt-9 flex justify-end">
                      <button
                        type="submit"
                        className="flex items-center gap-2 rounded-lg bg-[#df171d] px-8 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                      >
                        {tr("Continuer vers votre formation")}
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </form>
                )}

                {/* ÉTAPE 2 : VOTRE FORMATION */}
                {currentStep === 2 && (
                  <form onSubmit={handleNextStep}>
                    <h2 className="font-serif text-2xl font-bold">
                      {tr("2. Choisissez votre formation")}
                    </h2>
                    <p className="mt-1 text-sm text-[#746c63]">
                      {tr("Sélectionnez le niveau, le format et vos disponibilités.")}
                    </p>

                    <p className="mt-7 text-sm font-semibold">
                      {tr("Niveau souhaité")}
                    </p>

                    <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                      {levels.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setSelectedLevel(level)}
                          className={`rounded-lg border px-2 py-3 text-sm transition ${
                            selectedLevel === level
                              ? "border-[#df171d] bg-[#df171d] font-semibold text-white"
                              : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#df171d] hover:bg-[#f8e8e5] hover:text-[#df171d]"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>

                    <p className="mt-7 text-sm font-semibold">{tr("Format du cours")}</p>

                    <div className="mt-3 grid gap-4 md:grid-cols-3">
                      {formats.map((format) => {
                        const Icon = format.icon;

                        return (
                          <button
                            key={format.value}
                            type="button"
                            onClick={() => setSelectedFormat(format.value)}
                            className={`rounded-xl border p-5 text-left transition ${
                              selectedFormat === format.value
                                ? "border-[#df171d] bg-[#f8e8e5]"
                                : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#df171d] hover:bg-[#fbf7f0]"
                            }`}
                          >
                            <Icon size={28} className="text-[#df171d]" />

                            <p className="mt-4 font-semibold">{tr(format.value)}</p>

                            <p className="mt-1 text-xs text-[#746c63]">
                              {tr(format.description)}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-7 text-sm font-semibold">{tr("Disponibilité")}</p>

                    <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                      {availabilities.map((availability) => {
                        const Icon = availability.icon;

                        return (
                          <button
                            key={availability.value}
                            type="button"
                            onClick={() =>
                              setSelectedAvailability(availability.value)
                            }
                            className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm transition ${
                              selectedAvailability === availability.value
                                ? "border-[#df171d] bg-[#f8e8e5] text-[#df171d]"
                                : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#df171d] hover:bg-[#fbf7f0]"
                            }`}
                          >
                            <Icon size={18} />
                            {tr(availability.value)}
                          </button>
                        );
                      })}
                    </div>

                    <label className="mt-7 flex items-start gap-3 text-sm text-[#686158]">
                      <input
                        type="checkbox"
                        required
                        checked={acceptedPrivacy}
                        onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#df171d]"
                      />

                      <span>
                        {tr("J’accepte la")}{" "}
                        <Link
                          href="/politique-de-confidentialite"
                          className="text-[#df171d] underline"
                        >
                          {tr("politique de confidentialité")}
                        </Link>
                        .
                      </span>
                    </label>

                    <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setCurrentStep(1);
                          scrollToRegistration();
                        }}
                        className="flex items-center gap-2 rounded-lg border border-[#e6d8c7] bg-[#fffdf8] px-6 py-4 font-semibold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
                      >
                        <ArrowLeft size={18} />
                        {tr("Retour")}
                      </button>

                      <button
                        type="submit"
                        className="flex items-center gap-2 rounded-lg bg-[#df171d] px-8 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                      >
                        {tr("Continuer vers la confirmation")}
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </form>
                )}

                {/* ÉTAPE 3 : CONFIRMATION (LECTURE SEULE) */}
                {currentStep === 3 && (
                  <div>
                    <h2 className="font-serif text-2xl font-bold">
                      {tr("3. Confirmation de votre inscription")}
                    </h2>
                    <p className="mt-1 text-sm text-[#746c63]">
                      {tr("Vérifiez vos informations ci-dessous avant de valider définitivement votre inscription.")}
                    </p>

                    <div className="mt-7 space-y-6">
                      <div className="rounded-2xl border border-[#e6d8c7] bg-[#fbf7f0] p-6">
                        <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                          {tr("Informations personnelles")}
                        </h3>

                        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                          <SummaryItem label={tr("Nom et prénom")} value={fullName} />
                          <SummaryItem
                            label={tr("Date de naissance")}
                            value={birthDate}
                          />
                          <SummaryItem label={tr("Adresse e-mail")} value={email} />
                          <SummaryItem
                            label={tr("Téléphone")}
                            value={`+216 ${phone}`}
                          />
                          <div className="sm:col-span-2">
                            <SummaryItem label={tr("Adresse")} value={address} />
                          </div>
                        </dl>
                      </div>

                      <div className="rounded-2xl border border-[#e6d8c7] bg-[#fbf7f0] p-6">
                        <h3 className="font-serif text-lg font-bold text-[#211f1c]">
                          {tr("Formation choisie")}
                        </h3>

                        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                          <SummaryItem
                            label={tr("Niveau souhaité")}
                            value={selectedLevel}
                          />
                          <SummaryItem
                            label={tr("Format du cours")}
                            value={tr(selectedFormat)}
                          />
                          <SummaryItem
                            label={tr("Disponibilité")}
                            value={tr(selectedAvailability)}
                          />
                        </dl>
                      </div>
                    </div>

                    <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setErrorMsg(null);
                          setCurrentStep(2);
                          scrollToRegistration();
                        }}
                        className="flex items-center gap-2 rounded-lg border border-[#e6d8c7] bg-[#fffdf8] px-6 py-4 font-semibold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d] disabled:opacity-50"
                      >
                        <ArrowLeft size={18} />
                        {tr("Retour")}
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={submitRegistration}
                        className="flex items-center gap-2 rounded-lg bg-[#df171d] px-8 py-4 font-semibold text-white transition hover:bg-[#bd1117] disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            {tr("Validation en cours...")}
                          </>
                        ) : (
                          <>
                            {tr("Confirmer mon inscription")}
                            <CheckCircle2 size={18} />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* COLONNE DROITE */}
              <aside className="relative overflow-hidden border-l border-[#e6d8c7] bg-[#efe4d5] p-6 md:p-8">
                <div className="relative min-h-[245px] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/registration-berlin.png"
                    alt={tr("Berlin en Allemagne")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 35vw"
                    className="object-cover"
                  />
                </div>

                <div className="mt-5 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm">
                  <h3 className="font-serif text-2xl font-bold">
                    {tr("Besoin d’aide ?")}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#746c63]">
                    {tr("Notre équipe est là pour vous accompagner.")}
                  </p>

                  <div className="mt-6 space-y-4">
                    <a
                      href="tel:+21621404200"
                      className="flex items-center gap-3 text-sm"
                    >
                      <Phone size={19} className="text-[#df171d]" />
                      +216 21 404 200
                    </a>

                    <a
                      href="mailto:t.careers.academy@gmail.com"
                      className="flex items-start gap-3 break-all text-sm"
                    >
                      <Mail
                        size={19}
                        className="mt-0.5 shrink-0 text-[#df171d]"
                      />
                      t.careers.academy@gmail.com
                    </a>
                  </div>
                </div>

                <div className="mt-9 space-y-7">
                  <SideBenefit
                    icon={CheckCircle2}
                    title={tr("Réponse rapide")}
                    description={tr("Nous vous répondons dans les meilleurs délais.")}
                  />

                  <SideBenefit
                    icon={Users}
                    title={tr("Suivi personnalisé")}
                    description={tr("Un conseiller dédié vous accompagne.")}
                  />

                  <SideBenefit
                    icon={Headphones}
                    title={tr("Choix flexible")}
                    description={tr("Plusieurs formats et horaires disponibles.")}
                  />
                </div>

                <div className="pointer-events-none absolute -bottom-10 -right-28 h-52 w-96 rounded-[50%] border border-[#df171d]" />
                <div className="pointer-events-none absolute -bottom-16 -right-28 h-52 w-[420px] rounded-[50%] border border-[#e7aa18]" />
                <div className="pointer-events-none absolute -bottom-24 -right-24 h-52 w-[440px] rounded-[50%] border border-[#171717]" />
              </aside>
            </div>
          )}
        </section>

        {/* PROCESSUS */}
        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="text-center">
              <h2 className="font-serif text-4xl font-bold">
                {tr("Comment se déroule l’inscription ?")}
              </h2>

              <div className="mx-auto mt-4 flex h-0.5 w-20">
                <span className="w-1/3 bg-[#171717]" />
                <span className="w-1/3 bg-[#df171d]" />
                <span className="w-1/3 bg-[#e7aa18]" />
              </div>
            </div>

            <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <ProcessStep
                icon={FileCheck2}
                number="1"
                title={tr("Remplissez le formulaire")}
                description={tr("Complétez vos informations personnelles et vos préférences.")}
                color="bg-[#f7e9cc] text-[#171717]"
              />

              <ProcessStep
                icon={CheckCircle2}
                number="2"
                title={tr("Validation de votre demande")}
                description={tr("Notre équipe vérifie votre demande et vous contacte.")}
                color="bg-[#e7aa18] text-[#171717]"
              />

              <ProcessStep
                icon={CreditCard}
                number="3"
                title={tr("Confirmation et paiement")}
                description={tr("Confirmez votre inscription et effectuez le paiement.")}
                color="bg-[#df171d] text-white"
              />

              <ProcessStep
                icon={School}
                number="4"
                title={tr("Début de la formation")}
                description={tr("Recevez vos accès et commencez votre formation.")}
                color="bg-[#171717] text-white"
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-5xl px-5 py-20">
          <div className="text-center">
            <h2 className="font-serif text-4xl font-bold">
              {tr("Questions fréquentes")}
            </h2>

            <div className="mx-auto mt-4 h-0.5 w-16 bg-[#df171d]" />
          </div>

          <div className="mt-10 space-y-3">
            {frequentlyAskedQuestions.map((faq, index) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenQuestion(openQuestion === index ? null : index)
                  }
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left"
                >
                  <span className="flex items-center gap-4 font-semibold">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#df171d] text-[#df171d]">
                      ?
                    </span>
                    {tr(faq.question)}
                  </span>

                  <span className="text-xl text-[#df171d]">
                    {openQuestion === index ? "−" : "+"}
                  </span>
                </button>

                {openQuestion === index && (
                  <p className="border-t border-[#e6d8c7] bg-[#fbf7f0] px-6 py-5 text-sm leading-7 text-[#686158] sm:px-16">
                    {tr(faq.answer)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[#df171d] px-5 py-7 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 md:flex-row">
            <h2 className="font-serif text-2xl font-bold">
              {tr("Une question avant de vous inscrire ?")}
            </h2>

            <Link
              href="/contact"
              className="flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold transition hover:bg-white hover:text-[#df171d]"
            >
              {tr("Nous contacter")}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  const { tr } = useLanguage();
  return (
    <div>
      <dt className="text-xs text-[#746c63]">{tr(label)}</dt>
      <dd className="mt-1 font-semibold text-[#211f1c]">{value}</dd>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const { tr } = useLanguage();
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold">{tr(label)}</label>
      {children}
    </div>
  );
}

function SideBenefit({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description: string;
}) {
  const { tr } = useLanguage();
  return (
    <div className="relative z-10 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f7e9cc]">
        <Icon size={20} />
      </div>

      <div>
        <p className="font-semibold">{tr(title)}</p>
        <p className="mt-1 text-xs leading-5 text-[#746c63]">
          {tr(description)}
        </p>
      </div>
    </div>
  );
}

function ProcessStep({
  icon: Icon,
  number,
  title,
  description,
  color,
}: {
  icon: ElementType;
  number: string;
  title: string;
  description: string;
  color: string;
}) {
  const { tr } = useLanguage();
  return (
    <article className="text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${color}`}
      >
        <Icon size={26} />
      </div>

      <h3 className="mt-5 font-serif text-lg font-bold">
        {number}. {tr(title)}
      </h3>

      <p className="mt-3 text-sm leading-6 text-[#686158]">{tr(description)}</p>
    </article>
  );
}