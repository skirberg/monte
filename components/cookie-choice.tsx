"use client";

import * as React from "react";
import { useHydrated } from "@/lib/hooks";
import { consent, consentNeeded, setConsent } from "@/lib/posthog";

/** On the Privacy page: the analytics cookie, on or off, for this browser. A change applies from the next page. */
export function CookieChoice() {
  const hydrated = useHydrated();
  const [, bump] = React.useReducer((n: number) => n + 1, 0);
  if (!hydrated) return null;
  const c = consent();
  const on = c === "yes" || (c === null && !consentNeeded());
  return (
    <span className="mt-3 flex flex-wrap items-center gap-3">
      <span className="text-sm text-ink-muted">In this browser the cookie is {on ? "on" : "off"}.</span>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => {
          setConsent(on ? "no" : "yes");
          bump();
        }}
      >
        {on ? "Turn off the cookie" : "Allow the cookie"}
      </button>
    </span>
  );
}
