import { getCollection } from "astro:content";
import { LOGBOOK_JOURNAL_IDS } from "@/data/home-logbook-copy";

/** ISO publication date of each logbook journal post in one language, if published. */
export async function getLogbookDates(
  lang: "vi" | "en",
): Promise<Record<keyof typeof LOGBOOK_JOURNAL_IDS, string | undefined>> {
  const posts = await getCollection("journal");
  const dateOf = (id: string) =>
    posts.find(
      (post: (typeof posts)[number]) =>
        post.data.id === id && post.data.lang === lang && !post.data.draft,
    )?.data.datePublished;
  return {
    sotro: dateOf(LOGBOOK_JOURNAL_IDS.sotro),
    sotam: dateOf(LOGBOOK_JOURNAL_IDS.sotam),
    vungtaylai: dateOf(LOGBOOK_JOURNAL_IDS.vungtaylai),
  };
}
