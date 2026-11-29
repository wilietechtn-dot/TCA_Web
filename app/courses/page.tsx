import Image from "next/image";
import Link from "next/link";
import type { ElementType } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  FileText,
  Laptop,
  Presentation,
  Rocket,
  Users,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const courses = [
  { level: "A1.1", price: 299, hours: 36, image: "/images/courses/a11-berlin.png" },
  { level: "A1.2", price: 299, hours: 36, image: "/images/courses/a12-munich.png" },
  { level: "A2.1", price: 420, hours: 40, image: "/images/courses/a21-hamburg.png" },
  { level: "A2.2", price: 420, hours: 40, image: "/images/courses/a22-cologne.png" },
  { level: "B1.1", price: 445, hours: 55, image: "/images/courses/b11-frankfurt.png" },
  { level: "B1.2", price: 445, hours: 55, image: "/images/courses/b12-heidelberg.png" },
  { level: "B2.1", price: 490, hours: 60, image: "/images/courses/b21-dresden.png" },
  { level: "B2.2", price: 490, hours: 60, image: "/images/courses/b22-neuschwanstein.png" },
];

const formats = [
  { icon: Presentation, title: "En présentiel", text: "Apprenez dans nos salles modernes à Tunis." },
  { icon: Laptop, title: "En ligne", text: "Suivez vos cours en direct où que vous soyez." },
  { icon: BookOpen, title: "Hybride", text: "Combinez présentiel et en ligne selon vos besoins." },
];

const steps = [
  { icon: Users, title: "Test de niveau", text: "Évaluez gratuitement votre niveau d’allemand." },
  { icon: BookOpen, title: "Choix du programme", text: "Sélectionnez le niveau et le format adaptés." },
  { icon: FileText, title: "Formation", text: "Suivez des cours interactifs avec nos enseignants." },
  { icon: Rocket, title: "Progression", text: "Atteignez vos objectifs et certifiez votre niveau." },
];

const faqs = [
  { question: "Quels sont les niveaux proposés ?", answer: "Nous proposons les sous-niveaux A1.1, A1.2, A2.1, A2.2, B1.1, B1.2, B2.1 et B2.2." },
  { question: "Quels formats de cours sont disponibles ?", answer: "Vous pouvez étudier en présentiel, en ligne ou en mode hybride." },
  { question: "Comment se déroule l’inscription ?", answer: "Choisissez votre niveau, remplissez le formulaire et notre équipe vous contactera pour confirmer votre place." },
  { question: "Puis-je changer de format en cours de formation ?", answer: "Oui, selon les places disponibles et après validation avec l’équipe pédagogique." },
];

export default function CoursesPage() {
  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#f6f1e9] text-[#211f1c]">
        <section className="relative bg-[#fbf7f0]">
          <div className="pointer-events-none absolute -left-64 top-14 h-[410px] w-[920px] rounded-[50%] border border-red-200" />
          <div className="pointer-events-none absolute -left-56 top-24 h-[430px] w-[980px] rounded-[50%] border border-[#e7aa18]/50" />

          <div className="relative mx-auto grid min-h-[570px] max-w-7xl items-center gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div className="relative z-10">
              <h1 className="max-w-xl font-serif text-5xl font-bold leading-[1.08] md:text-6xl">
                Apprenez l’allemand, construisez <span className="text-[#df171d]">votre avenir</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-8 text-[#686158]">
                Progressez à votre rythme avec des cours d’allemand en présentiel, en ligne et en mode hybride, adaptés à tous les niveaux.
              </p>
              <Link href="#niveaux" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#df171d] px-6 py-4 font-semibold text-white transition hover:bg-[#bd1117]">
                Choisir mon niveau <ArrowRight size={18} />
              </Link>
            </div>

            <div className="relative min-h-[390px] md:min-h-[470px]">
              <div className="absolute inset-0 overflow-hidden rounded-[105px_18px_105px_18px]">
                <Image src="/images/courses/hero-berlin.png" alt="Vue de Berlin" fill priority sizes="(max-width: 1024px) 100vw, 56vw" className="object-cover" />
              </div>
              <FloatingCard className="top-20" icon={BookOpen} title="De A1 à B2" text="Cours alignés sur le CECR et vos objectifs." />
              <FloatingCard className="bottom-20" icon={Check} title="Formats flexibles" text="Présentiel, en ligne et hybride." />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16 text-center">
          <h2 className="font-serif text-4xl font-bold">Bienvenue chez TCA !</h2>
          <p className="mt-5 text-base leading-8 text-[#686158]">
            Votre centre spécialisé en langue allemande. Nos deux enseignants certifiés niveau C1 vous accompagnent avec plus de 20 ans d’expérience académique et une solide connaissance du marché allemand.
          </p>
          <TitleLine centered />
        </section>

        <section id="niveaux" className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-4xl font-bold">Choisissez votre niveau</h2>
            <TitleLine centered />
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course, index) => (
              <article key={course.level} className="group overflow-hidden rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(71,53,35,0.14)]">
                <div className="relative h-52 overflow-hidden">
                  <Image src={course.image} alt={`Ville allemande pour le niveau ${course.level}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  <span className={`absolute bottom-0 left-0 px-4 py-2 text-lg font-bold text-white ${index < 4 ? "bg-[#e7aa18]" : index < 6 ? "bg-[#df171d]" : "bg-[#171717]"}`}>
                    {course.level}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-2xl font-bold">{course.price} TND</p>
                  <p className="mt-1 text-xs text-[#746c63]">TTC / sous-niveau</p>
                  <p className="mt-4 flex items-center gap-2 font-medium"><Clock3 size={17} /> {course.hours} h</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["Présentiel", "En ligne", "Hybride"].map((format) => <span key={format} className="rounded-md border border-[#e6d8c7] bg-[#fbf7f0] px-2.5 py-1 text-[11px] text-[#686158]">{format}</span>)}
                  </div>
                  <div className="mt-5 flex justify-end">
                    <Link href={`/registration?level=${course.level}`} aria-label={`S’inscrire au niveau ${course.level}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#df171d] text-[#df171d] transition group-hover:bg-[#df171d] group-hover:text-white">
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-10 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-[#e6d8c7] bg-[#fffdf8] shadow-[0_18px_45px_rgba(71,53,35,0.1)] lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col justify-center p-8 md:p-12">
              <h2 className="font-serif text-4xl font-bold">Cours individuels & préparation aux examens</h2>
              <p className="mt-4 leading-7 text-[#686158]">Progressez plus vite avec un accompagnement personnalisé et ciblé.</p>
              <p className="mt-6 text-2xl font-bold">50 DT <span className="text-base font-normal">/ heure</span></p>
              <p className="mt-2">Pack 5 heures — <span className="font-bold text-[#df171d]">200 DT</span></p>
              <Link href="/registration" className="mt-7 inline-flex w-fit items-center gap-2 rounded-lg bg-[#df171d] px-6 py-3.5 font-semibold text-white">
                Réserver un cours <ArrowRight size={18} />
              </Link>
            </div>
            <div className="relative min-h-[360px]">
              <Image src="/images/courses/individual-frankfurt.png" alt="Vue de Francfort" fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" />
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-5 px-5 py-10 md:grid-cols-3 lg:px-8">
          {formats.map(({ icon: Icon, title, text }) => (
            <article key={title} className="flex items-start gap-5 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-7 shadow-sm">
              <Icon className="shrink-0 text-[#df171d]" size={38} strokeWidth={1.7} />
              <div><h3 className="font-serif text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#746c63]">{text}</p><TitleLine /></div>
            </article>
          ))}
        </section>

        <section className="border-y border-[#e6d8c7] bg-[#efe4d5]">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="text-center"><h2 className="font-serif text-4xl font-bold">Comment ça marche ?</h2><TitleLine centered /></div>
            <div className="relative mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
              <div className="pointer-events-none absolute left-[12%] right-[12%] top-8 hidden border-t border-dashed border-[#d8c3ab] lg:block" />
              {steps.map(({ icon: Icon, title, text }, index) => (
                <article key={title} className="relative text-center">
                  <div className={`relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full ${index === 1 ? "bg-[#e7aa18]" : index === 2 ? "bg-[#df171d] text-white" : index === 3 ? "bg-[#171717] text-white" : "bg-[#f7e9cc]"}`}><Icon size={27} /></div>
                  <h3 className="mt-5 font-serif text-lg font-bold">{index + 1}. {title}</h3>
                  <p className="mx-auto mt-3 max-w-[230px] text-sm leading-6 text-[#686158]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-20">
          <div className="text-center"><h2 className="font-serif text-4xl font-bold">Questions fréquentes</h2><TitleLine centered /></div>
          <div className="mt-9 space-y-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-xl border border-[#e6d8c7] bg-[#fffdf8] px-6 py-4 shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{faq.question}<span className="text-2xl text-[#df171d] transition group-open:rotate-45">+</span></summary>
                <p className="mt-4 border-t border-[#e6d8c7] pt-4 text-sm leading-7 text-[#686158]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-[#df171d] px-5 py-7 text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 md:flex-row">
            <h2 className="font-serif text-2xl font-bold">Votre parcours en allemand commence ici.</h2>
            <Link href="/registration" className="flex items-center gap-2 rounded-lg border border-white px-6 py-3 font-semibold">S’inscrire maintenant <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

function TitleLine({ centered = false }: { centered?: boolean }) {
  return <div className={`mt-4 flex h-0.5 w-20 ${centered ? "mx-auto" : ""}`}><span className="w-1/3 bg-[#171717]" /><span className="w-1/3 bg-[#df171d]" /><span className="w-1/3 bg-[#e7aa18]" /></div>;
}

function FloatingCard({ icon: Icon, title, text, className }: { icon: ElementType; title: string; text: string; className: string }) {
  return (
    <div className={`absolute left-4 z-10 w-52 rounded-2xl border border-[#e6d8c7] bg-[#fffdf8] p-5 shadow-xl md:-left-14 ${className}`}>
      <div className="flex gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#df171d] text-white"><Icon size={20} /></div><div><p className="font-serif font-bold">{title}</p><p className="mt-1 text-xs leading-5 text-[#746c63]">{text}</p></div></div>
      <TitleLine />
    </div>
  );
}
