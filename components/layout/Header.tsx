"use client";

import React, { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LockKeyhole,
  Mail,
  Menu,
  Phone,
  X,
  Headset,
  UserCheck,
  Heart,
  Send,
  Users,
  GraduationCap,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";

const navigation = [
  {
    label: "Accueil",
    href: "/",
  },
  {
    label: "Cours",
    href: "/courses",
  },
  {
    label: "Inscription",
    href: "/registration",
  },
  {
    label: "Consultation",
    href: "/consultation",
  },
  {
    label: "Événements",
    href: "/events",
  },
  {
    label: "Préparation dossier",
    href: "/preparation-dossier",
  },
  {
    label: "À propos",
    href: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

interface ConsultationFormData {
  fullName: string;
  email: string;
  phone: string;
  germanLevel: string;
  message: string;
}

export default function ConsultationPage() {
  const pathname = usePathname();

  // États du Header
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  // États du Formulaire
  const [formData, setFormData] = useState<ConsultationFormData>({
    fullName: "",
    email: "",
    phone: "",
    germanLevel: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMenus() {
    setMenuOpen(false);
    setLanguageOpen(false);
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Données envoyées :", formData);
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-[#FCF6F2] text-[#211f1c] selection:bg-[#df171d] selection:text-white">
      {/* ================= TON HEADER ================= */}
      <header className="sticky top-0 z-50 border-b border-[#463b33] bg-[#251f1b] text-[#fffdf8] shadow-[0_10px_35px_rgba(37,31,27,0.16)]">
        {/* BARRE SUPÉRIEURE */}
        <div className="border-b border-[#463b33] bg-[#1d1815]">
          <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-4 px-5 py-2 lg:px-8">
            {/* COORDONNÉES */}
            <div className="hidden items-center gap-6 text-xs text-[#d8cdc3] md:flex">
              <a
                href="tel:+21621404200"
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <Phone size={14} className="text-[#df171d]" />
                <span>+216 21 404 200</span>
              </a>

              <a
                href="mailto:t.careers.academy@gmail.com"
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <Mail size={14} className="text-[#df171d]" />
                <span>t.careers.academy@gmail.com</span>
              </a>
            </div>

            {/* CONNEXION ADMIN */}
            <Link
              href="/admin/login"
              onClick={closeMenus}
              className="ml-auto flex items-center gap-2 rounded-lg border border-[#5a4d43] bg-[#302823] px-3 py-1.5 text-xs font-semibold text-[#fffdf8] transition hover:border-[#df171d] hover:bg-[#df171d]"
            >
              <LockKeyhole size={14} />
              <span className="hidden sm:inline">
                Connexion administrateur
              </span>
              <span className="sm:hidden">Admin</span>
            </Link>
          </div>
        </div>

        {/* BARRE ROUGE */}
        <div className="h-1 bg-[#df171d]" />

        {/* NAVBAR PRINCIPALE */}
        <div className="mx-auto flex h-[86px] max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          {/* LOGO */}
          <Link
            href="/"
            onClick={closeMenus}
            className="group flex shrink-0 items-center gap-3"
            aria-label="Tunisian Careers Academy - Accueil"
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm">
              <Image
                src="/images/logo-tca.png"
                alt="Logo Tunisian Careers Academy"
                fill
                priority
                sizes="56px"
                className="object-contain p-1.5"
              />
            </div>

            <div className="hidden xl:block">
              <p className="text-sm font-bold tracking-wide text-[#fffdf8]">
                TUNISIAN CAREERS
              </p>
              <p className="text-sm font-bold tracking-wide text-[#ef3b40]">
                ACADEMY
              </p>
            </div>
          </Link>

          {/* NAVIGATION DESKTOP */}
          <nav
            className="hidden items-stretch self-stretch lg:flex"
            aria-label="Navigation principale"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center whitespace-nowrap px-3 text-[13px] font-medium transition-colors xl:px-4 xl:text-sm ${
                    active ? "text-white" : "text-[#d8cdc3] hover:text-white"
                  }`}
                >
                  {item.label}

                  <span
                    className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-transform duration-300 xl:left-4 xl:right-4 ${
                      active
                        ? "scale-x-100 bg-[#df171d]"
                        : "scale-x-0 bg-[#df171d] group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* ACTIONS DESKTOP */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {/* SÉLECTEUR DE LANGUE */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLanguageOpen((current) => !current);
                  setMenuOpen(false);
                }}
                className="flex h-12 items-center gap-2 rounded-xl border border-[#5a4d43] bg-[#302823] px-4 text-sm font-semibold text-[#fffdf8] transition hover:border-[#df171d]"
                aria-expanded={languageOpen}
                aria-label="Choisir la langue"
              >
                FR
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    languageOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {languageOpen && (
                <div className="absolute right-0 top-[58px] z-50 w-36 overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-1.5 text-[#211f1c] shadow-xl">
                  <button
                    type="button"
                    onClick={() => setLanguageOpen(false)}
                    className="w-full rounded-lg bg-[#f8e8e5] px-3 py-2.5 text-left text-sm font-semibold text-[#df171d]"
                  >
                    Français
                  </button>

                  <button
                    type="button"
                    onClick={() => setLanguageOpen(false)}
                    className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-[#efe4d5]"
                  >
                    Deutsch
                  </button>
                </div>
              )}
            </div>

            {/* BOUTON D’INSCRIPTION */}
            <Link
              href="/registration"
              onClick={closeMenus}
              className="flex h-12 items-center gap-2 whitespace-nowrap rounded-xl bg-[#df171d] px-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(223,23,29,0.24)] transition hover:-translate-y-0.5 hover:bg-[#bd1117] xl:px-6"
            >
              <span className="hidden xl:inline">Commencer maintenant</span>
              <span className="xl:hidden">S’inscrire</span>
              <ArrowRight size={18} />
            </Link>
          </div>

          {/* BOUTON MENU MOBILE */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((current) => !current);
              setLanguageOpen(false);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#5a4d43] bg-[#302823] text-white transition hover:border-[#df171d] lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {/* MENU MOBILE */}
        {menuOpen && (
          <div className="border-t border-[#463b33] bg-[#251f1b] px-5 pb-6 pt-3 lg:hidden">
            <nav
              className="mx-auto max-w-7xl space-y-1"
              aria-label="Navigation mobile"
            >
              {navigation.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenus}
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                      active
                        ? "bg-[#df171d] text-white"
                        : "text-[#e7ddd4] hover:bg-[#302823] hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </Link>
                );
              })}

              {/* CONNEXION ADMINISTRATEUR MOBILE */}
              <div className="mt-4 border-t border-[#463b33] pt-4">
                <Link
                  href="/admin/login"
                  onClick={closeMenus}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#5a4d43] bg-[#302823] px-5 py-3.5 text-sm font-semibold text-white transition hover:border-[#df171d]"
                >
                  <LockKeyhole size={17} />
                  Connexion administrateur
                </Link>
              </div>

              {/* LANGUES MOBILE */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className="rounded-xl bg-[#df171d] px-4 py-3 text-sm font-semibold text-white"
                >
                  Français
                </button>
                <button
                  type="button"
                  className="rounded-xl border border-[#5a4d43] bg-[#302823] px-4 py-3 text-sm font-semibold text-[#e7ddd4]"
                >
                  Deutsch
                </button>
              </div>

              {/* INSCRIPTION MOBILE */}
              <Link
                href="/registration"
                onClick={closeMenus}
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-5 py-4 font-bold text-white transition hover:bg-[#bd1117]"
              >
                Commencer maintenant
                <ArrowRight size={18} />
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* ================= PAGE CONSULTATION ================= */}
      <main className="relative overflow-hidden">
        {/* Formes décoratives abstraites en arrière-plan (SVG) */}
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
            fill="#F8EAE2"
            opacity="0.55"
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
              {/* Badge pilule */}
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full bg-[#f8e8e5] px-4 py-2 text-xs font-bold tracking-wider text-[#df171d] uppercase">
                <Headset className="h-4 w-4 stroke-[2.2]" />
                <span>CONSULTATION PERSONNALISÉE</span>
              </div>

              {/* Titre principal Serif */}
              <h1 className="font-serif text-5xl leading-[1.08] font-bold tracking-tight text-[#1E2235] sm:text-6xl">
                Prenez votre
                <span className="mt-1 block text-[#df171d]">consultation</span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-md text-base leading-relaxed text-[#463b33]">
                Bénéficiez d&apos;un accompagnement personnalisé avec nos
                experts pour choisir le meilleur parcours d&apos;apprentissage.
              </p>

              {/* Trait rouge décoratif */}
              <div className="mt-4 h-1 w-20 rounded-full bg-[#df171d]" />

              {/* Liste des 3 avantages */}
              <div className="mt-10 space-y-6">
                {/* Item 1 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <UserCheck className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Conseils personnalisés
                    </h3>
                    <p className="text-sm text-[#5a4d43]">par nos experts</p>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Heart className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Orientation adaptée
                    </h3>
                    <p className="text-sm text-[#5a4d43]">
                      à votre niveau et vos objectifs
                    </p>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Send className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Un accompagnement
                    </h3>
                    <p className="text-sm text-[#5a4d43]">à chaque étape</p>
                  </div>
                </div>
              </div>
            </div>

            {/* COLONNE DROITE : Image en arc + Formulaire superposé */}
            <div className="relative lg:col-span-7">
              {/* Visuel photo encadré par un arc rouge */}
              <div className="relative mx-auto ml-auto w-full max-w-2xl">
                <div className="relative h-[300px] overflow-hidden rounded-bl-[140px] border-b-[10px] border-l-[10px] border-[#df171d] bg-[#fffdf8] shadow-xl sm:h-[360px] sm:rounded-bl-[180px]">
                  <img
                    src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1000&q=80"
                    alt="Conseillère Tunisian Careers Academy en entretien"
                    className="h-full w-full object-cover object-center"
                  />

                  {/* Badge mural TCA */}
                  <div className="pointer-events-none absolute top-6 right-8 hidden items-center gap-2 rounded-xl border border-[#e6d8c7] bg-[#fffdf8]/90 px-3.5 py-2 shadow-sm backdrop-blur-xs sm:flex">
                    <div className="relative h-8 w-8">
                      <Image
                        src="/images/logo-tca.png"
                        alt="Logo TCA"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <div className="text-[10px] leading-tight font-bold tracking-wider text-[#251f1b]">
                      TUNISIAN CAREERS
                      <br />
                      <span className="text-[#df171d]">ACADEMY</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARTE DU FORMULAIRE (Superposée sur le bas de l'image) */}
              <div
                id="formulaire"
                className="relative z-10 mx-auto -mt-16 max-w-xl rounded-3xl border border-[#e6d8c7]/60 bg-[#fffdf8] p-6 shadow-[0_20px_50px_rgba(37,31,27,0.1)] sm:-mt-20 sm:p-9 lg:mr-6"
              >
                {/* En-tête de la carte formulaire */}
                <div className="mb-7 flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Headset className="h-7 w-7 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#1E2235] sm:text-2xl">
                      Réservez votre consultation
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5a4d43] sm:text-sm">
                      Remplissez le formulaire, nous vous contacterons
                      rapidement
                    </p>
                  </div>
                </div>

                {/* Message de confirmation après soumission */}
                {isSubmitted && (
                  <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                    <span>
                      Votre demande de consultation a bien été envoyée ! Un
                      conseiller TCA vous contactera rapidement.
                    </span>
                  </div>
                )}

                {/* Formulaire */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Ligne 1 : Nom complet & Email */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Nom complet */}
                    <div className="relative">
                      <Users className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Nom complet *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>

                    {/* Adresse e-mail */}
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Adresse e-mail *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>
                  </div>

                  {/* Ligne 2 : Téléphone & Niveau d'allemand */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Numéro de téléphone */}
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Numéro de téléphone *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>

                    {/* Niveau d'allemand */}
                    <div className="relative">
                      <GraduationCap className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <select
                        name="germanLevel"
                        value={formData.germanLevel}
                        onChange={handleChange}
                        className="w-full appearance-none rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-9 pl-10 text-sm text-[#211f1c] transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      >
                        <option value="" disabled>
                          Votre niveau d&apos;allemand
                        </option>
                        <option value="debutant">Débutant (A0)</option>
                        <option value="A1">A1 - Élémentaire</option>
                        <option value="A2">A2 - Pré-intermédiaire</option>
                        <option value="B1">B1 - Intermédiaire</option>
                        <option value="B2">B2 - Avancé</option>
                        <option value="C1">C1 - Autonome</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    </div>
                  </div>

                  {/* Ligne 3 : Message facultatif */}
                  <div className="relative">
                    <MessageSquare className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#251f1b]" />
                    <textarea
                      name="message"
                      rows={3}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Votre message (facultatif)"
                      className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                    />
                  </div>

                  {/* Bouton de soumission */}
                  <div className="pt-2 text-center">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#df171d] px-8 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_rgba(223,23,29,0.24)] transition hover:-translate-y-0.5 hover:bg-[#bd1117] active:translate-y-0"
                    >
                      <Send className="h-4 w-4" />
                      <span>Envoyer ma demande</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}