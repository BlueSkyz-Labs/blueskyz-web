import { LAUNCH } from "@/components/product/launch-copy";
import { SCENE_ART } from "@/components/product/product-scene-copy";

export interface ImagePreload {
  href: string;
  media: string;
}

/** The launch hero's backdrop is the page's largest paint and comes from CSS,
 * so the document names it up front. One entry per width and colour scheme;
 * the browser fetches only the one whose media query matches. */
export function launchPreloads(slug: string): ImagePreload[] {
  const art = SCENE_ART[slug];
  if (!LAUNCH[slug] || !art) return [];
  const wide = "(min-width: 46.01rem)";
  const narrow = "(max-width: 46rem)";
  const dark = "(prefers-color-scheme: dark)";
  const light = "(prefers-color-scheme: light)";
  return [
    { href: `${art.day}-1200.webp`, media: `${wide} and ${light}` },
    { href: `${art.night.lit}-1200.webp`, media: `${wide} and ${dark}` },
    { href: `${art.mobile.day}-720.webp`, media: `${narrow} and ${light}` },
    { href: `${art.mobile.night}-720.webp`, media: `${narrow} and ${dark}` },
  ];
}
