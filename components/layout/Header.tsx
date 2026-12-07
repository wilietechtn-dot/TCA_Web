"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Globe,
  LockKeyhole,
  Mail,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { useLanguage, type Locale } from "@/app/context/LanguageContext";

interface NavSubItem {
  label: string;
  href: string;
}

interface NavItem {
  label: string;
  href?: string;
  children?: NavSubItem[];
}

const languageOptions: { code: Locale; short: string; label: string }[] = [
  { code: "fr", short: "FR", label: "Français" },
  { code: "en", short: "EN", label: "English" },
  { code: "de", short: "DE", label: "Deutsch" },
];

export default function Header() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [desktopServicesOpen, setDesktopServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const serviceItems: NavSubItem[] = [
    {
      label: t("Inscription", "Registration", "Anmeldung"),
      href: "/registration",
    },
    {
      label: t("Consultation", "Consultation", "Beratung"),
      href: "/consultation",
    },
    {
      label: t(
        "Préparation dossier",
        "Application file",
        "Unterlagenvorbereitung"
      ),
      href: "/preparation-dossier",
    },
  ];

  const navigation: NavItem[] = [
    {
      label: t("Accueil", "Home", "Startseite"),
      href: "/",
    },
    {
      label: t("Test de niveau", "Placement test", "Einstufungstest"),
      href: "/test-de-niveau",
    },
    {
      label: t("Cours", "Courses", "Kurse"),
      href: "/courses",
    },
    {
      label: t("Services", "Services", "Leistungen"),
      children: serviceItems,
    },
    {
      label: t("Événements", "Events", "Veranstaltungen"),
      href: "/events",
    },
    {
      label: t("À propos", "About", "Über uns"),
      href: "/about",
    },
    {
      label: t("Espace candidat", "Candidate portal", "Bewerberportal"),
      href: "/espace-candidat",
    },
    {
      label: t("Contact", "Contact", "Kontakt"),
      href: "/contact",
    },
  ];

  function isPathActive(href?: string) {
    if (!href) return false;
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function isServicesActive() {
    return serviceItems.some((item) => isPathActive(item.href));
  }

  function closeMenus() {
    setMenuOpen(false);
    setDesktopServicesOpen(false);
    setLangMenuOpen(false);
  }

  function handleSelectLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    setLangMenuOpen(false);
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

          {/* SÉLECTEUR DE LANGUE + CONNEXION ADMIN */}
          <div className="ml-auto flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                aria-expanded={langMenuOpen}
                aria-label={t("Langue", "Language", "Sprache")}
                onClick={() => setLangMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-lg border border-[#5a4d43] bg-[#302823] px-2.5 py-1.5 text-xs font-semibold text-[#fffdf8] transition hover:border-[#df171d]"
              >
                <Globe size={14} className="text-[#ef3b40]" />
                <span className="uppercase">{locale}</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${
                    langMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-36 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-1 text-[#211f1c] shadow-xl">
                  {languageOptions.map((option) => {
                    const selected = locale === option.code;
                    return (
                      <button
                        key={option.code}
                        type="button"
                        onClick={() => handleSelectLocale(option.code)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                          selected
                            ? "bg-[#f8e8e5] font-bold text-[#df171d]"
                            : "text-[#211f1c] hover:bg-[#efe4d5] hover:text-[#df171d]"
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="text-[10px] font-bold uppercase opacity-75">
                          {option.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/admin/login"
              onClick={closeMenus}
              className="flex items-center gap-2 rounded-lg border border-[#5a4d43] bg-[#302823] px-3 py-1.5 text-xs font-semibold text-[#fffdf8] transition hover:border-[#df171d] hover:bg-[#df171d]"
            >
              <LockKeyhole size={14} />
              <span className="hidden sm:inline">
                {t(
                  "Connexion administrateur",
                  "Admin login",
                  "Admin-Anmeldung"
                )}
              </span>
              <span className="sm:hidden">Admin</span>
            </Link>
          </div>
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
          aria-label={t(
            "Tunisian Careers Academy - Accueil",
            "Tunisian Careers Academy - Home",
            "Tunisian Careers Academy - Startseite"
          )}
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
          aria-label={t(
            "Navigation principale",
            "Main navigation",
            "Hauptnavigation"
          )}
        >
          {navigation.map((item) => {
            if (item.children) {
              const active = isServicesActive();

              return (
                <div
                  key={item.label}
                  className="relative flex items-stretch"
                  onMouseEnter={() => setDesktopServicesOpen(true)}
                  onMouseLeave={() => setDesktopServicesOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={desktopServicesOpen}
                    onClick={() => {
                      setDesktopServicesOpen((prev) => !prev);
                    }}
                    className={`group relative flex items-center gap-1.5 whitespace-nowrap px-3 text-[13px] font-medium transition-colors xl:px-4 xl:text-sm ${
                      active || desktopServicesOpen
                        ? "text-white"
                        : "text-[#d8cdc3] hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform duration-200 ${
                        desktopServicesOpen ? "rotate-180" : ""
                      }`}
                    />

                    <span
                      className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full transition-transform duration-300 xl:left-4 xl:right-4 ${
                        active
                          ? "scale-x-100 bg-[#df171d]"
                          : "scale-x-0 bg-[#df171d] group-hover:scale-x-100"
                      }`}
                    />
                  </button>

                  {desktopServicesOpen && (
                    <div className="absolute left-1/2 top-[calc(100%-2px)] z-50 w-56 -translate-x-1/2 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-1.5 text-[#211f1c] shadow-xl">
                      {item.children.map((subItem) => {
                        const subActive = isPathActive(subItem.href);
                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            onClick={closeMenus}
                            className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                              subActive
                                ? "bg-[#f8e8e5] font-semibold text-[#df171d]"
                                : "text-[#211f1c] hover:bg-[#efe4d5] hover:text-[#df171d]"
                            }`}
                          >
                            {subItem.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            const href = item.href ?? "/";
            const active = isPathActive(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={closeMenus}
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
          <Link
            href="/registration"
            onClick={closeMenus}
            className="flex h-12 items-center gap-2 whitespace-nowrap rounded-xl bg-[#df171d] px-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(223,23,29,0.24)] transition hover:-translate-y-0.5 hover:bg-[#bd1117] xl:px-6"
          >
            <span className="hidden xl:inline">
              {t("Commencer maintenant", "Get started now", "Jetzt starten")}
            </span>
            <span className="xl:hidden">
              {t("S’inscrire", "Register", "Anmelden")}
            </span>
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* BOUTON MENU MOBILE */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((current) => !current);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#5a4d43] bg-[#302823] text-white transition hover:border-[#df171d] lg:hidden"
          aria-expanded={menuOpen}
          aria-label={
            menuOpen
              ? t("Fermer le menu", "Close menu", "Menü schließen")
              : t("Ouvrir le menu", "Open menu", "Menü öffnen")
          }
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* MENU MOBILE */}
      {menuOpen && (
        <div className="border-t border-[#463b33] bg-[#251f1b] px-5 pb-6 pt-3 lg:hidden">
          <nav
            className="mx-auto max-w-7xl space-y-1"
            aria-label={t(
              "Navigation mobile",
              "Mobile navigation",
              "Mobile Navigation"
            )}
          >
            <div className="mb-3 grid grid-cols-3 gap-2 rounded-xl border border-[#463b33] bg-[#1d1815] p-1.5">
              {languageOptions.map((option) => {
                const selected = locale === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => handleSelectLocale(option.code)}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      selected
                        ? "bg-[#df171d] text-white"
                        : "text-[#d8cdc3] hover:bg-[#302823] hover:text-white"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {navigation.map((item) => {
              if (item.children) {
                const active = isServicesActive();

                return (
                  <div key={item.label} className="space-y-1">
                    <button
                      type="button"
                      aria-expanded={mobileServicesOpen}
                      onClick={() => setMobileServicesOpen((prev) => !prev)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                        active
                          ? "bg-[#302823] text-white"
                          : "text-[#e7ddd4] hover:bg-[#302823] hover:text-white"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={17}
                        className={`transition-transform duration-200 ${
                          mobileServicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {mobileServicesOpen && (
                      <div className="ml-3 space-y-1 border-l border-[#463b33] pl-3">
                        {item.children.map((subItem) => {
                          const subActive = isPathActive(subItem.href);
                          return (
                            <Link
                              key={subItem.href}
                              href={subItem.href}
                              onClick={closeMenus}
                              className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                                subActive
                                  ? "bg-[#df171d] text-white"
                                  : "text-[#e7ddd4] hover:bg-[#302823] hover:text-white"
                              }`}
                            >
                              <span>{subItem.label}</span>
                              {subActive && (
                                <span className="h-2 w-2 rounded-full bg-white" />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const href = item.href ?? "/";
              const active = isPathActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenus}
                  className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#df171d] text-white"
                      : "text-[#e7ddd4] hover:bg-[#302823] hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && <span className="h-2 w-2 rounded-full bg-white" />}
                </Link>
              );
            })}

            <div className="mt-4 border-t border-[#463b33] pt-4">
              <Link
                href="/admin/login"
                onClick={closeMenus}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#5a4d43] bg-[#302823] px-5 py-3.5 text-sm font-semibold text-white transition hover:border-[#df171d]"
              >
                <LockKeyhole size={17} />
                {t(
                  "Connexion administrateur",
                  "Admin login",
                  "Admin-Anmeldung"
                )}
              </Link>
            </div>

            <Link
              href="/registration"
              onClick={closeMenus}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-5 py-4 font-bold text-white transition hover:bg-[#bd1117]"
            >
              {t("Commencer maintenant", "Get started now", "Jetzt starten")}
              <ArrowRight size={18} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}