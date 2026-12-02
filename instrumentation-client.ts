// Runs before the page is interactive (Next.js instrumentation-client): starts PostHog on monte.markets (lib/posthog.ts).
import { startPostHog } from "@/lib/posthog";

try {
  startPostHog();
} catch {
  // Analytics never stops the page.
}
