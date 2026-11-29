"use client";

import { useState, type ElementType, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  MapPin,
  MessageCircle,
  Target,
  Users,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

type EventCategory =
  | "Tous"
  | "Formations"
  | "Ateliers"
  | "Orientation"
  | "Culture";

const categories: EventCategory[] = [
  "Tous",
  "Formations",
  "Ateliers",
  "Orientation",
  "Culture",
];

const events = [
  {
    category: "Ateliers",
    badge: "ATELIER",
    title: "Atelier CV & lettre de motivation",
    description:
      "Apprenez à valoriser votre profil et à rédiger une candidature convaincante.",
    location: "TCA – Tunis",
    image: "/images/events/event-cv.png",
  },
  {
    category: "Formations",
    badge: "FORMATION",
    title: "Réussir son entretien en allemand",
    description:
      "Préparez-vous aux entretiens en allemand avec des simulations pratiques.",
    location: "En ligne",
    image: "/images/events/event-interview.png",
  },
  {
    category: "Orientation",
    badge: "ORIENTATION",
    title: "Découvrir les parcours Ausbildung",
    description:
      "Découvrez les formations professionnelles et leurs possibilités en Allemagne.",
    location: "TCA – Tunis",
    image: "/images/events/event-ausbildung.png",
  },
  {
    category: "Culture",
    badge: "CULTURE",
    title: "Journée culturelle allemande",
    description:
      "Ateliers, échanges et découvertes autour de la langue et de la culture.",
    location: "TCA – Tunis",
    image: "/images/events/event-culture.png",
  },
];

export default function EventsPage() {
  const [activeCategory, setActiveCategory] =
    useState<EventCategory>("Tous");

  const [newsletterSent, setNewsletterSent] = useState(false);

  const visibleEvents =
    activeCategory === "Tous"
      ? events
      : events.filter((event) => event.category === activeCategory);

  function submitNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNewsletterSent(true);
    event.currentTarget.reset();
  }

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}

        <section className="relative bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-48 top-20 h-[340px] w-[800px] rounded-[50%] border border-red-200" />
          <div className="pointer-events-none absolute -left-40 top-28 h-[370px] w-[880px] rounded-[50%] border border-yellow-300" />

          <div className="relative mx-auto grid min-h-[580px] max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div className="relative z-10">
              <h1 className="max-w-xl font-serif text-5xl font-bold leading-[1.06] text-[#211f1c] md:text-6xl">
                Apprendre{" "}
                <span className="text-[#df171d]">au-delà</span> de la salle de
                cours
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-[#686158]">
                Participez à nos formations, ateliers et rencontres pour
                développer des compétences utiles à votre avenir.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#events"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  Voir les événements
                  <ArrowRight size={18} />
                </a>

                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  Proposer un événement
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[410px] md:min-h-[490px]">
              <div className="absolute inset-0 overflow-hidden rounded-[105px_18px_105px_18px]">
                <Image
                  src="/images/events/events-first-aid.png"
                  alt="Formation aux premiers secours"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>

              <FloatingCard
                className="top-20"
                icon={Users}
                title="Ateliers pratiques"
                description="Apprendre par la pratique"
              />

              <FloatingCard
                className="bottom-20"
                icon={Clock3}
                title="Places limitées"
                description="Inscription recommandée"
              />
            </div>
          </div>
        </section>

        {/* ÉVÉNEMENT PRINCIPAL */}

        <section
          id="events"
          className="mx-auto max-w-7xl px-5 py-20 lg:px-8"
        >
          <SectionTitle title="Événement à la une" />

          <article className="mt-10 grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-4 shadow-[0_24px_70px_rgba(71,53,35,0.12)] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[420px] overflow-hidden rounded-2xl">
              <Image
                src="/images/events/events-first-aid.png"
                alt="Initiation aux premiers secours"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col justify-center p-7 md:p-10">
              <p className="text-xs font-bold tracking-[0.14em] text-[#df171d]">
                FORMATION
              </p>

              <h2 className="mt-4 font-serif text-3xl font-bold">
                Initiation aux premiers secours
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#686158]">
                Une formation pratique pour découvrir les bons réflexes face
                aux situations d’urgence et apprendre à réagir de manière calme
                et responsable.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <EventInformation
                  icon={CalendarDays}
                  title="Date"
                  value="Prochainement"
                />

                <EventInformation
                  icon={MapPin}
                  title="Lieu"
                  value="TCA – Monplaisir, Tunis"
                />

                <EventInformation
                  icon={Clock3}
                  title="Horaire"
                  value="Informations à venir"
                />

                <EventInformation
                  icon={Users}
                  title="Participation"
                  value="Sur inscription"
                />
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {["Prévention", "Alerte", "Gestes essentiels"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#efb5b7] bg-[#f8e8e5] px-4 py-2 text-xs font-medium text-[#df171d]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/registration"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  Je souhaite participer
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  En savoir plus
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </article>
        </section>

        {/* PROCHAINS ÉVÉNEMENTS */}

        <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <SectionTitle title="Prochains événements" />

            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg border px-5 py-2.5 text-sm transition ${
                    activeCategory === category
                      ? "border-[#df171d] bg-[#df171d] text-white"
                      : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#df171d] hover:bg-[#f8e8e5] hover:text-[#df171d]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleEvents.map((event) => (
              <article
                key={event.title}
                className="group overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm transition hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(71,53,35,0.14)]"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={event.image}
                    alt={event.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded bg-[#df171d] px-2 py-1 text-[10px] font-bold text-white">
                      {event.badge}
                    </span>

                    <span className="text-[11px] text-[#746c63]">
                      Prochainement
                    </span>
                  </div>

                  <h3 className="mt-4 min-h-14 font-serif text-xl font-bold">
                    {event.title}
                  </h3>

                  <p className="mt-3 min-h-20 text-xs leading-6 text-[#746c63]">
                    {event.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <p className="flex items-center gap-2 text-xs text-[#746c63]">
                      <MapPin size={15} />
                      {event.location}
                    </p>

                    <button
                      type="button"
                      aria-label={`Voir ${event.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#df171d] text-[#df171d] transition group-hover:bg-[#df171d] group-hover:text-white"
                    >
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* POURQUOI PARTICIPER */}

        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="text-center">
              <SectionTitle title="Pourquoi participer ?" />
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <Benefit
                icon={GraduationCap}
                title="Développer vos compétences"
                description="Apprenez des outils concrets et améliorez votre savoir-faire."
                color="bg-[#f7e9cc] text-[#171717]"
              />

              <Benefit
                icon={Users}
                title="Rencontrer des experts"
                description="Échangez avec des professionnels et profitez de leurs conseils."
                color="bg-[#e7aa18] text-[#171717]"
              />

              <Benefit
                icon={MessageCircle}
                title="Échanger avec la communauté"
                description="Partagez vos idées et expériences avec les autres participants."
                color="bg-[#df171d] text-white"
              />

              <Benefit
                icon={Target}
                title="Préparer votre projet"
                description="Avancez avec plus de clarté et de confiance."
                color="bg-[#171717] text-white"
              />
            </div>
          </div>
        </section>

        {/* NEWSLETTER */}

        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_18px_45px_rgba(71,53,35,0.1)] lg:grid-cols-[0.85fr_1.15fr]">
            <div className="p-8 md:p-11">
              <h2 className="font-serif text-3xl font-bold">
                Ne manquez aucun événement
              </h2>

              <div className="mt-3 h-0.5 w-10 bg-[#e7aa18]" />

              <p className="mt-5 text-sm leading-7 text-[#686158]">
                Recevez nos prochaines dates et nos actualités.
              </p>

              {newsletterSent && (
                <p className="mt-4 flex items-center gap-2 text-sm font-medium text-green-600">
                  <CheckCircle2 size={18} />
                  Votre demande a bien été enregistrée.
                </p>
              )}

              <form
                onSubmit={submitNewsletter}
                className="mt-7 flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  placeholder="Votre e-mail"
                  className="min-w-0 flex-1 rounded-lg border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3.5 outline-none transition placeholder:text-[#9b9186] focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/10"
                />

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-3.5 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  M’informer
                  <ArrowRight size={17} />
                </button>
              </form>
            </div>

            <div className="relative min-h-64 overflow-hidden">
              <Image
                src="/images/events/events-berlin.png"
                alt="Panorama de Berlin"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-7 shadow-sm md:flex-row md:items-center">
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
                <Bell size={24} />
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold">
                  Vous souhaitez organiser un atelier avec TCA ?
                </h3>

                <p className="mt-2 text-sm text-[#746c63]">
                  Partagez-nous votre proposition et construisons ensemble un
                  événement utile.
                </p>
              </div>
            </div>

            <Link
              href="/contact"
              className="flex shrink-0 items-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-3 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
            >
              Nous contacter
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* CTA */}

        <section className="bg-[#df171d] px-5 py-7 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 md:flex-row">
            <h2 className="font-serif text-2xl font-bold">
              Participez à nos prochains événements.
            </h2>

            <a
              href="#events"
              className="flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold transition hover:bg-white hover:text-[#df171d]"
            >
              Découvrir le programme
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div>
      <h2 className="font-serif text-4xl font-bold">{title}</h2>

      <div className="mt-4 flex h-0.5 w-20">
        <span className="w-1/3 bg-[#171717]" />
        <span className="w-1/3 bg-[#df171d]" />
        <span className="w-1/3 bg-[#e7aa18]" />
      </div>
    </div>
  );
}

function FloatingCard({
  icon: Icon,
  title,
  description,
  className,
}: {
  icon: ElementType;
  title: string;
  description: string;
  className: string;
}) {
  return (
    <div
      className={`absolute left-4 z-10 w-48 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-14 ${className}`}
    >
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
          <Icon size={20} />
        </div>

        <div>
          <p className="font-serif font-bold">{title}</p>
          <p className="mt-1 text-xs text-[#746c63]">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex h-0.5">
        <span className="w-1/3 bg-[#171717]" />
        <span className="w-1/3 bg-[#df171d]" />
        <span className="w-1/3 bg-[#e7aa18]" />
      </div>
    </div>
  );
}

function EventInformation({
  icon: Icon,
  title,
  value,
}: {
  icon: ElementType;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={19} className="mt-1 shrink-0 text-[#df171d]" />

      <div>
        <p className="text-xs font-semibold">{title}</p>
        <p className="mt-1 text-sm text-[#686158]">{value}</p>
      </div>
    </div>
  );
}

function Benefit({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: ElementType;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <article className="text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${color}`}
      >
        <Icon size={26} />
      </div>

      <h3 className="mt-5 font-serif text-xl font-bold">{title}</h3>

      <p className="mt-3 text-sm leading-6 text-[#686158]">
        {description}
      </p>
    </article>
  );
}