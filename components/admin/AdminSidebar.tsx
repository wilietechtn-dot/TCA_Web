"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  FileText,
  GraduationCap,
  Headset,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  {
    label: "Tableau de bord",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Consultation",
    href: "/admin/consultations",
    icon: Headset,
  },
  {
    label: "Candidats",
    href: "/admin/apprenants",
    icon: UserRound,
  },
  {
    label: "Inscriptions",
    href: "/admin/registrations",
    icon: Users,
  },
  {
    label: "Cours",
    href: "/admin/courses",
    icon: BookOpen,
  },
  {
    label: "Événements",
    href: "/admin/events",
    icon: CalendarDays,
  },
  {
    label: "Préparation dossiers",
    href: "/admin/dossiers",
    icon: FileText,
  },
  {
    label: "Messages",
    href: "/admin/messages",
    icon: Mail,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {/* Barre mobile */}
      <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-[#463b33] bg-[#251f1b] px-4 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-[#fffdf8]">
            <Image
              src="/images/logo-tca.png"
              alt="Logo TCA"
              fill
              priority
              sizes="40px"
              className="object-contain p-1"
            />
          </div>

          <div>
            <p className="text-xs font-bold">TCA</p>
            <p className="text-[10px] text-[#ef3b40]">ADMINISTRATION</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#55473e] bg-[#302823]"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Fond mobile */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col border-r border-[#463b33] bg-[#251f1b] text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-24 items-center border-b border-[#463b33] px-6">
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8]">
              <Image
                src="/images/logo-tca.png"
                alt="Logo Tunisian Careers Academy"
                fill
                priority
                sizes="56px"
                className="object-contain p-1.5"
              />
            </div>

            <div>
              <p className="text-sm font-bold tracking-wide">
                TUNISIAN CAREERS
              </p>

              <p className="text-sm font-bold tracking-wide text-[#ef3b40]">
                ACADEMY
              </p>
            </div>
          </Link>
        </div>

        {/* Profil */}
        <div className="border-b border-[#463b33] px-5 py-5">
          <div className="flex items-center gap-3 rounded-xl bg-[#302823] p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#df171d]">
              <GraduationCap size={22} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold">Administration TCA</p>

              <p className="truncate text-xs text-[#bfb2a8]">
                Espace administrateur
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8f8177]">
            Menu principal
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[#df171d] text-white shadow-[0_8px_20px_rgba(223,23,29,0.22)]"
                    : "text-[#d8cdc3] hover:bg-[#302823] hover:text-white"
                }`}
              >
                <Icon size={20} strokeWidth={1.9} />

                <span>{item.label}</span>

                {active && (
                  <ChevronRight size={17} className="ml-auto text-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Déconnexion */}
        <div className="border-t border-[#463b33] p-4">
          <Link
            href="/admin/login"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-[#5a4d43] px-4 py-3 text-sm font-semibold text-[#e7ddd4] transition hover:border-[#df171d] hover:bg-[#302823] hover:text-white"
          >
            <LogOut size={20} />

            <span>Se déconnecter</span>
          </Link>

          <p className="mt-4 text-center text-[10px] text-[#80736a]">
            © 2026 Tunisian Careers Academy
          </p>
        </div>
      </aside>
    </>
  );
}