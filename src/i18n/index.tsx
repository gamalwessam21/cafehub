import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

export type Lang = "ar" | "en";
export type Localized = { en: string; ar: string };

export const LANG_COOKIE = "cafehub_lang";
/** Arabic is the default language on first visit. */
export const DEFAULT_LANG: Lang = "ar";

function parseLang(v: string | undefined | null): Lang {
  return v === "en" ? "en" : v === "ar" ? "ar" : DEFAULT_LANG;
}

const readLangOnServer = createServerFn({ method: "GET" }).handler(async () =>
  parseLang(getCookie(LANG_COOKIE)),
);

/** Reads the persisted language: request cookie during SSR, document.cookie in the browser. */
export async function readLang(): Promise<Lang> {
  if (typeof document === "undefined") return readLangOnServer();
  const m = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE}=([^;]+)`));
  return parseLang(m?.[1]);
}

type Ctx = {
  lang: Lang;
  dir: "rtl" | "ltr";
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  /** Inline bilingual string: t("Orders", "الطلبات") */
  t: (en: string, ar: string) => string;
  /** Pick from a localized entity field */
  L: (v: Localized | string | undefined | null) => string;
  money: (n: number, opts?: { decimals?: boolean }) => string;
  num: (n: number, max?: number) => string;
  pct: (n: number) => string;
  date: (d: string | number | Date, style?: "short" | "medium" | "long") => string;
  time: (d: string | number | Date) => string;
  dateTime: (d: string | number | Date) => string;
  relative: (d: string | number | Date) => string;
  /** Compact chart label, e.g. "14 Nov" / "14 نوفمبر" */
  dayMonth: (d: string | number | Date) => string;
  /** Hour-of-day label, e.g. "9 AM" / "9 ص" */
  hourLabel: (h: number) => string;
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo<Ctx>(() => {
    const locale = lang === "ar" ? "ar-EG-u-nu-latn" : "en-EG";
    const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const nf2 = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const toDate = (d: string | number | Date) => (d instanceof Date ? d : new Date(d));
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      setLang,
      toggleLang: () => setLang(lang === "ar" ? "en" : "ar"),
      t: (en, ar) => (lang === "ar" ? ar : en),
      L: (v) => (v == null ? "" : typeof v === "string" ? v : v[lang] || v.en),
      money: (n, opts) => {
        const s = (opts?.decimals ? nf2 : nf).format(Math.round(n * 100) / 100);
        return lang === "ar" ? `${s} ج.م` : `EGP ${s}`;
      },
      num: (n, max = 0) =>
        new Intl.NumberFormat(locale, { maximumFractionDigits: max }).format(n),
      pct: (n) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n)}%`,
      date: (d, style = "medium") =>
        new Intl.DateTimeFormat(locale, {
          dateStyle: style === "long" ? "long" : style === "short" ? "short" : "medium",
        }).format(toDate(d)),
      time: (d) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(toDate(d)),
      dateTime: (d) =>
        new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(toDate(d)),
      dayMonth: (d) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(toDate(d)),
      hourLabel: (h) => new Intl.DateTimeFormat(locale, { hour: "numeric" }).format(new Date(2026, 0, 1, h)),
      relative: (d) => {
        const diff = (toDate(d).getTime() - Date.now()) / 1000;
        const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
        const abs = Math.abs(diff);
        if (abs < 60) return rtf.format(Math.round(diff), "second");
        if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
        if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
        return rtf.format(Math.round(diff / 86400), "day");
      },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
