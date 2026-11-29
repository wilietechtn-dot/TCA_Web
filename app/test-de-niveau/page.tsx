"use client";

import React, { useState } from "react";
import Link from "next/link";
import SiteLayout from "@/components/layout/(site)/layout";
import {
  BarChart2,
  ClipboardCheck,
  Check,
  Play,
  ArrowRight,
  GraduationCap,
  Zap,
  Trophy,
  RotateCcw,
  Sparkles,
} from "lucide-react";

type LevelCode = "A1" | "A2" | "B1" | "B2";

interface QuizQuestion {
  id: number;
  level: LevelCode;
  prompt: string;
  options: string[];
  correctIndex: number;
}

const LEVELS_INFO: {
  code: LevelCode;
  label: string;
  badgeColor: string;
  description: string;
}[] = [
  {
    code: "A1",
    label: "Débutant",
    badgeColor: "bg-[#15803D] text-white",
    description: "Phrases simples du quotidien, présentation et besoins de base.",
  },
  {
    code: "A2",
    label: "Élémentaire",
    badgeColor: "bg-[#65A30D] text-white",
    description: "Échanges courants, travail, famille, achats et environnement proche.",
  },
  {
    code: "B1",
    label: "Intermédiaire",
    badgeColor: "bg-[#EA580C] text-white",
    description: "Sujets familiers, expériences, projets et explication d'opinions.",
  },
  {
    code: "B2",
    label: "Avancé",
    badgeColor: "bg-[#DC2626] text-white",
    description: "Sujets complexes, échanges professionnels fluides et argumentation.",
  },
];

// Questions d'exemple (tu peux étendre ce tableau jusqu'à 20 questions)
const SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    level: "A1",
    prompt: "Comment dit-on « Bonjour, je m'appelle Sarah » en allemand ?",
    options: [
      "Hallo, ich heiße Sarah.",
      "Tschüss, ich bin Sarah.",
      "Danke, du heißt Sarah.",
      "Wie geht es dir, Sarah?",
    ],
    correctIndex: 0,
  },
  {
    id: 2,
    level: "A1",
    prompt: "Complétez : « Ich ___ aus Tunesien. »",
    options: ["bin", "habe", "komme", "ist"],
    correctIndex: 2,
  },
  {
    id: 3,
    level: "A2",
    prompt: "Quelle phrase est grammaticalement correcte ?",
    options: [
      "Ich habe gestern ein Buch gekauft.",
      "Ich bin gestern ein Buch gekauft.",
      "Ich habe gestern ein Buch kaufen.",
      "Gestern ich habe gekauft ein Buch.",
    ],
    correctIndex: 0,
  },
  {
    id: 4,
    level: "B1",
    prompt: "Choisissez la conjonction adaptée : « Ich lerne Deutsch, ___ in Deutschland zu arbeiten. »",
    options: ["weil", "um", "obwohl", "dass"],
    correctIndex: 1,
  },
  {
    id: 5,
    level: "B2",
    prompt: "Complétez au subjonctif II : « Wenn ich mehr Zeit ___, würde ich öfter reisen. »",
    options: ["habe", "hatte", "hätte", "haben"],
    correctIndex: 2,
  },
];

export default function LevelTestPage() {
  const [step, setStep] = useState<"intro" | "quiz" | "result">("intro");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const currentQuestion = SAMPLE_QUESTIONS[currentIndex];
  const totalQuestions = SAMPLE_QUESTIONS.length;

  const handleStartTest = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setStep("quiz");
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setStep("result");
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const computeScore = () => {
    let score = 0;
    for (const q of SAMPLE_QUESTIONS) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    }
    return score;
  };

  const getEstimatedLevel = (score: number): (typeof LEVELS_INFO)[number] => {
    const ratio = totalQuestions > 0 ? score / totalQuestions : 0;
    if (ratio < 0.3) return LEVELS_INFO[0];
    if (ratio < 0.55) return LEVELS_INFO[1];
    if (ratio < 0.8) return LEVELS_INFO[2];
    return LEVELS_INFO[3];
  };

  const activeStepperIndex = step === "intro" ? 1 : step === "quiz" ? 2 : 3;
  const finalScore = computeScore();
  const estimatedLevel = getEstimatedLevel(finalScore);

  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-[#FCF7F4] text-[#1E2235] selection:bg-[#D50A17] selection:text-white">
        {/* Décorations d'arrière-plan (vagues rouges/jaunes en bas à gauche et skyline à droite) */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 960"
          fill="none"
          preserveAspectRatio="none"
        >
          {/* Voile crème / beige */}
          <path
            d="M0 160 C 420 90, 820 320, 1440 420 L 1440 960 L 0 960 Z"
            fill="#F6ECE4"
            opacity="0.7"
          />
          {/* Vague jaune/or en bas à gauche */}
          <path
            d="M-40 830 C 120 820, 250 885, 360 965 L -40 965 Z"
            fill="#FACC15"
            opacity="0.75"
          />
          {/* Vague rouge principale en bas à gauche */}
          <path
            d="M-40 770 C 90 795, 185 870, 250 965 L -40 965 Z"
            fill="#D50A17"
          />
          {/* Silhouette architecturale subtile en bas à droite */}
          <path
            d="M1115 960 V850 H1145 V815 H1175 V865 H1225 V790 H1245 V745 H1255 V790 H1275 V880 H1330 V835 H1375 V875 H1450 V960 Z"
            fill="#E8D8CC"
            opacity="0.55"
          />
        </svg>

        <div className="relative mx-auto max-w-[1380px] px-5 pt-8 pb-10 sm:px-8 lg:px-12 lg:pt-10">
          {/* ================= HERO SUPÉRIEUR ================= */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Colonne gauche */}
            <div className="lg:col-span-6 lg:pb-6">
              {/* Badge rouge */}
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#D50A17] px-4 py-1.5 text-xs font-bold text-white shadow-sm">
                <BarChart2 className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Test de niveau</span>
              </div>

              {/* Titre principal */}
              <h1 className="font-serif text-5xl leading-[1.06] font-bold tracking-tight text-[#161B33] sm:text-[62px]">
                Découvrez votre
                <span className="mt-1 block text-[#161B33]">
                  niveau d&apos;<span className="text-[#D50A17]">allemand</span>
                </span>
              </h1>

              {/* Sous-titre */}
              <p className="mt-5 max-w-[430px] text-[15px] leading-[1.55] text-[#2B3044]">
                Passez notre test de niveau en ligne et obtenez une évaluation
                précise de votre niveau en allemand (A1 à B2).
              </p>

              {/* Trait rouge */}
              <div className="mt-3.5 h-[3px] w-16 bg-[#D50A17]" />
            </div>

            {/* Colonne droite : Visuel photo + bulles + ruban drapeau allemand */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-[660px]">
                {/* Bulle Hallo! */}
                <div className="absolute top-6 right-4 z-20 -rotate-3 rounded-2xl border border-[#EAE2DA] bg-white px-4 py-2 text-sm font-bold text-[#161B33] shadow-md sm:top-10 sm:right-10 sm:text-base">
                  Hallo!
                </div>

                {/* Bulle Viel Erfolg! */}
                <div className="absolute top-28 right-0 z-20 rotate-2 rounded-2xl border border-[#EAE2DA] bg-white px-3.5 py-1.5 text-xs font-bold text-[#161B33] shadow-md sm:top-32 sm:right-2 sm:text-sm">
                  Viel Erfolg!
                </div>

                {/* Cadre photo */}
                <div className="relative h-[260px] overflow-hidden rounded-bl-[120px] bg-[#E8DDD3] shadow-md sm:h-[315px] sm:rounded-bl-[160px]">
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85"
                    alt="Étudiante souriante préparant son test d'allemand sur ordinateur"
                    className="h-full w-full object-cover object-[50%_25%]"
                  />
                  {/* Dégradé doux vers le fond */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FCF7F4]/45 via-transparent to-transparent" />
                </div>

                {/* Ruban noir / rouge / or en diagonale sous la photo */}
                <div className="pointer-events-none relative -mt-8 z-10 ml-auto w-[85%] overflow-hidden rounded-bl-3xl shadow-sm">
                  <div className="h-2.5 w-full -rotate-3 bg-[#1A1616]" />
                  <div className="h-2.5 w-full -rotate-3 bg-[#D50A17]" />
                  <div className="h-2.5 w-full -rotate-3 bg-[#FACC15]" />
                </div>
              </div>
            </div>
          </div>

          {/* ================= ZONE PRINCIPALE : CARTE TEST + NIVEAUX PROPOSÉS ================= */}
          <div className="relative z-20 -mt-4 grid grid-cols-1 items-stretch gap-6 lg:-mt-8 lg:grid-cols-12">
            {/* Carte centrale (8 colonnes) */}
            <div className="rounded-[26px] border border-[#EFE6DE] bg-[#FFFDFB]/95 p-6 shadow-[0_18px_45px_rgba(22,27,51,0.08)] backdrop-blur-xs sm:p-8 lg:col-span-8">
              {/* Stepper 1 - 2 - 3 */}
              <div className="mx-auto mb-7 max-w-md">
                <div className="relative flex items-center justify-between">
                  <div className="absolute top-3.5 right-8 left-8 h-[2px] bg-[#E5DDD5]" />

                  {[
                    { num: 1, label: "Test" },
                    { num: 2, label: "Résultat" },
                    { num: 3, label: "Conseils" },
                  ].map((item) => {
                    const isCurrent = activeStepperIndex === item.num;
                    return (
                      <div
                        key={item.num}
                        className="relative z-10 flex flex-col items-center gap-1.5 bg-[#FFFDFB] px-2"
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                            isCurrent
                              ? "bg-[#D50A17] text-white shadow-sm"
                              : "bg-[#D1D5DB] text-white"
                          }`}
                        >
                          {item.num}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isCurrent ? "text-[#D50A17]" : "text-[#6B7280]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ÉTAT 1 : INTRO ("Prêt à commencer ?") */}
              {step === "intro" && (
                <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-12">
                  {/* Icône presse-papiers + chronomètre */}
                  <div className="flex justify-center md:col-span-4">
                    <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#FDECE9] text-[#D50A17] sm:h-40 sm:w-40">
                      <ClipboardCheck className="h-16 w-16 stroke-[1.75] sm:h-20 sm:w-20" />
                    </div>
                  </div>

                  {/* Texte + liste de points à droite */}
                  <div className="border-[#EDE4DC] md:col-span-8 md:border-l md:pl-7">
                    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                      <div className="max-w-sm">
                        <h2 className="font-serif text-2xl font-bold text-[#161B33] sm:text-[28px]">
                          Prêt à commencer ?
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[#374151]">
                          Ce test comprend{" "}
                          <strong className="font-bold text-[#D50A17]">
                            20 questions
                          </strong>{" "}
                          et vous prendra environ{" "}
                          <strong className="font-bold text-[#D50A17]">
                            10 à 15 minutes
                          </strong>
                          . Répondez à chaque question pour connaître votre
                          niveau.
                        </p>
                      </div>

                      <ul className="shrink-0 space-y-2.5 text-xs font-medium text-[#1F2937] sm:text-sm">
                        <li className="flex items-center gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D50A17] text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span>Test rapide et précis</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D50A17] text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span>Résultat immédiat</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D50A17] text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span>Conseils personnalisés</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Bouton rouge centré */}
                  <div className="pt-2 text-center md:col-span-12">
                    <button
                      type="button"
                      onClick={handleStartTest}
                      className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#E30613] to-[#C2000B] px-8 text-sm font-bold text-white shadow-[0_10px_24px_rgba(213,10,23,0.28)] transition hover:brightness-110 active:scale-[0.99]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Commencer le test</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAT 2 : QUIZ INTERACTIF */}
              {step === "quiz" && currentQuestion && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#4B5563]">
                    <span>
                      Question {currentIndex + 1} sur {totalQuestions}
                    </span>
                    <span className="rounded-full bg-[#FDECE9] px-3 py-1 text-[#D50A17]">
                      Niveau cible : {currentQuestion.level}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFE6DE]">
                    <div
                      className="h-full rounded-full bg-[#D50A17] transition-all duration-300"
                      style={{
                        width: `${((currentIndex + 1) / totalQuestions) * 100}%`,
                      }}
                    />
                  </div>

                  <h2 className="text-lg font-bold text-[#161B33] sm:text-xl">
                    {currentQuestion.prompt}
                  </h2>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {currentQuestion.options.map((option, idx) => {
                      const isSelected = selectedAnswers[currentQuestion.id] === idx;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleSelectOption(idx)}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                            isSelected
                              ? "border-[#D50A17] bg-[#FDECE9]/70 text-[#D50A17] ring-2 ring-[#D50A17]/20"
                              : "border-[#E5DDD5] bg-white text-[#1E2235] hover:border-[#D50A17]/50"
                          }`}
                        >
                          <span>{option}</span>
                          {isSelected && <Check className="h-4 w-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handlePrevious}
                      disabled={currentIndex === 0}
                      className="rounded-full border border-[#D8CFC6] px-5 py-2.5 text-xs font-semibold text-[#374151] transition hover:bg-[#F6ECE4] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Précédent
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={selectedAnswers[currentQuestion.id] === undefined}
                      className="inline-flex items-center gap-2 rounded-full bg-[#D50A17] px-7 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                    >
                      <span>
                        {currentIndex + 1 === totalQuestions
                          ? "Voir mon résultat"
                          : "Question suivante"}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAT 3 : RÉSULTAT & CONSEILS */}
              {step === "result" && (
                <div className="space-y-6 text-center">
                  <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#FDECE9] px-4 py-1.5 text-xs font-bold text-[#D50A17]">
                    <Sparkles className="h-4 w-4" />
                    <span>ÉVALUATION TERMINÉE</span>
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#161B33] sm:text-3xl">
                      Niveau estimé :{" "}
                      <span className="text-[#D50A17]">
                        {estimatedLevel.code} — {estimatedLevel.label}
                      </span>
                    </h2>
                    <p className="mx-auto mt-2 max-w-lg text-sm text-[#4B5563]">
                      Score : <strong>{finalScore}</strong> / {totalQuestions} •{" "}
                      {estimatedLevel.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                      href="/consultation"
                      className="inline-flex items-center gap-2 rounded-full bg-[#D50A17] px-6 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#bd1117] sm:text-sm"
                    >
                      <span>Prendre une consultation</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={handleStartTest}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D8CFC6] bg-white px-5 py-3 text-xs font-semibold text-[#1E2235] transition hover:bg-[#F6ECE4] sm:text-sm"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Refaire le test</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Carte latérale droite : Niveaux proposés (4 colonnes) */}
            <aside className="flex flex-col justify-center rounded-[26px] border border-[#EFE6DE] bg-[#FFF8F4]/95 p-6 shadow-[0_14px_35px_rgba(22,27,51,0.06)] sm:p-7 lg:col-span-4">
              <div className="mb-5 text-center">
                <h2 className="font-serif text-lg font-bold text-[#161B33]">
                  Niveaux proposés
                </h2>
                <div className="mx-auto mt-1.5 h-0.5 w-8 bg-[#D50A17]" />
              </div>

              <div className="space-y-4">
                {LEVELS_INFO.map((lvl) => (
                  <div
                    key={lvl.code}
                    className="flex items-center gap-4 rounded-2xl px-2 py-1 transition hover:bg-white/70"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold shadow-xs ${lvl.badgeColor}`}
                    >
                      {lvl.code}
                    </span>
                    <span className="text-[15px] font-medium text-[#1E2235]">
                      {lvl.label}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>

          {/* ================= BARRE INFÉRIEURE (3 ARGUMENTS) ================= */}
          <div className="relative z-20 mx-auto mt-10 flex max-w-4xl flex-col items-center justify-center gap-4 text-xs font-semibold text-[#161B33] sm:flex-row sm:gap-8 sm:text-sm">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-[#D50A17]" />
              <span>Une évaluation fiable</span>
            </div>

            <span className="hidden h-4 w-[1px] bg-[#D8CFC6] sm:inline-block" />

            <div className="flex items-center gap-2.5">
              <Zap className="h-5 w-5 text-[#D50A17]" />
              <span>En quelques minutes</span>
            </div>

            <span className="hidden h-4 w-[1px] bg-[#D8CFC6] sm:inline-block" />

            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-[#D50A17]" />
              <span>Améliorez votre parcours</span>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}