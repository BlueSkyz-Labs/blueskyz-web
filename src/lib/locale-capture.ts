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

/** Sổ Tâm's screens, same rule (web Beta captures of 2026-12-28). */
export const SOTAM_LOCALIZED_BASES = [
  "sotam-01-write",
  "sotam-02-closed",
  "sotam-03-journal",
  "sotam-04-year",
  "sotam-05-seasons",
  "sotam-06-book",
] as const;

const BASES_BY_PREFIX: Record<string, readonly string[]> = {
  "/products/yenlume/showcase/": LOCALIZED_BASES,
  "/products/sotam/showcase/": SOTAM_LOCALIZED_BASES,
};
const SIZE_SUFFIXES = ["-288", "-480", "-768"] as const;

const LANG_SUFFIX: Record<Exclude<Language, "vi">, string> = {
  en: "-en",
  zh: "-zh",
  "zh-hant": "-zh-hant",
};

export function localizedCapture(src: string, lang: Language): string {
  if (lang === "vi") return src;
  const prefix = src.slice(0, src.lastIndexOf("/") + 1);
  const bases = BASES_BY_PREFIX[prefix];
  if (!bases) return src;

  const rest = src.slice(prefix.length);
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

  if (!bases.includes(base)) return src;

  return `${prefix}${base}${LANG_SUFFIX[lang]}${size}${ext}`;
}
