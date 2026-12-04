"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Ear,
  FileCheck2,
  GraduationCap,
  Handshake,
  Plane,
  ShieldCheck,
  Star,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const missions = [
  {
    title: "Apprendre",
    description:
      "Des cours d’allemand adaptés à chaque niveau, chaque rythme et chaque objectif.",
    icon: BookOpen,
  },
  {
    title: "Préparer",
    description:
      "Un accompagnement pour les études, l’Ausbildung et la préparation des dossiers.",
    icon: FileCheck2,
  },
  {
    title: "Accompagner",
    description:
      "Un suivi personnalisé pour avancer avec confiance dans votre projet.",
    icon: Users,
  },
];

const values = [
  {
    title: "Excellence",
    description: "Une formation sérieuse et orientée vers la progression.",
    icon: Star,
    color: "border-[#df171d] text-[#df171d]",
  },
  {
    title: "Écoute",
    description: "Une équipe attentive à vos besoins et à votre parcours.",
    icon: Ear,
    color: "border-[#e7aa18] text-[#e7aa18]",
  },
  {
    title: "Engagement",
    description: "Un accompagnement clair à chaque étape de votre projet.",
    icon: Handshake,
    color: "border-[#df171d] text-[#df171d]",
  },
  {
    title: "Confiance",
    description: "Une relation basée sur la transparence et la proximité.",
    icon: ShieldCheck,
    color: "border-[#171717] text-[#171717]",
  },
];

const journey = [
  {
    number: "1",
    title: "Orientation",
    description:
      "Nous analysons votre profil et définissons le parcours adapté.",
    icon: Users,
    color: "bg-[#df171d] text-white",
  },
  {
    number: "2",
    title: "Formation",
    description:
      "Vous développez votre niveau d’allemand et vos compétences.",
    icon: BookOpen,
    color: "bg-[#e7aa18] text-[#171717]",
  },
  {
    number: "3",
    title: "Préparation du dossier",
    description:
      "Nous vous aidons à organiser un dossier clair et complet.",
    icon: FileCheck2,
    color: "bg-[#df171d] text-white",
  },
  {
    number: "4",
    title: "Départ",
    description:
      "Vous préparez votre arrivée et le début de votre projet.",
    icon: Plane,
    color: "bg-[#171717] text-white",
  },
];

const benefits = [
  {
    title: "Cours flexibles",
    description: "En présentiel, en ligne ou en mode hybride.",
    icon: BookOpen,
  },
  {
    title: "Formateurs expérimentés",
    description: "Un accompagnement pédagogique professionnel.",
    icon: GraduationCap,
  },
  {
    title: "Parcours personnalisés",
    description: "Une formation adaptée à vos objectifs.",
    icon: Users,
  },
  {
    title: "Accompagnement complet",
    description: "De la formation à la préparation de votre projet.",
    icon: BriefcaseBusiness,
  },
];

export default function AboutPage() {
  const { tr } = useLanguage();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);

    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  };

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}

        <section className="relative overflow-hidden bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-36 top-16 h-80 w-[650px] rounded-full border border-red-200" />

          <div className="pointer-events-none absolute -left-28 top-28 h-80 w-[720px] rounded-full border border-yellow-300" />

          <div className="relative mx-auto grid min-h-[590px] max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("À PROPOS DE TCA")}
              </p>

              <h1 className="mt-5 max-w-xl font-serif text-5xl font-bold leading-[1.05] text-[#211f1c] md:text-6xl">
                {tr("Bien plus qu’un")}{" "}
                <span className="text-[#df171d]">{tr("centre de langue")}</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-[#686158]">
                {tr("Tunisian Careers Academy vous accompagne dans l’apprentissage de l’allemand et dans la préparation de votre projet académique ou professionnel en Allemagne.")}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/courses"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Découvrir nos cours")}
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  {tr("Nous contacter")}
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[400px] md:min-h-[480px]">
              <div className="absolute inset-0 overflow-hidden rounded-[100px_20px_100px_20px]">
                <Image
                  src="/images/about-hero.png"
                  alt={tr("Équipe Tunisian Careers Academy avec des étudiants")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute left-4 top-20 z-10 flex items-center gap-4 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-12">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <Star size={22} />
                </div>

                <div>
                  <p className="font-serif font-bold">
                    {tr("Plus de 20 ans d’expérience")}
                  </p>

                  <span className="text-xs text-[#746c63]">
                    {tr("Une expertise pédagogique")}
                  </span>
                </div>
              </div>

              <div className="absolute bottom-20 left-4 z-10 flex items-center gap-4 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <BookOpen size={22} />
                </div>

                <div>
                  <p className="font-serif font-bold">{tr("De A1 à C1")}</p>

                  <span className="text-xs text-[#746c63]">
                    {tr("Plusieurs formats de cours")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* VIDÉO DE PRÉSENTATION */}

        <section className="mx-auto max-w-5xl px-5 pt-24 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
              {tr("DÉCOUVREZ TCA EN VIDÉO")}
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">
              {tr("Plongez au cœur de notre académie")}
            </h2>

            <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
          </div>

          <div className="group relative aspect-video w-full overflow-hidden rounded-3xl border border-[#e6d8c7] bg-black shadow-[0_18px_45px_rgba(71,53,35,0.14)]">
            <video
              ref={videoRef}
              src="/videos/about-tca.mp4"
              autoPlay
              muted
              loop
              controls
              playsInline
              preload="auto"
              onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
              className="h-full w-full object-cover"
            >
              {tr("Votre navigateur ne supporte pas la lecture vidéo.")}
            </video>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? tr("Activer le son") : tr("Couper le son")}
              className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black"
            >
              {isMuted ? (
                <>
                  <VolumeX size={16} className="text-[#e7aa18]" />
                  {tr("Activer le son")}
                </>
              ) : (
                <>
                  <Volume2 size={16} className="text-[#e7aa18]" />
                  {tr("Son activé")}
                </>
              )}
            </button>
          </div>
        </section>

        {/* BIENVENUE CHEZ TCA */}

        <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_18px_45px_rgba(71,53,35,0.1)] lg:grid-cols-2">
            <div className="p-8 md:p-12">
              <div className="h-0.5 w-10 bg-[#df171d]" />

              <h2 className="mt-5 font-serif text-4xl font-bold">
                {tr("Bienvenue chez")}{" "}
                <span className="text-[#df171d]">TCA</span>
              </h2>

              <div className="mt-6 space-y-5 text-sm leading-7 text-[#686158]">
                <p>
                  {tr("Tunisian Careers Academy est un centre de formation tunisien spécialisé dans l’enseignement de la langue allemande.")}
                </p>

                <p>
                  {tr("Nous proposons des cours flexibles en présentiel, en ligne et en mode hybride afin de nous adapter au niveau et aux disponibilités de chaque apprenant.")}
                </p>

                <p>
                  {tr("Notre objectif est de vous accompagner dans la réalisation de votre projet académique ou professionnel en Allemagne, avec une approche claire, humaine et personnalisée.")}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {["Présentiel", "En ligne", "Hybride"].map((format) => (
                  <span
                    key={format}
                    className="rounded-full border border-[#efb5b7] bg-[#f8e8e5] px-4 py-2 text-xs font-semibold text-[#df171d]"
                  >
                    {tr(format)}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative min-h-[430px]">
              <Image
                src="/images/about-teacher.png"
                alt={tr("Cours d’allemand chez Tunisian Careers Academy")}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* MISSION */}

        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mb-12 text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("NOTRE MISSION")}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                {tr("Notre mission, votre réussite")}
              </h2>

              <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {missions.map((mission) => {
                const Icon = mission.icon;

                return (
                  <article
                    key={mission.title}
                    className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-8 shadow-sm transition hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(71,53,35,0.14)]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f8e8e5] text-[#df171d]">
                      <Icon size={27} />
                    </div>

                    <h3 className="mt-6 font-serif text-2xl font-bold">
                      {tr(mission.title)}
                    </h3>

                    <div className="mt-3 h-0.5 w-10 bg-[#e7aa18]" />

                    <p className="mt-5 text-sm leading-7 text-[#686158]">
                      {tr(mission.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* EXPERTISE */}

        <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="relative min-h-[460px] overflow-hidden rounded-3xl">
              <Image
                src="/images/about-teacher.png"
                alt={tr("Enseignant expérimenté de langue allemande")}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("NOTRE EXPERTISE")}
              </p>

              <h2 className="mt-4 font-serif text-4xl font-bold leading-tight">
                {tr("Une expertise tournée vers")}{" "}
                <span className="text-[#df171d]">{tr("l’Allemagne")}</span>
              </h2>

              <p className="mt-6 leading-8 text-[#686158]">
                {tr("Nos formations sont assurées par deux professeurs de niveau C1, disposant de plus de 20 ans d’expérience ainsi que d’une solide connaissance du marché allemand.")}
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Une approche pratique et progressive",
                  "Un suivi adapté à chaque apprenant",
                  "Une connaissance du marché allemand",
                  "Des formats de cours flexibles",
                ].map((item) => (
                  <p
                    key={item}
                    className="flex items-center gap-3 text-sm font-medium text-[#504a44]"
                  >
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-[#df171d]"
                    />

                    {tr(item)}
                  </p>
                ))}
              </div>

              <Link
                href="/registration"
                className="mt-9 inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
              >
                {tr("Commencer maintenant")}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* VALEURS */}

        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mb-14 text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("CE QUI NOUS GUIDE")}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                {tr("Nos valeurs")}
              </h2>

              <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value) => {
                const Icon = value.icon;

                return (
                  <article key={value.title} className="text-center">
                    <div
                      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 ${value.color}`}
                    >
                      <Icon size={27} />
                    </div>

                    <h3 className="mt-5 font-serif text-xl font-bold">
                      {tr(value.title)}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[#686158]">
                      {tr(value.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PARCOURS */}

        <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="mb-14 text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
              {tr("VOTRE PARCOURS")}
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">
              {tr("Un accompagnement à chaque étape")}
            </h2>

            <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
          </div>

          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {journey.map((step) => {
              const Icon = step.icon;

              return (
                <article key={step.title} className="relative text-center">
                  <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${step.color}`}
                  >
                    <Icon size={26} />
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold">
                    {step.number}. {tr(step.title)}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#686158]">
                    {tr(step.description)}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* AVANTAGES */}

        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mb-12 text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("POURQUOI TCA ?")}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                {tr("Pourquoi choisir Tunisian Careers Academy ?")}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <article
                    key={benefit.title}
                    className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(71,53,35,0.12)]"
                  >
                    <Icon className="text-[#df171d]" size={27} />

                    <h3 className="mt-5 font-serif text-lg font-bold">
                      {tr(benefit.title)}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[#686158]">
                      {tr(benefit.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}

        <section className="px-5 py-20 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl bg-[#171717] p-8 text-white md:flex-row md:items-center md:p-12">
            <div>
              <p className="text-sm font-bold tracking-[0.15em] text-[#e7aa18]">
                {tr("COMMENCEZ VOTRE PROJET")}
              </p>

              <h2 className="mt-4 max-w-2xl font-serif text-3xl font-bold md:text-4xl">
                {tr("Construisons ensemble votre avenir en Allemagne")}
              </h2>
            </div>

            <Link
              href="/registration"
              className="flex shrink-0 items-center gap-2 rounded-lg bg-[#df171d] px-7 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
            >
              {tr("Découvrir nos formations")}
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}