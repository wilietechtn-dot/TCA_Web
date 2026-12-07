"use client";

import { useLanguage } from "@/app/context/LanguageContext";
import { usePathname } from "next/navigation";

const phoneNumber = "21621404200";

const message =
  "Bonjour Tunisian Careers Academy, je souhaite obtenir plus d'informations sur vos services.";

export default function WhatsAppButton({ candidatePortal = false }: { candidatePortal?: boolean }) {
  const pathname = usePathname();
  const { tr } = useLanguage();

  const isCandidateRoute = pathname === "/espace-candidat" || pathname.startsWith("/espace-candidat/");
  if (pathname.startsWith("/admin") || (isCandidateRoute && !candidatePortal)) {
    return null;
  }

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    tr(message),
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={tr("Contacter TCA sur WhatsApp")}
      className="group fixed bottom-6 right-6 z-[9999] flex items-center gap-3"
    >
      {/* Texte */}

      <span className="hidden rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 text-sm font-semibold text-[#211f1c] shadow-xl transition-all group-hover:-translate-x-1 sm:block">
        {tr("Contactez-nous sur WhatsApp")}
      </span>

      {/* Bouton */}

      <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#fffdf8] bg-[#df171d] text-white shadow-[0_14px_35px_rgba(189,17,23,0.38)] transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-[#bd1117]">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M16 3.25C8.96 3.25 3.25 8.82 3.25 15.69C3.25 18.12 3.98 20.49 5.35 22.5L3.5 28.75L10.02 27.02C11.87 28.03 13.93 28.56 16 28.56C23.04 28.56 28.75 22.99 28.75 16.12C28.75 9.25 23.04 3.25 16 3.25Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d="M12.05 10.25C11.75 9.58 11.43 9.57 11.14 9.55H10.36C10.08 9.55 9.63 9.65 9.25 10.08C8.87 10.51 7.79 11.52 7.79 13.57C7.79 15.62 9.29 17.6 9.5 17.88C9.72 18.16 12.39 22.48 16.64 24.13C20.17 25.5 20.89 25.23 21.66 25.16C22.43 25.09 24.14 24.15 24.49 23.16C24.84 22.17 24.84 21.32 24.73 21.15C24.62 20.98 24.31 20.88 23.85 20.65L20.97 19.25C20.54 19.04 20.23 18.94 19.92 19.4C19.61 19.86 18.72 20.9 18.45 21.21C18.18 21.52 17.91 21.56 17.45 21.33C16.99 21.1 15.51 20.62 13.76 19.08C12.4 17.89 11.48 16.42 11.21 15.96C10.94 15.5 11.18 15.25 11.41 15.02C11.62 14.81 11.87 14.48 12.1 14.21C12.33 13.94 12.4 13.75 12.56 13.44C12.71 13.13 12.63 12.86 12.52 12.63L12.05 10.25Z"
            fill="currentColor"
          />
        </svg>

        <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-[3px] border-[#fffdf8] bg-[#e7aa18]" />
      </span>
    </a>
  );
}