import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Flashcards } from "@/components/study/flashcards";

export const metadata: Metadata = pageMeta("/practice/cards/", "Statistics flashcards", "Statistics flashcards: terms, formulas and memory hooks, each back just before you would forget it.");

// The cards read ?go=due only once the page has hydrated (useSearch in lib/hooks.ts), so the static page is the
// cards' frame, not an empty page.
export default function FlashcardsPage() {
  return <Flashcards />;
}
