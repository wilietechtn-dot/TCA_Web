import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Administration | TCA",
  description: "Espace d’administration de Tunisian Careers Academy",
};

type AdminLayoutProps = {
  children: React.ReactNode;
};

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  return <>{children}</>;
}