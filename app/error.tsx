"use client";

import * as React from "react";
import { track } from "@/lib/analytics";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const STALE_CODE = /Failed to load chunk|Loading chunk|ChunkLoadError|dynamically imported module|Importing a module script failed/i;
const RELOADED = "monte-reloaded";

/** A page that crashed outright. Same court as the 404: say what happened, offer a retry and a way home. */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    const message = String(error?.message ?? error);
    // A tab opened before a deploy can ask for a code file that has since changed or failed to arrive: a fresh load gets
    // the current one. Once per page and tab (sessionStorage), so a real bug still lands on this page instead of a loop.
    let reloading = false;
    if (STALE_CODE.test(message)) {
      try {
        if (sessionStorage.getItem(RELOADED) !== location.pathname) {
          sessionStorage.setItem(RELOADED, location.pathname);
          reloading = true;
        }
      } catch {}
    }
    track("Page crashed", { path: location.pathname, error: message.slice(0, 120), reloading });
    if (reloading) location.reload();
  }, [error]);
  return (
    <>
      <SiteHeader mode="landing" />
      <main id="main" tabIndex={-1} className="mx-auto flex min-h-[60vh] w-full max-w-page flex-col justify-center px-gutter py-section outline-none">
        <p className="text-sm font-medium text-ink-muted">Error · let</p>
        <h1
          className="mt-4 font-display text-hero font-semibold leading-none"
          style={{ fontVariationSettings: "'wdth' 75" }}
        >
          Replay.
        </h1>
        <p className="mt-6 max-w-measure-short text-xl text-ink-muted">This page tripped on the net. Your saved progress is safe. Try the point again.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn btn-secondary">
            Home
          </a>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
