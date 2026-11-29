"use client";

import React, { useState, type FormEvent, type ChangeEvent } from "react";
import Image from "next/image";
// Import correct du layout global depuis ton arborescence
import SiteLayout from "@/components/layout/(site)/layout";
import {
  Headset,
  UserCheck,
  Heart,
  Send,
  Users,
  Mail,
  Phone,
  GraduationCap,
  MessageSquare,
  ArrowRight,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

interface ConsultationFormData {
  fullName: string;
  email: string;
  phone: string;
  germanLevel: string;
  message: string;
}

export default function ConsultationPage() {
  const [formData, setFormData] = useState<ConsultationFormData>({
    fullName: "",
    email: "",
    phone: "",
    germanLevel: "",
    message: "",
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Données envoyées :", formData);
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 5000);
  };

  return (
    // On englobe toute la page avec le layout pour afficher Header, Footer et WhatsApp
    <SiteLayout>
      <section className="relative overflow-hidden bg-[#FCF6F2] text-[#211f1c] selection:bg-[#df171d] selection:text-white">
        {/* Formes décoratives abstraites en arrière-plan (SVG) */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 800"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-50 680 C 120 710, 220 780, 260 850 L -50 850 Z"
            fill="#df171d"
          />
          <path
            d="M0 150 Q 400 50, 750 380 T 1440 500 L 1440 800 L 0 800 Z"
            fill="#F8EAE2"
            opacity="0.55"
          />
          <path
            d="M1150 800 Q 1300 760, 1460 720 L 1460 820 Z"
            fill="#bd1117"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* COLONNE GAUCHE : Titre, Sous-titre & Avantages */}
            <div className="lg:col-span-5 lg:pt-4">
              {/* Badge pilule */}
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full bg-[#f8e8e5] px-4 py-2 text-xs font-bold tracking-wider text-[#df171d] uppercase">
                <Headset className="h-4 w-4 stroke-[2.2]" />
                <span>CONSULTATION PERSONNALISÉE</span>
              </div>

              {/* Titre principal Serif */}
              <h1 className="font-serif text-5xl leading-[1.08] font-bold tracking-tight text-[#1E2235] sm:text-6xl">
                Prenez votre
                <span className="mt-1 block text-[#df171d]">consultation</span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-md text-base leading-relaxed text-[#463b33]">
                Bénéficiez d&apos;un accompagnement personnalisé avec nos
                experts pour choisir le meilleur parcours d&apos;apprentissage.
              </p>

              {/* Trait rouge décoratif */}
              <div className="mt-4 h-1 w-20 rounded-full bg-[#df171d]" />

              {/* Liste des 3 avantages */}
              <div className="mt-10 space-y-6">
                {/* Item 1 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <UserCheck className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Conseils personnalisés
                    </h3>
                    <p className="text-sm text-[#5a4d43]">par nos experts</p>
                  </div>
                </div>

                {/* Item 2 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Heart className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Orientation adaptée
                    </h3>
                    <p className="text-sm text-[#5a4d43]">
                      à votre niveau et vos objectifs
                    </p>
                  </div>
                </div>

                {/* Item 3 */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Send className="h-6 w-6 stroke-[2]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E2235]">
                      Un accompagnement
                    </h3>
                    <p className="text-sm text-[#5a4d43]">à chaque étape</p>
                  </div>
                </div>
              </div>
            </div>

            {/* COLONNE DROITE : Image en arc + Formulaire superposé */}
            <div className="relative lg:col-span-7">
              {/* Visuel photo encadré par un arc rouge */}
              <div className="relative mx-auto ml-auto w-full max-w-2xl">
                <div className="relative h-[300px] overflow-hidden rounded-bl-[140px] border-b-[10px] border-l-[10px] border-[#df171d] bg-[#fffdf8] shadow-xl sm:h-[360px] sm:rounded-bl-[180px]">
                  {/* 
                    UTILISATION DE TON IMAGE LOCALE
                    Assure-toi que l'image est bien à : /public/images/logo-tca.png
                  */}
                  <Image
                    src="/images/image.png" // Chemin de ton image locale
                    alt="Conseillère Tunisian Careers Academy en entretien"
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 70vw, 60vw"
                    className="h-full w-full object-cover object-center"
                    priority={true} // Charge l'image en priorité
                  />

                  {/* Badge mural TCA superposé */}
                  <div className="pointer-events-none absolute top-6 right-8 hidden items-center gap-2 rounded-xl border border-[#e6d8c7] bg-[#fffdf8]/90 px-3.5 py-2 shadow-sm backdrop-blur-xs sm:flex">
                    <div className="relative h-8 w-8">
                      <Image
                        src="/images/logo-tca.png" // Réutilise le même logo pour le badge
                        alt="Logo TCA"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <div className="text-[10px] leading-tight font-bold tracking-wider text-[#251f1b]">
                      TUNISIAN CAREERS
                      <br />
                      <span className="text-[#df171d]">ACADEMY</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARTE DU FORMULAIRE (Superposée sur le bas de l'image) */}
              <div
                id="formulaire"
                className="relative z-10 mx-auto -mt-16 max-w-xl rounded-3xl border border-[#e6d8c7]/60 bg-[#fffdf8] p-6 shadow-[0_20px_50px_rgba(37,31,27,0.1)] sm:-mt-20 sm:p-9 lg:mr-6"
              >
                {/* En-tête de la carte formulaire */}
                <div className="mb-7 flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f8e8e5] text-[#df171d]">
                    <Headset className="h-7 w-7 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#1E2235] sm:text-2xl">
                      Réservez votre consultation
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5a4d43] sm:text-sm">
                      Remplissez le formulaire, nous vous contacterons rapidement
                    </p>
                  </div>
                </div>

                {/* Message de confirmation après soumission */}
                {isSubmitted && (
                  <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                    <span>
                      Votre demande de consultation a bien été envoyée ! Un
                      conseiller TCA vous contactera rapidement.
                    </span>
                  </div>
                )}

                {/* Formulaire */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Ligne 1 : Nom complet & Email */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Nom complet */}
                    <div className="relative">
                      <Users className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Nom complet *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>

                    {/* Adresse e-mail */}
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Adresse e-mail *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>
                  </div>

                  {/* Ligne 2 : Téléphone & Niveau d'allemand */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Numéro de téléphone */}
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Numéro de téléphone *"
                        className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      />
                    </div>

                    {/* Niveau d'allemand */}
                    <div className="relative">
                      <GraduationCap className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#251f1b]" />
                      <select
                        name="germanLevel"
                        value={formData.germanLevel}
                        onChange={handleChange}
                        className="w-full appearance-none rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-9 pl-10 text-sm text-[#211f1c] transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                      >
                        <option value="" disabled>
                          Votre niveau d&apos;allemand
                        </option>
                        <option value="debutant">Débutant (A0)</option>
                        <option value="A1">A1 - Élémentaire</option>
                        <option value="A2">A2 - Pré-intermédiaire</option>
                        <option value="B1">B1 - Intermédiaire</option>
                        <option value="B2">B2 - Avancé</option>
                        <option value="C1">C1 - Autonome</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    </div>
                  </div>

                  {/* Ligne 3 : Message facultatif */}
                  <div className="relative">
                    <MessageSquare className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#251f1b]" />
                    <textarea
                      name="message"
                      rows={3}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Votre message (facultatif)"
                      className="w-full rounded-xl border border-[#e6d8c7] bg-[#FAF7F5] py-3 pr-4 pl-10 text-sm text-[#211f1c] placeholder-gray-500 transition outline-none focus:border-[#df171d] focus:bg-white focus:ring-2 focus:ring-[#df171d]/15"
                    />
                  </div>

                  {/* Bouton de soumission */}
                  <div className="pt-2 text-center">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#df171d] px-8 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_rgba(223,23,29,0.24)] transition hover:-translate-y-0.5 hover:bg-[#bd1117] active:translate-y-0"
                    >
                      <Send className="h-4 w-4" />
                      <span>Envoyer ma demande</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}