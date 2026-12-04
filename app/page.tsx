"use client";

import { useLanguage } from "@/app/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  MapPin,
  Plane,
  Search,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const services = [
  {
    title: "Cours d’allemand",
    description:
      "Des cours interactifs et progressifs de A1 à C1, en présentiel et en ligne.",
    icon: BookOpen,
  },
  {
    title: "Ausbildung",
    description:
      "Trouvez une formation professionnelle adaptée à votre projet.",
    icon: Briefcase,
  },
  {
    title: "Études en Allemagne",
    description:
      "Construisez votre parcours académique et préparez votre candidature.",
    icon: GraduationCap,
  },
  {
    title: "Préparation de dossier",
    description:
      "CV, lettre de motivation, diplômes et accompagnement personnalisé.",
    icon: FileText,
  },
  {
    title: "Visa et départ",
    description:
      "Préparation à l’entretien et conseils utiles avant votre départ.",
    icon: Plane,
  },
];

const steps = [
  {
    number: "1",
    title: "Orientation",
    description: "Nous analysons votre profil et définissons votre parcours.",
    icon: Search,
    color: "bg-[#f7e9cc] text-[#171717]",
  },
  {
    number: "2",
    title: "Formation",
    description:
      "Apprenez l’allemand et développez les compétences nécessaires.",
    icon: BookOpen,
    color: "bg-[#e7aa18] text-[#171717]",
  },
  {
    number: "3",
    title: "Dossier",
    description:
      "Nous construisons un dossier solide adapté aux exigences allemandes.",
    icon: FileText,
    color: "bg-[#df171d] text-white",
  },
  {
    number: "4",
    title: "Départ",
    description:
      "Préparez votre arrivée et commencez sereinement votre projet.",
    icon: Plane,
    color: "bg-[#171717] text-white",
  },
];

export default function HomePage() {
  const { tr } = useLanguage();
  return (
    <>
      <Header />

      <main className="bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}

        <section className="relative overflow-hidden bg-[#fbf7f0]">
          <div className="pointer-events-none absolute left-0 top-14 h-72 w-1/2 rounded-full border border-red-200" />

          <div className="pointer-events-none absolute -left-24 top-24 h-80 w-3/5 rounded-full border border-yellow-300" />

          <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div className="relative z-10">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                TUNISIAN CAREERS ACADEMY
              </p>

              <h1 className="mt-5 max-w-xl font-serif text-5xl font-bold leading-[1.05] text-[#171717] md:text-6xl">
                {tr("Construisez votre avenir")}{" "}
                <span className="text-[#df171d]">{tr("en Allemagne")}</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-[#686158]">
                {tr("Apprenez l’allemand et préparez votre projet avec un accompagnement complet, de la formation jusqu’au départ.")}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/registration"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Commencer maintenant")}
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="#services"
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  {tr("Découvrir nos services")}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[420px] overflow-visible md:min-h-[520px]">
              <div className="absolute inset-0 overflow-hidden rounded-[100px_20px_100px_20px] shadow-lg">
                <Image
                  src="/images/home-hero.png"
                  alt={tr("Étudiante de Tunisian Careers Academy")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute left-4 top-20 z-10 flex items-center gap-3 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-12">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <BookOpen size={21} />
                </div>

                <div>
                  <p className="font-serif font-bold">{tr("De A1 à C1")}</p>

                  <span className="text-xs text-[#746c63]">
                    {tr("Cours adaptés à votre niveau")}
                  </span>
                </div>
              </div>

              <div className="absolute bottom-20 left-4 z-10 flex items-center gap-3 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <CheckCircle2 size={21} />
                </div>

                <div>
                  <p className="font-serif font-bold">{tr("Formats flexibles")}</p>

                  <span className="text-xs text-[#746c63]">
                    {tr("Présentiel, en ligne et hybride")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INFORMATIONS */}

        <section className="relative z-10 mx-auto -mt-4 max-w-7xl px-5 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-lg sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["A1 à C1", "Niveaux disponibles"],
              ["3 formats", "Présentiel, en ligne, hybride"],
              ["20+ ans", "D’expérience pédagogique"],
              ["Tunis", "Centre situé à Monplaisir"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="border-b border-[#eadfd2] p-7 text-center last:border-0 sm:border-r sm:last:border-r-0"
              >
                <strong className="text-2xl text-[#211f1c]">
                  {tr(value)}
                </strong>

                <p className="mt-2 text-xs text-[#746c63]">{tr(label)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SERVICES */}

        <section
          id="services"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 lg:px-8"
        >
          <div className="mb-12 text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
              {tr("NOS SERVICES")}
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">
              {tr("Un accompagnement complet")}
            </h2>

            <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#686158]">
              {tr("Une équipe dédiée vous accompagne dans toutes les étapes de votre projet d’études ou de carrière en Allemagne.")}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.title}
                  className="group rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-[#d8c3ab] hover:shadow-xl"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f8e8e5] text-[#df171d]">
                    <Icon size={23} />
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold">
                    {tr(service.title)}
                  </h3>

                  <div className="mt-3 h-0.5 w-10 bg-[#e7aa18]" />

                  <p className="mt-4 min-h-24 text-sm leading-6 text-[#686158]">
                    {tr(service.description)}
                  </p>

                  <Link
                    href={
                      service.title === "Cours d’allemand"
                        ? "/courses"
                        : service.title === "Préparation de dossier"
                          ? "/dossier"
                          : "/contact"
                    }
                    aria-label={tr("Découvrir {title}", { title: tr(service.title) })}
                    className="ml-auto mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#df171d] text-[#df171d] transition group-hover:bg-[#df171d] group-hover:text-white"
                  >
                    <ArrowRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* COURS */}

        <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm lg:grid-cols-[0.8fr_1.2fr]">
            <div className="p-8 md:p-12">
              <div className="h-0.5 w-10 bg-[#df171d]" />

              <h2 className="mt-5 font-serif text-4xl font-bold">
                {tr("Cours d’allemand")}

                <span className="mt-2 block text-2xl text-[#df171d]">
                  {tr("De A1 à C1")}
                </span>
              </h2>

              <p className="mt-5 leading-7 text-[#686158]">
                {tr("Des cours modernes, efficaces et adaptés à votre rythme et à vos objectifs.")}
              </p>

              <div className="mt-7 space-y-4">
                {[
                  "Groupes réduits et suivi personnalisé",
                  "Méthodes interactives et pratique réelle",
                  "En ligne, en présentiel ou hybride",
                  "Préparation aux projets académiques et professionnels",
                ].map((item) => (
                  <p
                    key={item}
                    className="flex items-center gap-3 text-sm text-[#686158]"
                  >
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-[#e7aa18]"
                    />

                    {tr(item)}
                  </p>
                ))}
              </div>

              <Link
                href="/courses"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
              >
                {tr("Découvrir les cours")}
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="relative min-h-[380px]">
              <Image
                src="/images/german-course.png"
                alt={tr("Étudiant suivant un cours d’allemand")}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ÉTAPES */}

        <section className="bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mb-14 text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("POURQUOI NOUS CHOISIR ?")}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                {tr("Un accompagnement clair à chaque étape")}
              </h2>

              <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
            </div>

            <div className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <div className="pointer-events-none absolute left-[12%] right-[12%] top-8 hidden border-t border-dashed border-[#cbb89f] lg:block" />

              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <article key={step.title} className="relative text-center">
                    <div
                      className={`relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full shadow-sm ${step.color}`}
                    >
                      <Icon size={25} />
                    </div>

                    <h3 className="mt-5 font-serif text-xl font-bold">
                      {step.number}. {tr(step.title)}
                    </h3>

                    <p className="mx-auto mt-3 max-w-[240px] text-sm leading-6 text-[#686158]">
                      {tr(step.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT RAPIDE */}

        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-8 shadow-sm md:flex-row md:items-center md:p-12">
            <div>
              <p className="text-sm font-semibold tracking-[0.12em] text-[#df171d]">
                {tr("BESOIN D’INFORMATIONS ?")}
              </p>

              <h2 className="mt-3 font-serif text-3xl font-bold">
                {tr("Commencez votre projet avec TCA")}
              </h2>

              <p className="mt-3 text-[#686158]">
                {tr("Notre équipe est disponible pour répondre à vos questions.")}
              </p>

              <p className="mt-4 flex items-center gap-2 text-sm text-[#746c63]">
                <MapPin size={17} className="text-[#df171d]" />
                Monplaisir, Tunis
              </p>
            </div>

            <Link
              href="/contact"
              className="flex items-center gap-2 rounded-lg bg-[#df171d] px-7 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
            >
              {tr("Nous contacter")}
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}