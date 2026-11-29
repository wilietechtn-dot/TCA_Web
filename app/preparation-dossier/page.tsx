"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
  GraduationCap,
  LockKeyhole,
  MessageCircle,
  MoreHorizontal,
  Search,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const steps = ["Coordonnées", "Votre projet", "Documents", "Vérification"];

const projects = [
  { label: "Ausbildung", icon: GraduationCap },
  { label: "Études universitaires", icon: Building2 },
  { label: "Recherche d’emploi", icon: BriefcaseBusiness },
  { label: "Autre projet", icon: MoreHorizontal },
];

const faqs = [
  ["Quels formats de fichiers sont acceptés ?", "Les documents PDF, JPG et PNG sont acceptés, avec une taille maximale de 10 Mo par fichier."],
  ["Puis-je compléter mon dossier plus tard ?", "Oui. Votre demande peut être enregistrée et complétée après le premier échange avec notre équipe."],
  ["Comment mes documents seront-ils utilisés ?", "Ils sont uniquement utilisés pour analyser et préparer votre projet. Ils restent confidentiels."],
  ["Quand serai-je contacté après l’envoi ?", "Un conseiller TCA vous contactera généralement dans un délai de 24 à 48 heures ouvrables."],
];

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="space-y-2 text-sm font-semibold text-[#211f1c]">
      <span>{label}</span>
      <input {...props} className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none transition placeholder:text-[#9b9186] hover:border-[#d6c4b0] focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10" />
    </label>
  );
}

function SelectField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2 text-sm font-semibold text-[#211f1c]">
      <span>{label}</span>
      <select className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none transition focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10">
        {children}
      </select>
    </label>
  );
}

function UploadBox({ title, hint, multiple = false }: { title: string; hint: string; multiple?: boolean }) {
  return (
    <label className="group flex min-h-44 cursor-pointer flex-col justify-between rounded-2xl border border-dashed border-[#d9cbbb] bg-[#fffdf8] p-5 transition hover:border-[#df171d] hover:bg-[#fff9f3]">
      <input type="file" multiple={multiple} className="hidden" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
      <div>
        <FileText className="mb-4 text-[#df171d]" size={30} />
        <h4 className="font-serif text-lg font-bold">{title}</h4>
        <p className="mt-2 text-sm text-[#686158]">{hint}</p>
        <p className="mt-1 text-xs text-[#8f867d]">PDF, JPG ou PNG • 10 Mo maximum</p>
      </div>
      <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-[#df171d] px-4 py-2 text-sm font-semibold text-[#df171d] group-hover:bg-[#df171d] group-hover:text-white">
        <Upload size={16} /> Choisir {multiple ? "des fichiers" : "un fichier"}
      </span>
    </label>
  );
}

export default function PreparationDossierPage() {
  const [step, setStep] = useState(1);
  const [project, setProject] = useState("Ausbildung");

  const nextStep = () => setStep((value) => Math.min(4, value + 1));
  const previousStep = () => setStep((value) => Math.max(1, value - 1));

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
      <Header />

      <section className="relative border-b border-[#e6d8c7] bg-[#fbf7f0]">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="relative flex min-h-[520px] flex-col justify-center px-6 py-20 lg:px-10">
            <div className="absolute -left-36 top-12 h-72 w-72 rounded-full border border-[#df171d]/15" />
            <div className="absolute left-20 top-24 h-80 w-80 rounded-full border border-[#e7aa18]/20" />
            <div className="relative max-w-xl">
              <h1 className="font-serif text-5xl font-bold leading-[1.08] md:text-6xl">
                Préparez <span className="text-[#df171d]">votre dossier</span><br />pour l’Allemagne
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-[#686158]">
                Déposez vos informations et vos documents. Notre équipe vous accompagne dans la préparation et la vérification de votre dossier.
              </p>
              <div className="mt-7 flex flex-wrap gap-6 text-sm font-semibold">
                <span className="flex items-center gap-2"><LockKeyhole className="text-[#df171d]" size={20} /> Données confidentielles</span>
                <span className="flex items-center gap-2"><UserRound className="text-[#e7aa18]" size={20} /> Suivi personnalisé</span>
              </div>
              <Link href="#formulaire" className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#df171d] px-6 py-3.5 font-bold text-white shadow-lg shadow-[#df171d]/15 transition hover:bg-[#bd1117]">
                Commencer ma demande <ArrowRight size={19} />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[460px] overflow-hidden rounded-bl-[90px] lg:min-h-[520px]">
            <Image src="/images/preparation-dossier-hero.png" alt="Conseillère TCA préparant un dossier avec un étudiant" fill priority className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#fbf7f0]/15 to-transparent" />
            <div className="absolute left-6 top-24 space-y-4 md:left-8">
              {[
                { icon: FileCheck2, title: "Dossier structuré", text: "Nous organisons votre dossier étape par étape." },
                { icon: ShieldCheck, title: "Documents sécurisés", text: "Vos fichiers sont traités en toute confidentialité." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="w-64 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8]/95 p-5 shadow-xl backdrop-blur">
                  <div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#df171d] text-white"><Icon size={19} /></span><div><h3 className="font-serif text-lg font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-[#686158]">{text}</p></div></div>
                  <div className="mt-4 flex h-1 overflow-hidden rounded-full"><span className="w-1/3 bg-[#211f1c]" /><span className="w-1/3 bg-[#df171d]" /><span className="w-1/3 bg-[#e7aa18]" /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="formulaire" className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 pb-20">
        <div className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-xl md:p-8">
          <div className="grid grid-cols-4 gap-2">
            {steps.map((label, index) => {
              const number = index + 1;
              return (
                <button key={label} type="button" onClick={() => setStep(number)} className="relative flex flex-col items-center gap-3 text-center">
                  {index < 3 && <span className="absolute left-[56%] top-5 hidden h-px w-[88%] border-t border-dashed border-[#cdbdaa] sm:block" />}
                  <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border text-sm font-bold ${step >= number ? "border-[#df171d] bg-[#df171d] text-white" : "border-[#d9cbbb] bg-[#fbf7f0]"}`}>
                    {step > number ? <Check size={18} /> : number}
                  </span>
                  <span className={`text-xs font-semibold sm:text-sm ${step === number ? "text-[#df171d]" : "text-[#686158]"}`}>{number}. {label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
          <form onSubmit={(event) => event.preventDefault()} className="rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm md:p-8">
            <div className="mb-7 flex items-center justify-between border-b border-[#e6d8c7] pb-5">
              <h2 className="font-serif text-2xl font-bold">{steps[step - 1]}</h2>
              <span className="text-sm font-semibold text-[#686158]">Étape {step} sur 4</span>
            </div>

            {step === 1 && (
              <div className="space-y-8">
                <section>
                  <h3 className="mb-5 font-serif text-xl font-bold">Informations du candidat</h3>
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Nom et prénom" placeholder="Entrez votre nom et prénom" />
                    <Field label="Date de naissance" type="date" />
                    <Field label="Adresse e-mail" type="email" placeholder="exemple@email.com" />
                    <Field label="Téléphone" type="tel" placeholder="+216 XX XXX XXX" />
                    <Field label="Adresse" placeholder="Entrez votre adresse complète" />
                    <Field label="Ville" placeholder="Entrez votre ville" />
                    <SelectField label="Nationalité"><option>Sélectionnez votre nationalité</option><option>Tunisienne</option><option>Autre</option></SelectField>
                  </div>
                </section>

                <section className="border-t border-[#e6d8c7] pt-7">
                  <h3 className="mb-5 font-serif text-xl font-bold">Votre projet en Allemagne</h3>
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {projects.map(({ label, icon: Icon }) => (
                      <button key={label} type="button" onClick={() => setProject(label)} className={`relative flex min-h-24 items-center gap-3 rounded-xl border p-4 text-left font-semibold transition ${project === label ? "border-[#df171d] bg-[#df171d]/5 text-[#df171d]" : "border-[#e6d8c7] bg-[#fffdf8] hover:border-[#d6c4b0]"}`}>
                        <Icon size={26} /> {label}
                        {project === label && <CheckCircle2 className="absolute right-2 top-2 fill-[#df171d] text-white" size={19} />}
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 grid gap-5 md:grid-cols-3">
                    <SelectField label="Domaine souhaité"><option>Sélectionnez un domaine</option><option>Informatique</option><option>Santé</option><option>Hôtellerie</option><option>Industrie</option></SelectField>
                    <SelectField label="Niveau d’allemand actuel"><option>Sélectionnez votre niveau</option><option>Débutant</option><option>A1</option><option>A2</option><option>B1</option><option>B2+</option></SelectField>
                    <Field label="Date de départ souhaitée" type="month" />
                  </div>
                  <label className="mt-5 block space-y-2 text-sm font-semibold"><span>Parlez-nous brièvement de votre projet</span><textarea rows={4} placeholder="Décrivez vos objectifs et votre motivation..." className="w-full resize-none rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-4 py-3 font-normal outline-none focus:border-[#df171d] focus:ring-4 focus:ring-[#df171d]/10" /></label>
                </section>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <SelectField label="Type de projet"><option>{project}</option>{projects.filter((item) => item.label !== project).map((item) => <option key={item.label}>{item.label}</option>)}</SelectField>
                <div className="grid gap-5 md:grid-cols-2"><Field label="Établissement ou entreprise visée" placeholder="Nom (facultatif)" /><Field label="Ville souhaitée en Allemagne" placeholder="Berlin, Munich..." /></div>
                <label className="block space-y-2 text-sm font-semibold"><span>Objectifs et besoins</span><textarea rows={7} className="w-full rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4 outline-none focus:border-[#df171d]" placeholder="Expliquez-nous votre projet..." /></label>
              </div>
            )}

            {step === 3 && (
              <div>
                <h3 className="mb-5 font-serif text-xl font-bold">Ajoutez vos documents</h3>
                <div className="grid gap-4 md:grid-cols-3"><UploadBox title="CV" hint="Déposez votre CV ici" /><UploadBox title="Diplômes" hint="Ajoutez un ou plusieurs diplômes" multiple /><UploadBox title="Relevés de notes" hint="Facultatif" multiple /></div>
              </div>
            )}

            {step === 4 && (
              <div className="rounded-2xl border border-[#e6d8c7] bg-[#fbf7f0] p-6">
                <CheckCircle2 className="text-[#df171d]" size={42} />
                <h3 className="mt-4 font-serif text-2xl font-bold">Vérifiez votre demande</h3>
                <p className="mt-2 text-[#686158]">Relisez vos coordonnées, votre projet et la liste des documents avant l’envoi à l’équipe TCA.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">{["Coordonnées complètes", `Projet : ${project}`, "Documents ajoutés"].map((item) => <div key={item} className="rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-4 text-sm font-semibold"><Check className="mb-2 text-[#df171d]" size={18} />{item}</div>)}</div>
              </div>
            )}

            <label className="mt-7 flex items-start gap-3 text-sm text-[#686158]"><input required type="checkbox" className="mt-1 accent-[#df171d]" /><span>Je confirme que les informations fournies sont exactes et j’accepte la <Link href="/politique-de-confidentialite" className="font-semibold text-[#df171d] underline">politique de confidentialité</Link>.</span></label>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {step > 1 ? <button type="button" onClick={previousStep} className="rounded-xl border border-[#d6c4b0] px-6 py-3 font-bold">Retour</button> : <span />}
              {step < 4 ? <button type="button" onClick={nextStep} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-7 py-3 font-bold text-white hover:bg-[#bd1117]">Continuer <ArrowRight size={18} /></button> : <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#df171d] px-7 py-3 font-bold text-white hover:bg-[#bd1117]">Envoyer mon dossier <ArrowRight size={18} /></button>}
            </div>
          </form>

          <aside className="h-fit rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-sm lg:sticky lg:top-24">
            <h3 className="border-b border-[#e6d8c7] pb-4 font-serif text-xl font-bold">Votre dossier</h3>
            <div className="mt-5 space-y-5">
              {[
                ["Coordonnées", step > 1 ? "Complétées" : "À compléter"],
                ["Projet", project || "À sélectionner"],
                ["CV", step > 3 ? "Ajouté" : "Non ajouté"],
                ["Diplômes", step > 3 ? "Ajoutés" : "Non ajoutés"],
              ].map(([label, status], index) => (
                <div key={label} className="flex gap-3"><span className={`mt-1 h-4 w-4 rounded-full border ${step > index + 1 ? "border-[#df171d] bg-[#df171d]" : index === step - 1 ? "border-[#e7aa18]" : "border-[#cfc7bc]"}`} /><div><p className="font-semibold">{label}</p><p className="text-sm text-[#686158]">{status}</p></div></div>
              ))}
            </div>
            <div className="mt-8 rounded-xl border border-[#ead9c4] bg-[#fbf2e5] p-4 text-sm text-[#686158]"><LockKeyhole className="mb-2 text-[#df171d]" size={20} />Vos documents sont utilisés uniquement pour l’étude de votre demande.</div>
          </aside>
        </div>
      </section>

      <section className="bg-[#fbf7f0] py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="text-center"><p className="font-semibold text-[#df171d]">Un parcours clair</p><h2 className="mt-2 font-serif text-4xl font-bold">Comment ça fonctionne ?</h2></div>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              [Upload, "1. Envoyez votre demande", "Remplissez le formulaire et déposez vos documents."],
              [Search, "2. Analyse du dossier", "Notre équipe examine votre dossier avec attention."],
              [MessageCircle, "3. Échange avec un conseiller", "Nous vous contactons pour compléter si nécessaire."],
              [CheckCircle2, "4. Préparation et suivi", "Nous vous accompagnons jusqu’à votre départ."],
            ].map(([Icon, title, text], index) => {
              const StepIcon = Icon as React.ElementType;
              return <div key={title as string} className="text-center"><span className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-white ${index === 1 ? "bg-[#e7aa18]" : index === 3 ? "bg-[#251f1b]" : "bg-[#df171d]"}`}><StepIcon size={27} /></span><h3 className="mt-5 font-serif text-lg font-bold">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#686158]">{text as string}</p></div>;
            })}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-serif text-4xl font-bold">Questions fréquentes</h2>
          <div className="mt-8 space-y-3">{faqs.map(([question, answer]) => <details key={question} className="group rounded-xl border border-[#e6d8c7] bg-[#fffdf8] p-5"><summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{question}<ChevronDown className="transition group-open:rotate-180" size={20} /></summary><p className="mt-4 max-w-3xl leading-7 text-[#686158]">{answer}</p></details>)}</div>
        </div>
      </section>

      <section className="bg-[#df171d] py-7 text-white"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center md:flex-row md:text-left"><h2 className="font-serif text-2xl font-bold">Prêt à préparer votre projet en Allemagne ?</h2><Link href="#formulaire" className="inline-flex items-center gap-2 rounded-xl border border-white px-5 py-3 font-bold">Déposer mon dossier <ArrowRight size={18} /></Link></div></section>
      <Footer />
    </main>
  );
}
