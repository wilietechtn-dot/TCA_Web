import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

type SiteLayoutProps = {
  children: React.ReactNode;
};

export default function SiteLayout({
  children,
}: SiteLayoutProps) {
  return (
    <>

      <Header />


      <main className="min-h-screen bg-[#f6f1e9] text-[#211f1c]">
        {children}
      </main>

      {/* Footer */}

      <Footer />

      {/* Bouton WhatsApp */}

      <WhatsAppButton />
    </>
  );
}