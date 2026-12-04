"use client";

import { useLanguage } from "@/app/context/LanguageContext";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const contactCards = [
  {
    title: "Téléphone",
    value: "+216 21 404 200",
    href: "tel:+21621404200",
    icon: Phone,
  },
  {
    title: "E-mail",
    value: "t.careers.academy@gmail.com",
    href: "mailto:t.careers.academy@gmail.com",
    icon: Mail,
  },
  {
    title: "Adresse",
    value: "55, Avenue Kheireddine Pacha, Monplaisir, Tunis",
    href: "#localisation",
    icon: MapPin,
  },
  {
    title: "Horaires",
    value: "Lundi–Vendredi : 9h00–18h00",
    href: "#formulaire",
    icon: Clock3,
  },
];

const subjectLabels: Record<string, string> = {
  cours: "Cours d’allemand",
  inscription: "Inscription",
  ausbildung: "Ausbildung",
  etudes: "Études en Allemagne",
  dossier: "Préparation de dossier",
  autre: "Autre demande",
};

export default function ContactPage() {
  const { tr } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setIsSubmitted(false);
    setErrorMsg("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const rawSubject = String(formData.get("subject") ?? "").trim();

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: String(formData.get("fullName") ?? "").trim(),
          email: String(formData.get("email") ?? "").trim(),
          phone: String(formData.get("phone") ?? "").trim(),
          subject: subjectLabels[rawSubject] ?? rawSubject,
          content: String(formData.get("message") ?? "").trim(),
          source: "Contact",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Impossible d'envoyer le message.");
      }

      setIsSubmitted(true);
      form.reset();

      setTimeout(() => {
        successRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 50);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de l'envoi."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}
        <section className="relative overflow-hidden bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-40 top-16 h-80 w-[650px] rounded-full border border-red-200" />
          <div className="pointer-events-none absolute -left-32 top-32 h-80 w-[720px] rounded-full border border-yellow-300" />

          <div className="relative mx-auto grid min-h-[580px] max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("CONTACTEZ-NOUS")}
              </p>

              <h1 className="mt-5 max-w-xl font-serif text-5xl font-bold leading-[1.05] text-[#211f1c] md:text-6xl">
                {tr("Parlons de")}{" "}
                <span className="text-[#df171d]">{tr("votre projet")}</span> {tr("en Allemagne")}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-[#686158]">
                {tr("Une question sur nos cours, votre inscription ou votre projet en Allemagne ? Notre équipe est disponible pour vous accompagner.")}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#formulaire"
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Nous écrire")}
                  <ArrowRight size={18} />
                </a>

                <a
                  href="tel:+21621404200"
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-6 py-4 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  <Phone size={18} />
                  {tr("Nous appeler")}
                </a>
              </div>
            </div>

            <div className="relative min-h-[400px] md:min-h-[480px]">
              <div className="absolute inset-0 overflow-hidden rounded-[100px_20px_100px_20px]">
                <Image
                  src="/images/contact-hero.png"
                  alt={tr("Conseillère Tunisian Careers Academy")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute left-4 top-20 z-10 flex items-center gap-4 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-12">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <MessageCircle size={22} />
                </div>

                <div>
                  <p className="font-serif font-bold">{tr("Réponse rapide")}</p>
                  <span className="text-xs text-[#746c63]">
                    {tr("Une équipe à votre écoute")}
                  </span>
                </div>
              </div>

              <div className="absolute bottom-20 left-4 z-10 flex items-center gap-4 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-10">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <CheckCircle2 size={22} />
                </div>

                <div>
                  <p className="font-serif font-bold">
                    {tr("Accompagnement personnalisé")}
                  </p>

                  <span className="text-xs text-[#746c63]">
                    {tr("Des conseils adaptés à votre projet")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CARTES DE CONTACT */}
        <section className="mx-auto -mt-5 max-w-7xl px-5 lg:px-8">
          <div className="grid overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_20px_55px_rgba(71,53,35,0.13)] md:grid-cols-2 lg:grid-cols-4">
            {contactCards.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.title}
                  href={item.href}
                  className="group flex items-center gap-4 border-b border-[#e6d8c7] p-6 transition hover:bg-[#f8e8e5] md:border-r"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#df171d] text-[#df171d] transition group-hover:bg-[#df171d] group-hover:text-white">
                    <Icon size={21} />
                  </div>

                  <div>
                    <p className="font-serif text-lg font-bold">{tr(item.title)}</p>

                    <p className="mt-1 break-words text-xs leading-5 text-[#746c63]">
                      {item.value}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* FORMULAIRE */}
        <section
          id="formulaire"
          className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
        >
          <div className="mb-12 text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
              {tr("NOUS SOMMES À VOTRE ÉCOUTE")}
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">
              {tr("Comment pouvons-nous vous aider ?")}
            </h2>

            <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
          </div>

          <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_24px_70px_rgba(71,53,35,0.12)] lg:grid-cols-[1.25fr_0.75fr]">
            <div className="p-7 md:p-12">
              <h3 className="font-serif text-2xl font-bold">
                {tr("Envoyez-nous un message")}
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#746c63]">
                {tr("Remplissez le formulaire et notre équipe vous contactera dès que possible.")}
              </p>

              {isSubmitted && (
                <div
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  className="mt-7 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700 outline-none"
                >
                  <CheckCircle2 className="mt-0.5 shrink-0" size={21} />

                  <div>
                    <p className="font-semibold">{tr("Message envoyé")}</p>

                    <p className="mt-1 text-sm">
                      {tr("Merci. Votre demande a bien été enregistrée et notre équipe vous répondra rapidement.")}
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-[#bd1117]"
                >
                  {tr(errorMsg)}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-8 grid gap-5 md:grid-cols-2"
              >
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {tr("Nom et prénom")}
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    placeholder={tr("Votre nom complet")}
                    className="contact-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {tr("Adresse e-mail")}
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="exemple@email.com"
                    className="contact-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {tr("Téléphone")}
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="+216 XX XXX XXX"
                    className="contact-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {tr("Sujet")}
                  </label>

                  <select
                    id="subject"
                    name="subject"
                    required
                    defaultValue=""
                    className="contact-input"
                  >
                    <option value="" disabled>
                      {tr("Sélectionnez un sujet")}
                    </option>

                    <option value="cours">{tr("Cours d’allemand")}</option>
                    <option value="inscription">{tr("Inscription")}</option>
                    <option value="ausbildung">Ausbildung</option>
                    <option value="etudes">{tr("Études en Allemagne")}</option>
                    <option value="dossier">{tr("Préparation de dossier")}</option>
                    <option value="autre">{tr("Autre demande")}</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {tr("Votre message")}
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={6}
                    placeholder={tr("Décrivez votre demande...")}
                    className="contact-input resize-none"
                  />
                </div>

                <label className="flex items-start gap-3 text-sm text-[#686158] md:col-span-2">
                  <input
                    type="checkbox"
                    required
                    className="mt-1 accent-[#df171d]"
                  />

                  <span>
                    {tr("J’accepte la")}{" "}
                    <Link
                      href="/politique-de-confidentialite"
                      className="font-medium text-[#df171d] underline"
                    >
                      {tr("politique de confidentialité")}
                    </Link>
                    .
                  </span>
                </label>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#df171d] px-7 py-4 font-semibold text-white transition hover:bg-[#bd1117] disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        {tr("Envoi en cours...")}
                        <Loader2 size={18} className="animate-spin" />
                      </>
                    ) : (
                      <>
                        {tr("Envoyer mon message")}
                        <Send size={18} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* INFORMATIONS */}
            <aside className="border-l border-[#e6d8c7] bg-[#efe4d5] p-7 md:p-12">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("CONTACT DIRECT")}
              </p>

              <h3 className="mt-4 font-serif text-3xl font-bold">
                {tr("Nous sommes à votre écoute")}
              </h3>

              <p className="mt-5 text-sm leading-7 text-[#686158]">
                {tr("Contactez-nous pour obtenir plus d’informations sur nos cours et nos services d’accompagnement.")}
              </p>

              <div className="mt-8 space-y-6">
                <a
                  href="tel:+21621404200"
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Phone size={20} />
                  </div>

                  <div>
                    <p className="font-semibold">{tr("Téléphone")}</p>
                    <p className="mt-1 text-sm text-[#746c63]">
                      +216 21 404 200
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:t.careers.academy@gmail.com"
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Mail size={20} />
                  </div>

                  <div>
                    <p className="font-semibold">{tr("E-mail")}</p>
                    <p className="mt-1 break-all text-sm text-[#746c63]">
                      t.careers.academy@gmail.com
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Clock3 size={20} />
                  </div>

                  <div>
                    <p className="font-semibold">{tr("Horaires")}</p>
                    <p className="mt-1 text-sm text-[#746c63]">
                      {tr("Lundi–Vendredi : 9h00–18h00")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <p className="font-semibold">{tr("Adresse")}</p>

                    <p className="mt-1 text-sm leading-6 text-[#746c63]">
                      {tr("55, Avenue Kheireddine Pacha, 5ème Étage, Monplaisir, Tunis")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 border-t border-[#d8c3ab] pt-8">
                <p className="font-serif text-xl font-bold">
                  {tr("Suivez-nous")}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href="https://www.instagram.com/tunisian.careers.academy"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#df171d] bg-[#fffdf8] px-4 py-2.5 text-sm font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                  >
                    Instagram
                  </a>

                  <a
                    href="https://www.facebook.com/profile.php?id=61577236791991"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#df171d] bg-[#fffdf8] px-4 py-2.5 text-sm font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                  >
                    Facebook
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* LOCALISATION */}
        <section id="localisation" className="border-t border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
            <div className="mb-12 text-center">
              <p className="text-xs font-bold tracking-[0.2em] text-[#df171d]">
                {tr("NOTRE ADRESSE")}
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                {tr("Retrouvez-nous à Tunis")}
              </h2>

              <div className="mx-auto mt-4 h-0.5 w-20 bg-gradient-to-r from-[#171717] via-[#df171d] to-[#e7aa18]" />
            </div>

            <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_18px_45px_rgba(71,53,35,0.1)] lg:grid-cols-[1.3fr_0.7fr]">
              <div className="min-h-[400px]">
                <iframe
                  title={tr("Localisation Tunisian Careers Academy")}
                  src="https://www.google.com/maps?q=55%20Avenue%20Kheireddine%20Pacha%20Monplaisir%20Tunis&output=embed"
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="min-h-[400px] border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="flex flex-col justify-center p-8 md:p-12">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                  <MapPin size={25} />
                </div>

                <h3 className="mt-6 font-serif text-2xl font-bold">
                  Tunisian Careers Academy
                </h3>

                <p className="mt-4 leading-7 text-[#686158]">
                  55, Avenue Kheireddine Pacha
                  <br />
                  {tr("5ème Étage")}
                  <br />
                  Monplaisir, Tunis
                  <br />
                  {tr("Tunisia")}
                </p>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=55+Avenue+Kheireddine+Pacha+Monplaisir+Tunis"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 flex items-center justify-center gap-2 rounded-lg border border-[#df171d] bg-[#fffdf8] px-5 py-3.5 font-semibold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  {tr("Obtenir l’itinéraire")}
                  <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}