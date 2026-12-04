"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

type ApiEvent = {
  id: string | number;
  title?: string | null;
  date?: string | null;
  time?: string | null;
  place?: string | null;
  speaker?: string | null;
  category?: string | null;
  status?: string | null;
  registered?: number | null;
  capacity?: number | null;
  price?: string | null;
  image_url?: string | null;
  imageUrl?: string | null;
};

type EventOption = {
  id: string;
  title: string;
  date: string;
  time: string;
  place: string;
  category: string;
  registered: number;
  capacity: number;
  price: string;
  imageUrl: string;
};

function getFallbackImage(category?: string | null): string {
  switch (category) {
    case "Formation":
      return "/images/events/event-interview.png";
    case "Orientation":
      return "/images/events/event-ausbildung.png";
    case "Culture":
      return "/images/events/event-culture.png";
    case "Atelier":
    default:
      return "/images/events/event-cv.png";
  }
}

function mapEventOption(row: ApiEvent): EventOption {
  const rawImage = row.image_url || row.imageUrl;
  return {
    id: String(row.id),
    title: row.title ?? "Événement TCA",
    date: row.date || "Prochainement",
    time: row.time || "Horaire à confirmer",
    place: row.place || "TCA – Tunis",
    category: row.category || "Atelier",
    registered: typeof row.registered === "number" ? row.registered : 0,
    capacity:
      typeof row.capacity === "number" && row.capacity > 0 ? row.capacity : 30,
    price: row.price || "Participation gratuite",
    imageUrl: rawImage || getFallbackImage(row.category),
  };
}

function EventRegistrationContent() {
  const { tr } = useLanguage();
  const searchParams = useSearchParams();
  const eventIdParam = searchParams.get("eventId") ?? "";

  const [events, setEvents] = useState<EventOption[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState(eventIdParam);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    reference: string;
    eventTitle: string;
    fullName: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      setLoadingEvents(true);
      try {
        const res = await fetch("/api/events?status=Publié", {
          cache: "no-store",
        });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.events)) {
          const mapped: EventOption[] = data.events.map((row: ApiEvent) =>
            mapEventOption(row)
          );
          setEvents(mapped);

          if (mapped.length > 0) {
            const found = mapped.find((e) => e.id === eventIdParam);
            setSelectedEventId(found ? found.id : mapped[0].id);
          }
        }
      } catch {
        if (active) {
          setErrorMsg("Impossible de charger l'événement choisi.");
        }
      } finally {
        if (active) setLoadingEvents(false);
      }
    }
    loadEvents();
    return () => {
      active = false;
    };
  }, [eventIdParam]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedEvent) {
      setErrorMsg("Aucun événement sélectionné.");
      return;
    }
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Veuillez renseigner votre nom, e-mail et téléphone.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/events/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Erreur lors de l'inscription.");
        return;
      }

      setEvents((current) =>
        current.map((ev) =>
          ev.id === selectedEvent.id
            ? { ...ev, registered: ev.registered + 1 }
            : ev
        )
      );

      setConfirmed({
        reference: data.registration?.id
          ? `TCA-EVT-${data.registration.id}`
          : `TCA-EVT-${Date.now().toString().slice(-6)}`,
        eventTitle: selectedEvent.title,
        fullName: fullName.trim(),
        email: email.trim(),
      });
    } catch {
      setErrorMsg("Erreur réseau lors de l'envoi de votre inscription.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#f6f1e9] py-12 text-[#211f1c] lg:py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#686158] transition hover:text-[#df171d]"
            >
              <ArrowLeft size={17} />
              {tr("Retour aux événements")}
            </Link>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d8c7] bg-[#fffdf8] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#df171d]">
              <Sparkles size={14} />
              {tr("Inscription en ligne")}
            </span>
          </div>

          <div className="mb-10 max-w-2xl">
            <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
              {tr("Réserver votre")} <span className="text-[#df171d]">{tr("place")}</span>
            </h1>
            <p className="mt-3 text-base leading-7 text-[#686158]">
              {tr("Remplissez le formulaire ci-dessous pour confirmer votre participation à l’événement sélectionné.")}
            </p>
          </div>

          {confirmed ? (
            <div className="rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-8 shadow-[0_24px_70px_rgba(71,53,35,0.1)] md:p-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e4f4e8] text-[#24723d]">
                <CheckCircle2 size={34} />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-[#24723d]">
                {tr("Inscription enregistrée • Réf.")} {confirmed.reference}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold">
                {tr("Merci")} {confirmed.fullName}{tr(", votre place est réservée !")}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#686158]">
                {tr("Votre demande d’inscription pour")}{" "}
                <strong className="text-[#211f1c]">
                  {confirmed.eventTitle}
                </strong>{" "}
                {tr("a bien été prise en compte. Un récapitulatif pourra vous être communiqué à l’adresse")}{" "}
                <strong className="text-[#211f1c]">{confirmed.email}</strong>.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setFullName("");
                    setEmail("");
                    setPhone("");
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Inscrire une autre personne")}
                </button>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-3.5 text-sm font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  {tr("Voir tous les événements")}
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              {/* FORMULAIRE */}
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-[0_20px_55px_rgba(71,53,35,0.08)] md:p-8"
              >
                <h2 className="font-serif text-2xl font-bold">
                  {tr("Informations du participant")}
                </h2>

                {errorMsg && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#bd1117]">
                    {tr(errorMsg)}
                  </div>
                )}

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <span className="block text-sm font-bold text-[#211f1c]">
                      {tr("Événement choisi")}
                    </span>
                    {loadingEvents ? (
                      <div className="mt-2 flex h-12 items-center gap-2 rounded-xl border border-[#e6d8c7] bg-[#fbf7f0] px-4 text-sm text-[#686158]">
                        <Loader2 size={16} className="animate-spin" />
                        {tr("Chargement de l’événement...")}
                      </div>
                    ) : !selectedEvent ? (
                      <div className="mt-2 rounded-xl border border-[#e6d8c7] bg-[#fbf7f0] p-4 text-sm text-[#686158]">
                        {tr("Aucun événement disponible pour le moment.")}
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#efb5b7] bg-[#f8e8e5]/60 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-[#211f1c]">
                            {tr(selectedEvent.title)}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#686158]">
                            {tr(selectedEvent.date)} • {tr(selectedEvent.place)}
                          </p>
                        </div>
                        <Link
                          href="/events"
                          className="shrink-0 text-xs font-bold text-[#df171d] underline-offset-2 hover:underline"
                        >
                          {tr("Changer")}
                        </Link>
                      </div>
                    )}
                  </div>

                  <label className="text-sm font-bold">
                    {tr("Nom et prénom *")}
                    <div className="relative mt-2">
                      <User
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#81786f]"
                      />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={tr("Ex. : Amira Ben Ali")}
                        className="h-12 w-full rounded-xl border border-[#e6d8c7] bg-white pl-10 pr-4 text-sm font-normal outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>
                  </label>

                  <label className="text-sm font-bold">
                    {tr("Téléphone *")}
                    <div className="relative mt-2">
                      <Phone
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#81786f]"
                      />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={tr("Ex. : +216 20 000 000")}
                        className="h-12 w-full rounded-xl border border-[#e6d8c7] bg-white pl-10 pr-4 text-sm font-normal outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>
                  </label>

                  <label className="text-sm font-bold sm:col-span-2">
                    {tr("Adresse e-mail *")}
                    <div className="relative mt-2">
                      <Mail
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#81786f]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="exemple@email.com"
                        className="h-12 w-full rounded-xl border border-[#e6d8c7] bg-white pl-10 pr-4 text-sm font-normal outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10"
                      />
                    </div>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting || loadingEvents || !selectedEvent}
                  className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#df171d] px-6 text-sm font-bold text-white shadow-[0_12px_26px_rgba(223,23,29,0.22)] transition hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {tr("Validation en cours...")}
                    </>
                  ) : (
                    <>
                      {tr("Confirmer mon inscription")}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              {/* RÉCAPITULATIF DE L'ÉVÉNEMENT */}
              <aside className="h-fit rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-[0_20px_55px_rgba(71,53,35,0.08)] md:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#df171d]">
                  {tr("Récapitulatif")}
                </p>

                {loadingEvents ? (
                  <div className="mt-6 flex items-center gap-2 text-sm text-[#686158]">
                    <Loader2 size={16} className="animate-spin text-[#df171d]" />
                    {tr("Chargement...")}
                  </div>
                ) : selectedEvent ? (
                  <>
                    <div className="mt-4 overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fbf7f0]">
                      <img
                        src={selectedEvent.imageUrl}
                        alt={selectedEvent.title}
                        className="h-44 w-full object-cover"
                      />
                    </div>

                    <h2 className="mt-4 font-serif text-2xl font-bold">
                      {tr(selectedEvent.title)}
                    </h2>

                    <div className="mt-3 inline-flex rounded-full border border-[#efb5b7] bg-[#f8e8e5] px-3.5 py-1 text-xs font-semibold text-[#df171d]">
                      {tr(selectedEvent.category)} • {tr(selectedEvent.price)}
                    </div>

                    <div className="mt-6 space-y-4 border-t border-[#eadbc9] pt-5 text-sm">
                      <div className="flex items-start gap-3">
                        <CalendarDays
                          size={18}
                          className="mt-0.5 shrink-0 text-[#df171d]"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#686158]">
                            {tr("Date")}
                          </p>
                          <p className="font-bold">{tr(selectedEvent.date)}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock3
                          size={18}
                          className="mt-0.5 shrink-0 text-[#df171d]"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#686158]">
                            {tr("Horaire")}
                          </p>
                          <p className="font-bold">{tr(selectedEvent.time)}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <MapPin
                          size={18}
                          className="mt-0.5 shrink-0 text-[#df171d]"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#686158]">
                            {tr("Lieu")}
                          </p>
                          <p className="font-bold">{tr(selectedEvent.place)}</p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-[#686158]">
                    {tr("Aucun événement sélectionné.")}
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function EventRegistrationPage() {
  const { tr } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f1e9] text-sm font-semibold text-[#686158]">
          {tr("Chargement de la page d’inscription...")}
        </div>
      }
    >
      <EventRegistrationContent />
    </Suspense>
  );
}