import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import AdminSidebar from "@/components/admin/AdminSidebar";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-admin",
});

type AdminPanelLayoutProps = {
  children: ReactNode;
};

export default function AdminPanelLayout({
  children,
}: AdminPanelLayoutProps) {
  return (
    <div
      className={`${inter.variable} min-h-screen bg-[#f6f1e9] text-[#211f1c] [font-family:var(--font-admin)]`}
    >
      <AdminSidebar />

      <main className="min-h-screen pt-16 lg:pl-72 lg:pt-0">
        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
