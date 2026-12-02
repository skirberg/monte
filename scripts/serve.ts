// Serves the built site (out/) on a fixed port for the Playwright tests (playwright.config.ts starts it).
//   npm run build && npx tsx scripts/serve.ts        PORT=4173 by default
import { serve } from "./lib/browser";

const { url } = await serve(undefined, Number(process.env.PORT) || 4173);
console.log(`Serving out/ at ${url}`);
