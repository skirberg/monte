import type { Metadata } from "next";
import { REPORT_TARGET, REPORT_URL, REPO_PUBLIC, pageMeta } from "@/lib/seo";
import { PlainPage } from "@/components/plain-page";
import { CookieChoice } from "@/components/cookie-choice";

export const metadata: Metadata = pageMeta("/privacy/", "Privacy", "No accounts, and your progress stays in your browser. What Monte counts about how the site is used, and how to turn its cookie off.");

const a = "underline decoration-line-strong underline-offset-4 hover:decoration-ink";

export default function PrivacyPage() {
  return (
    <PlainPage
      title="Privacy"
      updated="December 2, 2026"
      parts={[
        { h: "No accounts", p: "Monte has no sign-up and asks for nothing about you: no name, no email, no password." },
        {
          h: "Your progress stays in your browser",
          p: "Points, streaks, topics, drills and the daily chart are saved in this browser's local storage, on your device. They are never sent to a server. Clearing the site's data erases them. To move them, copy the backup code from the progress panel and paste it on the other device.",
        },
        {
          h: "What is counted",
          p: "Vercel Web Analytics and Speed Insights count page views, named moments like a finished lesson, and how fast pages load, with no cookie. PostHog records how the site is used: the pages you open, the clicks and scrolls on them, moments like a started or finished drill, errors, where the visit came from, and a replay of the visit with everything you type hidden. Nothing you type is ever sent.",
        },
        {
          h: "The cookie",
          p: (
            <>
              PostHog sets one first-party cookie so a return visit is linked to the last one; it is never shared with advertisers. In the EU, the UK and Switzerland, Monte asks first: until you say yes, and after a no, the visit is still counted, with no cookie and no replay. Anywhere, you can turn it off here.
              <CookieChoice />
            </>
          ),
        },
        {
          h: "Other sites",
          p: (
            <>
              Topic videos come from YouTube&rsquo;s privacy-enhanced mode and load only when you tap play. The election game asks Polymarket&rsquo;s public site for live odds. Links to other sites follow
              those sites&rsquo; own policies.
            </>
          ),
        },
        {
          h: "The MCP server",
          p: "mcp.monte.markets answers each request and keeps nothing. Its host, Vercel, keeps short request logs for running the service.",
        },
        {
          h: "Questions",
          p: (
            <>
              {REPO_PUBLIC ? "Open an issue on " : "Ask "}
              <a className={a} href={REPORT_URL} target={REPORT_TARGET} rel="noreferrer">
                {REPO_PUBLIC ? "GitHub" : "Sami Kirberg"}
              </a>
              {REPO_PUBLIC ? "." : ", who makes Monte."}
            </>
          ),
        },
      ]}
    />
  );
}
