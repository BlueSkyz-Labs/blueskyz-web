import type { Language } from "./i18n.ts";

/** Real captures of the app, one file per page language (Owner 2026-12-13). */

export const LOCALIZED_BASES = [
  "launch-phone-home",
  "op-00-pair",
  "op-01-home",
  "op-02-payments",
  "op-03-utilities",
  "op-04-rooms",
  "op-05-candlelight",
  "mgr-01-property",
  "mgr-02-payments",
  "mgr-03-devices",
  "mgr-04-onboarding",
] as const;

const SHOWCASE_PREFIX = "/products/yenlume/showcase/";
const SIZE_SUFFIXES = ["-288", "-480", "-768"] as const;

const LANG_SUFFIX: Record<Exclude<Language, "vi">, string> = {
  en: "-en",
  zh: "-zh",
  "zh-hant": "-zh-hant",
};

export function localizedCapture(src: string, lang: Language): string {
  if (lang === "vi") return src;
  if (!src.startsWith(SHOWCASE_PREFIX)) return src;

  const rest = src.slice(SHOWCASE_PREFIX.length);
  const dot = rest.lastIndexOf(".");
  if (dot <= 0) return src;

  const stem = rest.slice(0, dot);
  const ext = rest.slice(dot);

  let base = stem;
  let size = "";
  for (const suffix of SIZE_SUFFIXES) {
    if (stem.endsWith(suffix)) {
      base = stem.slice(0, stem.length - suffix.length);
      size = suffix;
      break;
    }
  }

  if (!(LOCALIZED_BASES as readonly string[]).includes(base)) return src;

  return `${SHOWCASE_PREFIX}${base}${LANG_SUFFIX[lang]}${size}${ext}`;
}
