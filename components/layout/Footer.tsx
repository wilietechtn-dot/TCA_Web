import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

export default function Footer() {
  return (
    <>
      <section className="bg-[#df171d] px-5 py-7 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">
          <h2 className="font-serif text-2xl font-bold">
            Votre avenir en Allemagne commence ici.
          </h2>

          <Link
            href="/registration"
            className="flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold"
          >
            Réserver ma place
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="bg-[#191b1e] px-5 py-14 text-gray-300">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-5 flex items-center gap-3">
              <span className="font-serif text-3xl font-bold text-white">
                TA
              </span>

              <span className="text-xs font-bold leading-tight text-white">
                TUNISIAN CAREERS
                <br />
                <span className="text-[#df171d]">ACADEMY</span>
              </span>
            </Link>

            <p className="text-sm leading-7 text-gray-400">
              Votre partenaire de confiance pour étudier, travailler et réussir
              en Allemagne.
            </p>

            <div className="mt-5 flex gap-3">
              <a
                href="https://www.instagram.com/tunisian.careers.academy"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-gray-600 p-2"
              >
<Camera size={17} />              </a>

              <a
                href="https://www.facebook.com/p/Tunisian-Careers-Academy"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-gray-600 p-2"
              >
               <Users size={17} />
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold text-white">Nos services</h3>
            <Link href="/courses">Cours d’allemand</Link>
            <Link href="/dossier">Préparation de dossier</Link>
            <Link href="/events">Événements</Link>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold text-white">Informations</h3>
            <Link href="/about">À propos</Link>
            <Link href="/events">Événements</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <div className="flex flex-col gap-4 text-sm">
            <h3 className="font-semibold text-white">Contactez-nous</h3>

            <a href="tel:+21621404200" className="flex gap-3">
              <Phone size={17} className="text-[#df171d]" />
              +216 21 404 200
            </a>

            <a
              href="mailto:t.careers.academy@gmail.com"
              className="flex gap-3"
            >
              <Mail size={17} className="text-[#df171d]" />
              t.careers.academy@gmail.com
            </a>

            <p className="flex gap-3 leading-6">
              <MapPin
                size={17}
                className="shrink-0 text-[#df171d]"
              />
              55, Avenue Kheireddine Pacha, 5ème Étage, Monplaisir, Tunis
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}