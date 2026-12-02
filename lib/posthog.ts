// PostHog product analytics (README, "Deploy"; Privacy page): every page view and page leave with scroll depth, every
// click (autocapture), heatmaps, rage and dead clicks, errors, web vitals, session replay with every field masked,
// campaign and referrer attribution, and every Monte event from lib/analytics.ts. A first-party cookie links one
// visitor's visits. Visitors in the EU, the UK and nearby (by their time zone) are counted without a cookie until they
// say yes (components/consent-bar.tsx); everyone else gets the full setup, and anyone can turn the cookie off on the
// Privacy page (components/cookie-choice.tsx). It runs only on monte.markets, so previews,
// the local QA server and CI never send anything.
import posthog from "posthog-js";
import { MODE_KEY } from "@/lib/mode-script";

/** The Monte organization's project (us.posthog.com, project 783560). Its public key: it can only send events, never read them, so it belongs in the page. */
const KEY = "phc_ArkcbgYM4DoMkyGSTGgxVXZVNhe7GEVafGRJFuwwfMWv";
/** Sent through monte.markets itself (vercel.json rewrites /ingest to PostHog), so blockers that drop analytics hosts keep it. */
const HOST = "/ingest";
export const CONSENT_KEY = "monte-consent";

export const live = () => typeof window !== "undefined" && window.location.hostname === "monte.markets";

/** Where the law asks before an analytics cookie: the EU and EEA, the UK and Switzerland, read from the device's time zone. */
export function consentNeeded() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    return tz.startsWith("Europe/") || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)$/.test(tz);
  } catch {
    return true;
  }
}

export function consent(): "yes" | "no" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "yes" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: "yes" | "no") {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {}
}

let started = false;

export function startPostHog() {
  if (started || !live()) return;
  started = true;
  // Full tracking with a cookie, unless this visitor is where consent is needed and has not said yes: then cookieless,
  // which counts the visit on PostHog's servers and stores nothing on the device.
  const cookieless = consent() === "no" || (consentNeeded() && consent() !== "yes");
  posthog.init(KEY, {
    api_host: HOST,
    ui_host: "https://us.posthog.com",
    defaults: "2026-08-30",
    person_profiles: "always",
    persistence: cookieless ? "memory" : "localStorage+cookie",
    ...(cookieless ? { cookieless_mode: "always" as const } : {}),
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: true,
    rageclick: true,
    capture_dead_clicks: true,
    capture_heatmaps: true,
    capture_exceptions: true,
    capture_performance: { web_vitals: true, network_timing: true },
    session_recording: { maskAllInputs: true },
    disable_session_recording: cookieless,
  });
  // Every event carries the visitor's Fun or Focus mode and theme, so any chart can split by them.
  try {
    posthog.register({ monte_mode: localStorage.getItem(MODE_KEY) ?? "fun", monte_consent: cookieless ? "cookieless" : "full" });
  } catch {}
}

export { posthog };
