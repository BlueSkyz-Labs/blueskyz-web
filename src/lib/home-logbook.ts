import { getCollection } from "astro:content";
import {
  LOGBOOK_JOURNAL_IDS,
  type LogbookLang,
} from "@/data/home-logbook-copy";

/**
 * ISO publication date of each logbook journal post, if published. The journal
 * exists in vi and en; zh and zh-hant read the en post (same date).
 */
export async function getLogbookDates(
  lang: LogbookLang,
): Promise<Record<keyof typeof LOGBOOK_JOURNAL_IDS, string | undefined>> {
  const journalLang = lang === "vi" ? "vi" : "en";
  const posts = await getCollection("journal");
  const dateOf = (id: string) =>
    posts.find(
      (post: (typeof posts)[number]) =>
        post.data.id === id &&
        post.data.lang === journalLang &&
        !post.data.draft,
    )?.data.datePublished;
  return {
    sotro: dateOf(LOGBOOK_JOURNAL_IDS.sotro),
    sotam: dateOf(LOGBOOK_JOURNAL_IDS.sotam),
    vungtaylai: dateOf(LOGBOOK_JOURNAL_IDS.vungtaylai),
  };
}
