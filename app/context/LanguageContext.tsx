"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { translations } from "./translations";

export type Locale = "fr" | "en" | "de";

type Replacements = Readonly<Record<string, string | number>>;
type Translate = (text: string, replacements?: Replacements) => string;

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (fr: string, en: string, de: string) => string;
  tr: Translate;
}

const STORAGE_KEY = "tca_locale";
const CHANGE_EVENT = "tca:locale-change";
let fallbackLocale: Locale = "fr";

function getLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "fr" || saved === "en" || saved === "de" ? saved : "fr";
  } catch {
    return fallbackLocale;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setLocale(locale: Locale) {
  fallbackLocale = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Language selection still works for the current visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function getServerLocale(): Locale {
  return "fr";
}

function translate(locale: Locale, text: string, replacements?: Replacements) {
  const entry = Object.hasOwn(translations, text) ? translations[text] : undefined;
  const message = locale === "fr" ? text : entry?.[locale === "en" ? 0 : 1] ?? text;

  return replacements
    ? message.replace(/\{(\w+)\}/g, (token, key: string) =>
        Object.hasOwn(replacements, key) ? String(replacements[key]) : token
      )
    : message;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "fr",
  setLocale: () => {},
  t: (fr) => fr,
  tr: (text, replacements) => translate("fr", text, replacements),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getLocale, getServerLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const tr: Translate = (text, replacements) => translate(locale, text, replacements);
  const t: LanguageContextValue["t"] = (fr, en, de) =>
    locale === "en" ? en : locale === "de" ? de : fr;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, tr }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
