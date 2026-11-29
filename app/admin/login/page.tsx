"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password.trim()) {
      setError(
        "Veuillez renseigner votre adresse e-mail et votre mot de passe.",
      );

      return;
    }

    if (!email.includes("@")) {
      setError("Veuillez saisir une adresse e-mail valide.");

      return;
    }

    setLoading(true);

    try {
      /*
       * Connexion temporaire pour tester la page.
       *
       * Cette partie sera ensuite remplacée par :
       *
       * const response = await fetch("/api/admin/login", {
       *   method: "POST",
       *   headers: {
       *     "Content-Type": "application/json",
       *   },
       *   body: JSON.stringify({
       *     email,
       *     password,
       *     rememberMe,
       *   }),
       * });
       *
       * const data = await response.json();
       *
       * if (!response.ok) {
       *   throw new Error(data.message);
       * }
       */

      await new Promise((resolve) => setTimeout(resolve, 900));

      router.push("/admin/dashboard");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Une erreur est survenue pendant la connexion.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#1d1815] text-[#211f1c]">
      {/* LUMIÈRE ROUGE CENTRALE */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#df171d]/20 blur-[130px]"
      />

      {/* CERCLE DÉCORATIF EN HAUT */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full border border-[#df171d]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full border border-[#df171d]/20"
      />

      {/* CERCLE DÉCORATIF EN BAS */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 -right-48 h-[600px] w-[600px] rounded-full border border-[#df171d]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 -right-40 h-[600px] w-[600px] rounded-full border border-[#df171d]/20"
      />

      {/* RETOUR AU SITE */}

      <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-7 lg:right-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#fffdf8] transition hover:bg-white/5 hover:text-[#df171d]"
        >
          <ArrowLeft size={18} />

          <span className="hidden sm:inline">Retour au site</span>
        </Link>
      </div>

      {/* CONTENU PRINCIPAL */}

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-16 sm:px-8">
        {/* LOGO */}

        <Link
          href="/"
          className="mb-7 flex flex-col items-center"
          aria-label="Tunisian Careers Academy"
        >
          <div className="relative h-20 w-28 sm:h-24 sm:w-32">
            <Image
              src="/images/logo-tca.png"
              alt="Logo Tunisian Careers Academy"
              fill
              priority
              sizes="128px"
              className="object-contain"
            />
          </div>

          <p className="mt-1 text-center font-serif text-xl font-bold text-[#fffdf8] sm:text-2xl">
            Tunisian Careers Academy
          </p>

          <span className="mt-3 h-0.5 w-16 rounded-full bg-[#e7aa18]" />
        </Link>

        {/* CARTE DE CONNEXION */}

        <section className="w-full max-w-xl rounded-[24px] border border-[#e6d8c7] bg-[#fffdf8] p-6 shadow-[0_30px_90px_rgba(223,23,29,0.18)] sm:p-9 lg:p-11">
          {/* TITRE */}

          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#df171d]">
              Espace administrateur
            </p>

            <h1 className="mt-3 font-serif text-4xl font-bold text-[#211f1c] sm:text-5xl">
              Connexion
            </h1>

            <p className="mt-3 text-base text-[#686158] sm:text-lg">
              Accédez à votre tableau de bord.
            </p>
          </div>

          {/* FORMULAIRE */}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* E-MAIL */}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#211f1c]">
                Adresse e-mail
              </span>

              <div className="group flex h-15 min-h-[60px] items-center rounded-xl border border-[#e6d8c7] bg-white transition focus-within:border-[#df171d] focus-within:ring-4 focus-within:ring-[#df171d]/10">
                <Mail
                  size={21}
                  className="ml-5 shrink-0 text-[#686158] transition group-focus-within:text-[#df171d]"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="votre@email.com"
                  autoComplete="email"
                  className="h-full min-h-[60px] w-full bg-transparent px-4 text-base text-[#211f1c] outline-none placeholder:text-[#9b9186]"
                />
              </div>
            </label>

            {/* MOT DE PASSE */}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#211f1c]">
                Mot de passe
              </span>

              <div className="group flex min-h-[60px] items-center rounded-xl border border-[#e6d8c7] bg-white transition focus-within:border-[#df171d] focus-within:ring-4 focus-within:ring-[#df171d]/10">
                <LockKeyhole
                  size={21}
                  className="ml-5 shrink-0 text-[#686158] transition group-focus-within:text-[#df171d]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Votre mot de passe"
                  autoComplete="current-password"
                  className="h-full min-h-[60px] w-full bg-transparent px-4 text-base text-[#211f1c] outline-none placeholder:text-[#9b9186]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((currentValue) => !currentValue)
                  }
                  className="mr-5 shrink-0 text-[#686158] transition hover:text-[#df171d]"
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={22} />
                  ) : (
                    <Eye size={22} />
                  )}
                </button>
              </div>
            </label>

            {/* OPTIONS */}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-[#686158]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                  className="h-5 w-5 cursor-pointer rounded accent-[#df171d]"
                />

                Se souvenir de moi
              </label>

              <Link
                href="/admin/forgot-password"
                className="text-sm font-semibold text-[#df171d] transition hover:text-[#bd1117] hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            {/* MESSAGE D’ERREUR */}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#df171d]/25 bg-[#df171d]/5 px-4 py-3 text-sm leading-6 text-[#bd1117]"
              >
                {error}
              </div>
            )}

            {/* BOUTON DE CONNEXION */}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[62px] w-full items-center justify-center gap-3 rounded-xl bg-[#df171d] px-6 text-base font-bold text-white shadow-[0_15px_30px_rgba(223,23,29,0.2)] transition hover:-translate-y-0.5 hover:bg-[#bd1117] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={21} className="animate-spin" />

                  Connexion...
                </>
              ) : (
                <>
                  Se connecter

                  <ArrowRight size={21} />
                </>
              )}
            </button>

            {/* CONNEXION SÉCURISÉE */}

            <div className="flex items-center justify-center gap-2 pt-1 text-sm text-[#686158]">
              <ShieldCheck size={18} />

              Connexion sécurisée
            </div>
          </form>
        </section>

        {/* AIDE */}

        <div className="mt-7 text-center">
          <p className="text-sm text-[#d8cdc3]">
            Besoin d’aide ?{" "}
            <a
              href="tel:+21621404200"
              className="font-bold text-[#ef3b40] transition hover:text-white"
            >
              +216 21 404 200
            </a>
          </p>
        </div>

        {/* COPYRIGHT */}

        <p className="mt-8 text-center text-xs text-[#a99d93]">
          © 2026 Tunisian Careers Academy. Tous droits réservés.
        </p>
      </div>
    </main>
  );
}