"use client";

import { useLanguage } from "@/app/context/LanguageContext";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

function InstagramIcon({ className = "h-[17px] w-[17px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "h-[17px] w-[17px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
    </svg>
  );
}

export default function Footer() {
  const { tr } = useLanguage();
  return (
    <>
      <section className="bg-[#df171d] px-5 py-7 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <h2 className="font-serif text-2xl font-bold">
            {tr("Votre avenir en Allemagne commence ici.")}
          </h2>

          <Link
            href="/registration"
            className="inline-flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold transition hover:bg-white hover:text-[#df171d]"
          >
            {tr("Réserver ma place")}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="bg-[#191b1e] px-5 pt-14 pb-8 text-gray-300 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* MARQUE */}
          <div>
            <Link href="/" className="mb-5 flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-[#463b33] bg-[#fffdf8]">
                <Image
                  src="/images/logo-tca.png"
                  alt={tr("Logo Tunisian Careers Academy")}
                  fill
                  sizes="48px"
                  className="object-contain p-1"
                />
              </div>

              <span className="text-xs font-bold leading-tight tracking-wide text-white">
                TUNISIAN CAREERS
                <br />
                <span className="text-[#df171d]">ACADEMY</span>
              </span>
            </Link>

            <p className="text-sm leading-7 text-gray-400">
              {tr("Votre partenaire de confiance pour étudier, travailler et réussir en Allemagne.")}
            </p>

            <div className="mt-5 flex gap-3">
              <a
                href="https://www.instagram.com/tunisian.careers.academy"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Tunisian Careers Academy"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-600 text-gray-300 transition hover:border-[#df171d] hover:bg-[#df171d] hover:text-white"
              >
                <InstagramIcon />
              </a>

              <a
                href="https://www.facebook.com/profile.php?id=61577236791991"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook Tunisian Careers Academy"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-600 text-gray-300 transition hover:border-[#df171d] hover:bg-[#df171d] hover:text-white"
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          {/* NOS SERVICES */}
          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold text-white">{tr("Nos services")}</h3>
            <Link
              href="/courses"
              className="transition-colors hover:text-white"
            >
              {tr("Cours d’allemand")}
            </Link>
            <Link
              href="/registration"
              className="transition-colors hover:text-white"
            >
              {tr("Inscription")}
            </Link>
            <Link
              href="/consultation"
              className="transition-colors hover:text-white"
            >
              {tr("Consultation personnalisée")}
            </Link>
            <Link
              href="/preparation-dossier"
              className="transition-colors hover:text-white"
            >
              {tr("Préparation dossier")}
            </Link>
          </div>

          {/* INFORMATIONS */}
          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold text-white">{tr("Informations")}</h3>
            <Link
              href="/test-de-niveau"
              className="transition-colors hover:text-white"
            >
              {tr("Test de niveau")}
            </Link>
            <Link
              href="/events"
              className="transition-colors hover:text-white"
            >
              {tr("Événements")}
            </Link>
            <Link
              href="/about"
              className="transition-colors hover:text-white"
            >
              {tr("À propos")}
            </Link>
            <Link
              href="/contact"
              className="transition-colors hover:text-white"
            >
              {tr("Contact")}
            </Link>
          </div>

          {/* CONTACTEZ-NOUS */}
          <div className="flex flex-col gap-4 text-sm">
            <h3 className="font-semibold text-white">{tr("Contactez-nous")}</h3>

            <a
              href="tel:+21621404200"
              className="flex items-center gap-3 transition-colors hover:text-white"
            >
              <Phone size={17} className="shrink-0 text-[#df171d]" />
              <span>+216 21 404 200</span>
            </a>

            <a
              href="mailto:t.careers.academy@gmail.com"
              className="flex items-center gap-3 break-all transition-colors hover:text-white"
            >
              <Mail size={17} className="shrink-0 text-[#df171d]" />
              <span>t.careers.academy@gmail.com</span>
            </a>

            <p className="flex items-start gap-3 leading-6">
              <MapPin size={17} className="mt-1 shrink-0 text-[#df171d]" />
              <span>
                {tr("55, Avenue Kheireddine Pacha, 5ème Étage, Monplaisir, Tunis")}
              </span>
            </p>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-gray-800 pt-6 text-xs text-gray-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {tr("Tunisian Careers Academy. Tous droits réservés.")}
          </p>
          <p>{tr("Monplaisir, Tunis — Tunisie")}</p>
        </div>
      </footer>
    </>
  );
}