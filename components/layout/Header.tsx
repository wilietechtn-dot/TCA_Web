"use client";

import { useState } from "react";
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
} from "lucide-react";

const navigation = [
  {
    label: "Accueil",
    href: "/",
  },
  {
  label: "Test de niveau",
  href: "/test-de-niveau",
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

export default function Header() {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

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

  return (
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
                  active
                    ? "text-white"
                    : "text-[#d8cdc3] hover:text-white"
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
            <span className="hidden xl:inline">
              Commencer maintenant
            </span>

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
  );
}