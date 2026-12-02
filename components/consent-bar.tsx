"use client";

import * as React from "react";
import Link from "next/link";
import { useHydrated } from "@/lib/hooks";
import { consent, consentNeeded, live, setConsent } from "@/lib/posthog";

/**
 * One line, at the foot of the screen, only where the law asks before an analytics cookie (lib/posthog.ts) and only
 * until the visitor answers. Until then, and after a no, the visit is still counted, with no cookie. A yes turns on the
 * full setup from the next page.
 */
export function ConsentBar() {
  const hydrated = useHydrated();
  const [answered, setAnswered] = React.useState(false);
  if (!hydrated || answered || !live() || !consentNeeded() || consent() !== null) return null;
  const answer = (v: "yes" | "no") => {
    setConsent(v);
    setAnswered(true);
  };
  return (
    <div
      role="region"
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] z-50 px-gutter lg:bottom-4"
    >
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-card border border-line bg-paper px-4 py-3 text-sm">
        <p className="max-w-measure">
          Monte uses a cookie to see how the site is used.{" "}
          <Link href="/privacy/" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">
            What it counts
          </Link>
        </p>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => answer("no")}>
            No thanks
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => answer("yes")}>
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}
