"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import { useEffect, useMemo, useState, type ElementType } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Clock3,
  GraduationCap,
  Loader2,
  MapPin,
  MessageCircle,
  Target,
  Ticket,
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

type ApiEvent = {
  id: string | number;
  day?: number | null;
  month?: string | null;
  title?: string | null;
  date?: string | null;
  time?: string | null;
  place?: string | null;
  speaker?: string | null;
  category?: string | null;
  status?: string | null;
  price?: string | null;
  image_url?: string | null;
  imageUrl?: string | null;
};

type PublicEvent = {
  id: string | number;
  category: Exclude<EventCategory, "Tous">;
  badge: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  speaker: string;
  price: string;
  image: string;
};

const categories: EventCategory[] = [
  "Tous",
  "Formations",
  "Ateliers",
  "Orientation",
  "Culture",
];

function mapCategoryToFilter(raw?: string | null): {
  filter: Exclude<EventCategory, "Tous">;
  badge: string;
  fallbackImage: string;
} {
  switch (raw) {
    case "Formation":
      return {
        filter: "Formations",
        badge: "FORMATION",
        fallbackImage: "/images/events/event-interview.png",
      };
    case "Orientation":
      return {
        filter: "Orientation",
        badge: "ORIENTATION",
        fallbackImage: "/images/events/event-ausbildung.png",
      };
    case "Culture":
      return {
        filter: "Culture",
        badge: "CULTURE",
        fallbackImage: "/images/events/event-culture.png",
      };
    case "Atelier":
    default:
      return {
        filter: "Ateliers",
        badge: "ATELIER",
        fallbackImage: "/images/events/event-cv.png",
      };
  }
}

function mapApiToPublicEvent(row: ApiEvent): PublicEvent {
  const mappedCat = mapCategoryToFilter(row.category);
  const image = row.image_url || row.imageUrl || mappedCat.fallbackImage;
  const price = row.price || "Participation gratuite";

  return {
    id: row.id,
    category: mappedCat.filter,
    badge: mappedCat.badge,
    title: row.title ?? "Événement TCA",
    description: row.speaker?.trim() ?? "",
    date: row.date || "Prochainement",
    time: row.time || "Informations à venir",
    location: row.place || "TCA – Tunis",
    speaker: row.speaker || "Équipe TCA",
    price,
    image,
  };
}

export default function EventsPage() {
  const { tr } = useLanguage();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] =
    useState<EventCategory>("Tous");

  useEffect(() => {
    let active = true;
    async function fetchPublishedEvents() {
      setLoading(true);
      try {
        const res = await fetch("/api/events?status=Publié", {
          cache: "no-store",
        });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.events)) {
          setEvents(data.events.map((row: ApiEvent) => mapApiToPublicEvent(row)));
        }
      } catch {
        // Garde un état vide propre en cas d'erreur réseau
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchPublishedEvents();
    return () => {
      active = false;
    };
  }, []);

  const featuredEvent = events[0] ?? null;

  const visibleEvents = useMemo(() => {
    return activeCategory === "Tous"
      ? events
      : events.filter((event) => event.category === activeCategory);
  }, [events, activeCategory]);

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
                {tr("Apprendre")}{" "}
                <span className="text-[#df171d]">{tr("au-delà")}</span> {tr("de la salle de cours")}
              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-[#686158]">
                {tr("Participez à nos formations, ateliers et rencontres pour développer des compétences utiles à votre avenir.")}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#events"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Voir les événements")}
                  <ArrowRight size={18} />
                </a>
              </div>
            </div>

            <div className="relative min-h-[410px] md:min-h-[490px]">
              <div className="absolute inset-0 overflow-hidden rounded-[105px_18px_105px_18px]">
                <Image
                  src="/images/events/events-first-aid.png"
                  alt={tr("Formation aux premiers secours")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>

              <FloatingCard
                className="top-20"
                icon={Users}
                title={tr("Ateliers pratiques")}
                description={tr("Apprendre par la pratique")}
              />

              <FloatingCard
                className="bottom-20"
                icon={Clock3}
                title={tr("Places limitées")}
                description={tr("Inscription recommandée")}
              />
            </div>
          </div>
        </section>

        {/* ÉVÉNEMENT PRINCIPAL */}
        <section
          id="events"
          className="mx-auto max-w-7xl px-5 py-20 lg:px-8"
        >
          <SectionTitle title={tr("Événement à la une")} />

          {loading ? (
            <div className="mt-10 flex items-center justify-center gap-2 rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] py-20 text-sm font-semibold text-[#686158]">
              <Loader2 size={20} className="animate-spin text-[#df171d]" />
              {tr("Chargement des événements...")}
            </div>
          ) : featuredEvent ? (
            <article className="mt-10 grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-4 shadow-[0_24px_70px_rgba(71,53,35,0.12)] lg:grid-cols-[0.95fr_1.05fr]">
              <div className="relative min-h-[420px] overflow-hidden rounded-2xl">
                {featuredEvent.image.startsWith("data:") ? (
                  <img
                    src={featuredEvent.image}
                    alt={featuredEvent.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={featuredEvent.image}
                    alt={featuredEvent.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col justify-center p-7 md:p-10">
                <p className="text-xs font-bold tracking-[0.14em] text-[#df171d]">
                  {tr(featuredEvent.badge)}
                </p>

                <h2 className="mt-4 font-serif text-3xl font-bold">
                  {tr(featuredEvent.title)}
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-[#686158]">
                  {tr("Session animée par")} {tr(featuredEvent.speaker)}{tr(". Rejoignez-nous pour une expérience pratique et enrichissante au sein de notre centre.")}
                </p>

                <div className="mt-7">
                  <EventFacts event={featuredEvent} featured />

                  <div className="mt-5">
                    <EventInformation
                      icon={MapPin}
                      title={tr("Lieu")}
                      value={featuredEvent.location}
                    />
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  {[
                    featuredEvent.category,
                    featuredEvent.speaker,
                    "Sur inscription",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#efb5b7] bg-[#f8e8e5] px-4 py-2 text-xs font-medium text-[#df171d]"
                    >
                      {tr(tag)}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={`/events/register?eventId=${encodeURIComponent(featuredEvent.id)}`}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                  >
                    {tr("Je souhaite participer")}
                    <ArrowRight size={18} />
                  </Link>

                  <Link
                    href="/contact"
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                  >
                    {tr("En savoir plus")}
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="mt-10 rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-12 text-center text-sm text-[#686158]">
              {tr("Aucun événement publié pour le moment. Revenez bientôt !")}
            </div>
          )}
        </section>

        {/* PROCHAINS ÉVÉNEMENTS */}
        <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <SectionTitle title={tr("Prochains événements")} />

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
                  {tr(category)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="mt-9 flex items-center justify-center gap-2 py-16 text-sm font-semibold text-[#686158]">
              <Loader2 size={20} className="animate-spin text-[#df171d]" />
              {tr("Chargement de la liste...")}
            </div>
          ) : visibleEvents.length === 0 ? (
            <div className="mt-9 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] py-14 text-center text-sm text-[#686158]">
              {tr("Aucun événement disponible dans cette catégorie.")}
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/events/register?eventId=${encodeURIComponent(event.id)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm transition hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(71,53,35,0.14)]"
                >
                  <div className="relative h-48 shrink-0 overflow-hidden">
                    {event.image.startsWith("data:") ? (
                      <img
                        src={event.image}
                        alt={event.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <Image
                        src={event.image}
                        alt={event.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col items-start p-5">
                    <span className="inline-block rounded bg-[#df171d] px-2 py-1 text-[10px] font-bold text-white">
                      {tr(event.badge)}
                    </span>

                    <h3 className="mt-4 font-serif text-xl font-bold">
                      {tr(event.title)}
                    </h3>

                    <div className="mt-4 w-full">
                      <EventFacts event={event} />
                    </div>

                    {event.description && (
                      <p className="mt-3 text-xs leading-6 text-[#746c63]">
                        {tr("Animé par {name}", { name: event.description })}
                      </p>
                    )}

                    <div className="mt-auto flex w-full items-center justify-between gap-2 pt-5">
                      <p className="flex items-center gap-2 text-xs text-[#746c63]">
                        <MapPin size={15} />
                        {tr(event.location)}
                      </p>

                      <span
                        aria-label={tr("S'inscrire à {title}", { title: event.title })}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#df171d] text-[#df171d] transition group-hover:bg-[#df171d] group-hover:text-white"
                      >
                        <ArrowRight size={17} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* POURQUOI PARTICIPER */}
        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="text-center">
              <SectionTitle title={tr("Pourquoi participer ?")} />
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <Benefit
                icon={GraduationCap}
                title={tr("Développer vos compétences")}
                description={tr("Apprenez des outils concrets et améliorez votre savoir-faire.")}
                color="bg-[#f7e9cc] text-[#171717]"
              />

              <Benefit
                icon={Users}
                title={tr("Rencontrer des experts")}
                description={tr("Échangez avec des professionnels et profitez de leurs conseils.")}
                color="bg-[#e7aa18] text-[#171717]"
              />

              <Benefit
                icon={MessageCircle}
                title={tr("Échanger avec la communauté")}
                description={tr("Partagez vos idées et expériences avec les autres participants.")}
                color="bg-[#df171d] text-white"
              />

              <Benefit
                icon={Target}
                title={tr("Préparer votre projet")}
                description={tr("Avancez avec plus de clarté et de confiance.")}
                color="bg-[#171717] text-white"
              />
            </div>
          </div>
        </section>

        {/* PROPOSITION D'ATELIER */}
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-7 shadow-sm md:flex-row md:items-center">
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
                <Bell size={24} />
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold">
                  {tr("Vous souhaitez organiser un atelier avec TCA ?")}
                </h3>

                <p className="mt-2 text-sm text-[#746c63]">
                  {tr("Partagez-nous votre proposition et construisons ensemble un événement utile.")}
                </p>
              </div>
            </div>

            <Link
              href="/contact"
              className="flex shrink-0 items-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-3 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
            >
              {tr("Nous contacter")}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[#df171d] px-5 py-7 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 md:flex-row">
            <h2 className="font-serif text-2xl font-bold">
              {tr("Participez à nos prochains événements.")}
            </h2>

            <a
              href="#events"
              className="flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold transition hover:bg-white hover:text-[#df171d]"
            >
              {tr("Découvrir le programme")}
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
  const { tr } = useLanguage();
  return (
    <div>
      <h2 className="font-serif text-4xl font-bold">{tr(title)}</h2>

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
  const { tr } = useLanguage();
  return (
    <div
      className={`absolute left-4 z-10 w-48 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-14 ${className}`}
    >
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white">
          <Icon size={20} />
        </div>

        <div>
          <p className="font-serif font-bold">{tr(title)}</p>
          <p className="mt-1 text-xs text-[#746c63]">{tr(description)}</p>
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

function EventFacts({
  event,
  featured = false,
}: {
  event: PublicEvent;
  featured?: boolean;
}) {
  const { tr } = useLanguage();
  const schedule = [
    { label: "Date", value: event.date, icon: CalendarDays },
    { label: "Heure", value: event.time, icon: Clock3 },
  ];

  return (
    <dl
      className={`grid overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fbf7f0] ${
        featured ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : ""
      }`}
    >
      <div className="grid grid-cols-2 divide-x divide-[#e6d8c7]">
        {schedule.map(({ label, value, icon: Icon }) => (
          <div key={label} className={`min-w-0 ${featured ? "p-4" : "p-3"}`}>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#686158]">
              <Icon size={16} aria-hidden="true" className="shrink-0 text-[#bd1117]" />
              {tr(label)}
            </dt>
            <dd className={`mt-1.5 break-words font-bold leading-snug text-[#211f1c] ${
              featured ? "text-base" : "text-sm"
            }`}>
              {tr(value)}
            </dd>
          </div>
        ))}
      </div>

      <div className={`flex min-w-0 gap-2.5 border-t-2 border-[#e7aa18] bg-[#302823] text-[#fffdf8] ${
        featured
          ? "flex-col justify-center p-4 sm:border-l-2 sm:border-t-0 lg:border-l-0 lg:border-t-2 xl:border-l-2 xl:border-t-0"
          : "flex-wrap items-baseline justify-between px-3 py-2.5"
      }`}>
        <dt className="flex items-center gap-1.5 text-xs font-semibold">
          <Ticket size={16} aria-hidden="true" className="shrink-0 text-[#e7aa18]" />
          {tr("Prix")}
        </dt>
        <dd className={`min-w-0 break-words font-serif font-bold leading-tight ${
          featured ? "text-xl" : "text-base"
        }`}>
          {tr(event.price)}
        </dd>
      </div>
    </dl>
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
  const { tr } = useLanguage();
  return (
    <div className="flex items-start gap-3">
      <Icon size={19} className="mt-1 shrink-0 text-[#df171d]" />

      <div>
        <p className="text-xs font-semibold">{tr(title)}</p>
        <p className="mt-1 text-sm text-[#686158]">{tr(value)}</p>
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
  const { tr } = useLanguage();
  return (
    <article className="text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${color}`}
      >
        <Icon size={26} />
      </div>

      <h3 className="mt-5 font-serif text-xl font-bold">{tr(title)}</h3>

      <p className="mt-3 text-sm leading-6 text-[#686158]">
        {tr(description)}
      </p>
    </article>
  );
}