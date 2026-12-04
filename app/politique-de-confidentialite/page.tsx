"use client";

import { useLanguage } from "@/app/context/LanguageContext";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  Database,
  FileCheck2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const sections = [
  {
    icon: ShieldCheck,
    number: "01",
    title: "Présentation et engagement de confidentialité",
    paragraphs: [
      "Tunisian Careers Academy (TCA) attache une importance particulière à la protection et à la confidentialité des données personnelles et documents transmis par ses candidats, étudiants et visiteurs.",
      "Les informations recueillies via nos formulaires (inscription aux cours, consultation personnalisée, test de niveau, préparation de dossier et contact) sont traitées avec rigueur, loyauté et uniquement dans le cadre de nos services d’orientation, de formation linguistique et d’accompagnement vers l’Allemagne.",
    ],
  },
  {
    icon: Scale,
    number: "02",
    title: "Cadre légal applicable en Tunisie (Loi n° 2004-63)",
    paragraphs: [
      "Le traitement des données à caractère personnel effectué par Tunisian Careers Academy est régi par la législation tunisienne en vigueur, notamment la Loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel, sous le contrôle de l’Instance Nationale de Protection des Données Personnelles (INPDP).",
      "Conformément aux dispositions de cette loi, toute collecte et tout traitement de données reposent sur le consentement préalable, libre et éclairé de la personne concernée, ainsi que sur le respect strict des principes de finalité, de proportionnalité et de sécurité.",
    ],
  },
  {
    icon: Database,
    number: "03",
    title: "Données et documents collectés",
    paragraphs: [
      "Selon le formulaire rempli, nous pouvons collecter les informations suivantes :",
    ],
    bullets: [
      "Identité et coordonnées : nom et prénom, date de naissance, nationalité, adresse postale, numéro de téléphone et adresse e-mail.",
      "Parcours et projet : niveau d’allemand actuel, format de cours souhaité, projet envisagé (Ausbildung, études universitaires, recherche d’emploi, Chancenkarte) et domaine d’activité.",
      "Documents justificatifs : copie du passeport, CV, diplômes ou pièces nécessaires à l’analyse et à la structuration de votre dossier.",
    ],
  },
  {
    icon: FileCheck2,
    number: "04",
    title: "Finalités d’utilisation",
    paragraphs: [
      "Vos données et documents sont utilisés exclusivement pour :",
    ],
    bullets: [
      "Évaluer votre niveau, votre éligibilité et vos besoins pédagogiques ou d’orientation.",
      "Vous recontacter par téléphone, e-mail ou messagerie suite à votre demande.",
      "Préparer, organiser et suivre votre dossier de formation ou de mobilité vers l’Allemagne.",
      "Assurer le suivi administratif interne et prévenir les doublons ou abus sur nos formulaires.",
    ],
  },
  {
    icon: LockKeyhole,
    number: "05",
    title: "Sécurité, conservation et accès",
    paragraphs: [
      "Conformément aux exigences de la Loi organique n° 2004-63, TCA met en œuvre les mesures techniques et organisationnelles nécessaires pour protéger vos données contre tout accès non autorisé, perte, altération ou divulgation.",
      "L’accès à vos informations et documents sensibles (notamment votre passeport, CV et diplômes) est strictement limité à l’équipe pédagogique et aux conseillers habilités de Tunisian Careers Academy. Nous ne vendons, ne louons et ne cédons jamais vos données personnelles à des tiers non autorisés, et tout transfert éventuel vers un organisme partenaire (en Tunisie ou en Allemagne) n’intervient qu’avec votre accord exprès dans le cadre de votre dossier.",
    ],
  },
  {
    icon: UserCheck,
    number: "06",
    title: "Vos droits conformément à la loi tunisienne",
    paragraphs: [
      "En application des articles 27 et suivants de la Loi organique n° 2004-63 du 27 juillet 2004, vous disposez d’un droit d’information, d’accès, de rectification, de mise à jour, d’opposition et de suppression de vos données à caractère personnel.",
      "Pour exercer ces droits ou poser toute question relative au traitement de vos informations, vous pouvez contacter directement notre équipe aux coordonnées ci-dessous.",
    ],
  },
];

export default function PolitiqueConfidentialitePage() {
  const { tr } = useLanguage();
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        {/* HERO */}
        <section className="relative border-b border-[#e6d8c7] bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-44 top-12 h-80 w-[680px] rounded-full border border-[#df171d]/15" />
          <div className="pointer-events-none absolute -left-32 top-28 h-80 w-[740px] rounded-full border border-[#e7aa18]/25" />

          <div className="relative mx-auto max-w-5xl px-5 py-16 text-center lg:px-8 lg:py-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e6d8c7] bg-[#fffdf8] px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-[#df171d] uppercase shadow-2xs">
              <LockKeyhole size={14} />
              <span>{tr("PROTECTION DES DONNÉES — TUNISIE")}</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.1] md:text-6xl">
              <span className="text-[#df171d]">{tr("Politique de confidentialité")}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#686158] md:text-lg">
              {tr("Découvrez comment Tunisian Careers Academy collecte, protège et utilise vos informations personnelles conformément à la Loi organique n° 2004-63 du 27 juillet 2004 relative à la protection des données à caractère personnel en Tunisie.")}
            </p>

            <div className="mx-auto mt-6 flex h-1 w-24 overflow-hidden rounded-full">
              <span className="w-1/3 bg-[#171717]" />
              <span className="w-1/3 bg-[#df171d]" />
              <span className="w-1/3 bg-[#e7aa18]" />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#686158]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6d8c7] bg-[#fffdf8] px-3.5 py-2">
                <Clock3 size={14} className="text-[#df171d]" />
                {tr("Dernière mise à jour : Décembre 2026")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6d8c7] bg-[#fffdf8] px-3.5 py-2">
                <Scale size={14} className="text-[#df171d]" />
                {tr("Loi tunisienne n° 2004-63 (INPDP)")}
              </span>
            </div>
          </div>
        </section>

        {/* CONTENU PRINCIPAL */}
        <section className="mx-auto max-w-5xl px-5 py-16 lg:px-8">
          <div className="mb-8">
            <Link
              href="/preparation-dossier#formulaire"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#686158] transition hover:text-[#df171d]"
            >
              <ArrowLeft size={16} />
              {tr("Retour au formulaire de préparation de dossier")}
            </Link>
          </div>

          <div className="space-y-6">
            {sections.map(({ icon: Icon, number, title, paragraphs, bullets }) => (
              <article
                key={number}
                className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm md:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fbf2e5] text-[#df171d]">
                      <Icon size={22} />
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#211f1c]">
                      {tr(title)}
                    </h2>
                  </div>

                  <span className="w-fit rounded-lg bg-[#fbf7f0] px-3 py-1 font-serif text-sm font-bold text-[#686158]">
                    {number}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm leading-7 text-[#686158] md:text-base">
                  {paragraphs.map((text) => (
                    <p key={text}>{tr(text)}</p>
                  ))}

                  {bullets && (
                    <ul className="mt-3 space-y-2.5 pl-1">
                      {bullets.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#df171d]" />
                          <span>{tr(item)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}

            {/* CONTACT DPO / RÉCLAMATIONS */}
            <article className="rounded-2xl border border-[#e6d8c7] bg-[#efe4d5] p-6 shadow-sm md:p-8">
              <p className="text-xs font-bold tracking-[0.18em] text-[#df171d] uppercase">
                {tr("CONTACT & EXERCICE DE VOS DROITS")}
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#211f1c]">
                {tr("Une question sur vos données personnelles ?")}
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#686158] md:text-base">
                {tr("Notre équipe reste à votre disposition pour toute demande d’accès, de rectification ou de suppression de vos informations conformément à la Loi organique n° 2004-63.")}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <a
                  href="mailto:t.careers.academy@gmail.com"
                  className="flex items-center gap-3 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4 text-sm font-semibold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
                >
                  <Mail size={18} className="shrink-0 text-[#df171d]" />
                  <span className="truncate">t.careers.academy@gmail.com</span>
                </a>

                <a
                  href="tel:+21621404200"
                  className="flex items-center gap-3 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4 text-sm font-semibold text-[#211f1c] transition hover:border-[#df171d] hover:text-[#df171d]"
                >
                  <Phone size={18} className="shrink-0 text-[#df171d]" />
                  <span>+216 21 404 200</span>
                </a>

                <div className="flex items-center gap-3 rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4 text-sm text-[#686158]">
                  <MapPin size={18} className="shrink-0 text-[#df171d]" />
                  <span>Monplaisir, Tunis</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#df171d] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#bd1117]"
                >
                  {tr("Nous contacter")} <ArrowRight size={16} />
                </Link>
                <Link
                  href="/preparation-dossier"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#df171d] bg-[#fffdf8] px-6 py-3 text-sm font-bold text-[#df171d] transition hover:bg-[#f8e8e5]"
                >
                  {tr("Préparer mon dossier")}
                </Link>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}