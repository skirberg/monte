"use client";

import * as React from "react";
import { track } from "@/lib/analytics";

/** A file's name from a link: the last part of its path, which is the site's own file name, never a visitor's. */
function fileName(url: URL) {
  return decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() ?? url.pathname);
}

const FILE = /\.(xlsx|zip|png|svg|pdf|json|md|txt|csv)$/i;

/**
 * One listener for what no single component owns (README, "Deploy"): a link to another site (Outbound, its host), a
 * file saved from the site (Download, its name) and a closed section opened (Fold opened, its title from the site's own
 * copy, or a data-track name). Mounted once in the root layout, so a new page or fold is counted without new code.
 */
export function TrackClicks() {
  React.useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      let url: URL;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) {
        if (/^https?:$/.test(url.protocol)) track("Outbound", { host: url.hostname.replace(/^www\./, "") });
        return;
      }
      if (a.hasAttribute("download") || FILE.test(url.pathname)) track("Download", { file: fileName(url) });
    };
    // A details element only says it opened on its own toggle event, which does not bubble: listen in the capture phase.
    const toggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (!(d instanceof HTMLDetailsElement) || !d.open) return;
      const name = d.dataset.track ?? d.querySelector("summary")?.textContent?.replace(/\s+/g, " ").trim().slice(0, 60) ?? "";
      if (name) track("Fold opened", { fold: name, page: location.pathname });
    };
    document.addEventListener("click", click, { capture: true });
    document.addEventListener("toggle", toggle, { capture: true });
    return () => {
      document.removeEventListener("click", click, { capture: true });
      document.removeEventListener("toggle", toggle, { capture: true });
    };
  }, []);
  return null;
}
