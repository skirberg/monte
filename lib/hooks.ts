"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during server render and hydration, true after. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/**
 * The address's query string: empty in the static page and while hydrating, the real one after. Reading ?go= this way
 * instead of useSearchParams keeps a page in the static export; useSearchParams leaves only its Suspense fallback.
 */
export function useSearch() {
  return useSyncExternalStore(noop, () => window.location.search, () => "");
}

/** Live media query, false on the server. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Raw localStorage string for a key (null on the server or when blocked). */
export function useStoredString(key: string) {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}
