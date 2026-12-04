import type { Metadata } from "next";
import "./globals.css";

import { LanguageProvider } from "./context/LanguageContext";
import WhatsAppButton from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  title: {
    default: "Tunisian Careers Academy",
    template: "%s | Tunisian Careers Academy",
  },

  description:
    "Centre de formation en langue allemande et accompagnement pour vos projets en Allemagne.",

  icons: {
    icon: "/images/logo-tca.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <LanguageProvider>
          {children}

          <WhatsAppButton />
        </LanguageProvider>
      </body>
    </html>
  );
}