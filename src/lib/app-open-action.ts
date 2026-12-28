import type { Language } from "../data/site.ts";
import { isCanonicalAppSignInUrl } from "./app-access-url.ts";
import { lifecycleCtaVerbLabel } from "./lifecycle-cta.ts";

/**
 * Owner 2026-10-24 (O-03): the product page offers a way into the live app
 * only when the record says new visitors may sign up (`appAccess.publicSignup`,
 * default false). Owner decision #575 stands: no public sign-in link, so with
 * the flag false (Sổ Trọ today) this returns null and the page is unchanged.
 * When true, the action stays on the origin of the record's canonical
 * `signInUrl` (never the sign-in path) and reuses the existing `try` label.
 * Presentation only: it creates no availability or access truth.
 */
export interface AppOpenAction {
  href: string;
  label: string;
}

/**
 * The page promises "try first, no account needed": the button opens the
 * product's public sample, not its front page, which would ask to be tried
 * again (independent review 2026-12-28). A product without one keeps "/".
 */
const PUBLIC_SAMPLE_PATHS: Readonly<Record<string, string>> = Object.freeze({
  yenlume: "/dung-thu",
});

export function appOpenAction(
  slug: string,
  appAccess:
    { publicSignup?: boolean; signInUrl?: string | undefined } | undefined,
  lang: Language,
): AppOpenAction | null {
  if (appAccess?.publicSignup !== true) return null;
  const signInUrl = appAccess.signInUrl;
  if (!signInUrl || !isCanonicalAppSignInUrl(slug, signInUrl)) return null;
  return {
    href: new URL(
      Object.hasOwn(PUBLIC_SAMPLE_PATHS, slug)
        ? (PUBLIC_SAMPLE_PATHS[slug] ?? "/")
        : "/",
      signInUrl,
    ).href,
    label: lifecycleCtaVerbLabel("try", lang),
  };
}
