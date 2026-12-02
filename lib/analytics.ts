// Every custom event Monte sends to Vercel Web Analytics and PostHog, in one list (README, "Deploy"). A name that is not here is a
// type error, so the dashboard never splits one moment across two spellings. Values are fixed words, ids from the
// site's own data, counts and short labels from the site's own copy: never anything a visitor types.
import { track as send } from "@vercel/analytics";
import { live, posthog } from "@/lib/posthog";

export type EventName =
  // Learn
  | "Lesson started"
  | "Lesson finished"
  | "Start cases finished"
  | "Formula sheet printed"
  | "Listen played"
  | "Video opened"
  | "Level started"
  | "Level found"
  // Practice
  | "Drill started"
  | "Drill finished"
  | "Quick math started"
  | "Cards started"
  | "Cards round done"
  // Solve and Decide
  | "Solver used"
  | "Decide used"
  // Play
  | "Game played"
  | "Shuffle started"
  | "Shuffle finished"
  | "Shuffle shared"
  | "Daily chart started"
  | "Daily chart finished"
  | "Daily chart shared"
  | "Draw it finished"
  | "Draw it shared"
  // Progress
  | "Daily finished"
  | "Level up"
  | "Badge earned"
  | "Backup copied"
  | "Backup restored"
  // Around the site
  | "Search opened"
  | "Search went"
  | "Mode switched"
  | "Theme switched"
  | "Fold opened"
  | "Copied"
  | "Download"
  | "Outbound"
  // Errors
  | "Part crashed"
  | "Page crashed";

export type EventData = Record<string, string | number | boolean | null>;

/** Sent to both: Vercel Web Analytics (counts) and PostHog (funnels, paths and the person behind them, lib/posthog.ts). */
export function track(name: EventName, data?: EventData) {
  send(name, data);
  if (live()) posthog.capture(name, data);
}
