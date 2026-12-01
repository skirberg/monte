import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Drill } from "@/components/study/drill";

export const metadata: Metadata = pageMeta("/practice/drill/", "Statistics practice problems and a mock test", "Statistics practice problems with fresh numbers every time, timed or untimed, a full mock test, Monte Daily and the questions you missed.");

// The drill reads ?go= and ?topic= only once the page has hydrated (useSearch in components/study/drill.tsx), so the
// static page is the drill itself, not a loader.
export default function DrillPage() {
  return <Drill />;
}
