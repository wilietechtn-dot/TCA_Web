"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import React, { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import Image from "next/image";
import SiteLayout from "@/components/layout/(site)/layout";
import {
  Headset,
  UserCheck,
  Heart,
  Send,
  Users,
  Mail,
  Phone,
  GraduationCap,
  MessageSquare,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
  Loader2,
  Upload,
  FileText,
  X,
} from "lucide-react";

interface ConsultationFormData {
  fullName: string;
  email: string;
  phone: string;
  germanLevel: string;
  message: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 Mo

export default function ConsultationPage() {
  const { tr } = useLanguage();
  const [formData, setFormData] = useState<ConsultationFormData>({
    fullName: "",
    email: "",
    phone: "",
    germanLevel: "",
    message: "",
  });

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [diplomaFile, setDiplomaFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const successRef = useRef<HTMLDivElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const diplomaInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateAndSetFile = (
    e: ChangeEvent<HTMLInputElement>,
    label: string,
    setter: (file: File | null) => void,
    inputRef: React.RefObject<HTMLInputElement | null>
  ) => {
    setErrorMsg("");
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setter(null);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(`Le fichier ${label} ne doit pas dépasser 5 Mo.`);
      if (inputRef.current) inputRef.current.value = "";
      setter(null);
      return;
    }

    setter(file);
  };

  const clearCv = () => {
    setCvFile(null);
    if (cvInputRef.current) {
      cvInputRef.current.value = "";
    }
  };

  const clearDiploma = () => {
    setDiplomaFile(null);
    if (diplomaInputRef.current) {
      diplomaInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const normalizedEmail = formData.email.trim().toLowerCase();

    if (
      !formData.fullName.trim() ||
      !normalizedEmail ||
      !formData.phone.trim() ||
      !formData.germanLevel ||
      !formData.message.trim()
    ) {
      setErrorMsg("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (!cvFile) {
      setErrorMsg("Veuillez importer votre CV obligatoire (PDF, JPG ou PNG).");
      return;
    }

    if (!diplomaFile) {
      setErrorMsg(
        "Veuillez importer votre diplôme obligatoire (PDF, JPG ou PNG)."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Vérification d'unicité de l'adresse e-mail
      const checkRes = await fetch("/api/consultations", {
        cache: "no-store",
      }).catch(() => null);

      if (checkRes && checkRes.ok) {
        const existingData = await checkRes.json();
        const existingList: Array<Record<string, unknown>> = Array.isArray(
          existingData.consultations
        )
          ? existingData.consultations
          : [];

        const emailAlreadyUsed = existingList.some(
          (item) =>
            String(item.email ?? "").trim().toLowerCase() === normalizedEmail
        );

        if (emailAlreadyUsed) {
          throw new Error(
            "Cette adresse e-mail a déjà été utilisée pour une demande de consultation."
          );
        }
      }

      const level = formData.germanLevel;
      const course =
        level === "debutant"
          ? "Orientation Débutant (A0)"
          : `Orientation Allemand ${level}`;

      const payload = new FormData();
      payload.append("candidateName", formData.fullName.trim());
      payload.append("email", normalizedEmail);
      payload.append("phone", formData.phone.trim());
      payload.append("level", level);
      payload.append("course", course);
      payload.append("message", formData.message.trim());
      payload.append("cv", cvFile);
      payload.append("diploma", diplomaFile);

      const response = await fetch("/api/consultations", {
        method: "POST",
        body: payload,
      });

      const data = await response.json();

      if (response.status === 409) {
        throw new Error(
          data.error ||
            "Cette adresse e-mail a déjà été utilisée pour une demande de consultation."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Une erreur est survenue lors de l'envoi."
        );
      }

      setIsSubmitted(true);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        germanLevel: "",
        message: "",
      });
      clearCv();
      clearDiploma();

      setTimeout(() => {
        successRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 50);

      setTimeout(() => setIsSubmitted(false), 6000);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer votre demande."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="relative min-h-screen overflow-hidden bg-[#f6f1e9] text-[#211f1c] selection:bg-[#df171d] selection:text-white">
        {/* Formes décoratives abstraites en arrière-plan */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 800"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-50 680 C 120 710, 220 780, 260 850 L -50 850 Z"
            fill="#df171d"
          />
          <path
            d="M0 150 Q 400 50, 750 380 T 1440 500 L 1440 800 L 0 800 Z"
            fill="#fbf2e5"
            opacity="0.7"
          />
          <path
            d="M1150 800 Q 1300 760, 1460 720 L 1460 820 Z"
            fill="#bd1117"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* COLONNE GAUCHE : Titre, Sous-titre & Avantages */}
            <div className="lg:col-span-5 lg:pt-4">
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#e6d8c7] bg-[#fffdf8] px-4 py-2 text-xs font-bold tracking-wider text-[#df171d] uppercase shadow-xs">
                <Headset className="h-4 w-4 stroke-[2.2]" />
                <span>{tr("CONSULTATION PERSONNALISÉE")}</span>
              </div>

              <h1 className="font-serif text-5xl leading-[1.08] font-bold tracking-tight text-[#211f1c] sm:text-6xl">
                {tr("Prenez votre")}{" "}
                <span className="mt-1 block text-[#df171d]">{tr("consultation")}</span>
              </h1>

              <p className="mt-6 max-w-md text-lg leading-8 text-[#686158]">
                {tr("Bénéficiez d'un accompagnement personnalisé avec nos experts pour choisir le meilleur parcours d'apprentissage.")}
              </p>

              <div className="mt-4 h-1 w-20 rounded-full bg-[#df171d]" />

              <div className="mt-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#e6d8c7] bg-[#fffdf8] text-[#df171d] shadow-xs">
                    <UserCheck className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#211f1c]">
                      {tr("Conseils personnalisés")}
                    </h2>
                    <p className="text-sm text-[#686158]">{tr("par nos experts")}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#e6d8c7] bg-[#fffdf8] text-[#e7aa18] shadow-xs">
                    <Heart className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#211f1c]">
                      {tr("Orientation adaptée")}
                    </h2>
                    <p className="text-sm text-[#686158]">
                      {tr("à votre niveau et vos objectifs")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#e6d8c7] bg-[#fffdf8] text-[#df171d] shadow-xs">
                    <Send className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#211f1c]">
                      {tr("Un accompagnement")}
                    </h2>
                    <p className="text-sm text-[#686158]">{tr("à chaque étape")}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* COLONNE DROITE : Image en arc + Formulaire superposé */}
            <div className="relative lg:col-span-7">
              <div className="relative mx-auto ml-auto w-full max-w-2xl">
                <div className="relative h-[300px] overflow-hidden rounded-bl-[140px] border-b-[10px] border-l-[10px] border-[#df171d] bg-[#fffdf8] shadow-xl sm:h-[360px] sm:rounded-bl-[180px]">
                  <Image
                    src="/images/image.png"
                    alt={tr("Conseillère Tunisian Careers Academy en entretien")}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 70vw, 60vw"
                    className="h-full w-full object-cover object-center"
                    priority={true}
                  />

                  <div className="pointer-events-none absolute top-6 right-8 hidden items-center gap-2 rounded-xl border border-[#e6d8c7] bg-[#fffdf8]/95 px-3.5 py-2 shadow-sm backdrop-blur sm:flex">
                    <div className="relative h-8 w-8">
                      <Image
                        src="/images/logo-tca.png"
                        alt={tr("Logo TCA")}
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <div className="text-[10px] leading-tight font-bold tracking-wider text-[#211f1c]">
                      TUNISIAN CAREERS
                      <br />
                      <span className="text-[#df171d]">ACADEMY</span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                id="formulaire"
                className="relative z-10 mx-auto -mt-16 max-w-xl rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-xl sm:-mt-20 sm:p-9 lg:mr-6"
              >
                <div className="mb-7 flex items-center gap-4 border-b border-[#e6d8c7] pb-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#fbf2e5] text-[#df171d]">
                    <Headset className="h-7 w-7 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#211f1c] sm:text-2xl">
                      {tr("Réservez votre consultation")}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#686158] sm:text-sm">
                      {tr("Tous les champs, CV et diplôme sont obligatoires (1 demande / e-mail)")}
                    </p>
                  </div>
                </div>

                {isSubmitted && (
                  <div
                    ref={successRef}
                    tabIndex={-1}
                    role="status"
                    className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-900 outline-none"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                    <span>
                      {tr("Votre demande de consultation a bien été envoyée ! Un conseiller TCA vous contactera rapidement.")}
                    </span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-5 rounded-xl border border-[#df171d]/25 bg-[#df171d]/5 p-4 text-sm font-medium text-[#bd1117]"
                  >
                    {tr(errorMsg)}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <Users className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#686158]" />
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder={tr("Nom complet *")}
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-[#9b9186] transition outline-none hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#686158]" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={tr("Adresse e-mail (unique) *")}
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-[#9b9186] transition outline-none hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#686158]" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder={tr("Numéro de téléphone *")}
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-[#9b9186] transition outline-none hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>

                    <div className="relative">
                      <GraduationCap className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#686158]" />
                      <select
                        name="germanLevel"
                        required
                        value={formData.germanLevel}
                        onChange={handleChange}
                        className="w-full appearance-none rounded-xl border border-[#e6d8c7] bg-[#fffdf8] py-3 pr-9 pl-10 text-sm text-[#211f1c] transition outline-none hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      >
                        <option value="" disabled>
                          {tr("Votre niveau d'allemand *")}
                        </option>
                        <option value="debutant">{tr("Débutant (A0)")}</option>
                        <option value="A1">{tr("A1 - Élémentaire")}</option>
                        <option value="A2">{tr("A2 - Pré-intermédiaire")}</option>
                        <option value="B1">{tr("B1 - Intermédiaire")}</option>
                        <option value="B2">{tr("B2 - Avancé")}</option>
                        <option value="C1">{tr("C1 - Autonome")}</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#686158]" />
                    </div>
                  </div>

                  {/* UPLOAD CV & DIPLÔME OBLIGATOIRES */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cvUpload"
                        className="flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-dashed border-[#d6c4b0] bg-[#fbf7f0] px-3.5 py-3 text-sm transition hover:border-[#df171d] hover:bg-[#f8eee1]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fffdf8] text-[#df171d] shadow-2xs">
                            {cvFile ? (
                              <FileText className="h-4 w-4" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#211f1c]">
                              {cvFile ? cvFile.name : tr("Importer votre CV *")}
                            </p>
                            <p className="truncate text-[11px] text-[#686158]">
                              {cvFile
                                ? tr("{size} Mo", { size: (cvFile.size / 1024 / 1024).toFixed(2) })
                                : tr("PDF, JPG, PNG · max 5 Mo")}
                            </p>
                          </div>
                        </div>

                        {cvFile ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              clearCv();
                            }}
                            aria-label={tr("Supprimer le CV")}
                            className="rounded-full p-1 text-[#686158] hover:bg-[#e6d8c7] hover:text-[#df171d]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="shrink-0 rounded-md border border-[#df171d] bg-[#fffdf8] px-2.5 py-1 text-[11px] font-bold text-[#df171d]">
                            CV
                          </span>
                        )}
                      </label>
                      <input
                        ref={cvInputRef}
                        id="cvUpload"
                        name="cv"
                        type="file"
                        required
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={(e) =>
                          validateAndSetFile(e, "CV", setCvFile, cvInputRef)
                        }
                        className="sr-only"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="diplomaUpload"
                        className="flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-dashed border-[#d6c4b0] bg-[#fbf7f0] px-3.5 py-3 text-sm transition hover:border-[#df171d] hover:bg-[#f8eee1]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fffdf8] text-[#df171d] shadow-2xs">
                            {diplomaFile ? (
                              <FileText className="h-4 w-4" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#211f1c]">
                              {diplomaFile
                                ? diplomaFile.name
                                : tr("Importer votre diplôme *")}
                            </p>
                            <p className="truncate text-[11px] text-[#686158]">
                              {diplomaFile
                                ? tr("{size} Mo", { size: (diplomaFile.size / 1024 / 1024).toFixed(2) })
                                : tr("PDF, JPG, PNG · max 5 Mo")}
                            </p>
                          </div>
                        </div>

                        {diplomaFile ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              clearDiploma();
                            }}
                            aria-label={tr("Supprimer le diplôme")}
                            className="rounded-full p-1 text-[#686158] hover:bg-[#e6d8c7] hover:text-[#df171d]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="shrink-0 rounded-md border border-[#df171d] bg-[#fffdf8] px-2.5 py-1 text-[11px] font-bold text-[#df171d]">
                            {tr("Diplôme")}
                          </span>
                        )}
                      </label>
                      <input
                        ref={diplomaInputRef}
                        id="diplomaUpload"
                        name="diploma"
                        type="file"
                        required
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={(e) =>
                          validateAndSetFile(
                            e,
                            "diplôme",
                            setDiplomaFile,
                            diplomaInputRef
                          )
                        }
                        className="sr-only"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <MessageSquare className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#686158]" />
                    <textarea
                      name="message"
                      rows={3}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder={tr("Votre message *")}
                      className="w-full resize-none rounded-xl border border-[#e6d8c7] bg-[#fffdf8] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-[#9b9186] transition outline-none hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                    />
                  </div>

                  <div className="pt-2 text-center">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#df171d] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#df171d]/15 transition hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{tr("Envoi en cours...")}</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>{tr("Envoyer ma demande")}</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}