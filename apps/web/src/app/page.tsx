import { env, signupOpen } from "@millionsend/config";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing/landing";
import { accessRequestRecipient } from "@/server/access-request";
import { hasSession } from "@/server/auth";

// A signed-in visitor goes to the dashboard. Everyone else sees the landing
// page when this instance shows one (LANDING_PAGE), and the sign-in screen
// (through the dashboard's own redirect) when it does not.
export default async function RootPage() {
  if (!env.LANDING_PAGE || (await hasSession())) redirect("/emails");
  return (
    <Landing
      signupOpen={signupOpen()}
      apiUrl={(env.PUBLIC_API_URL ?? env.APP_BASE_URL ?? "").replace(/\/$/, "")}
      reviewed={Boolean(env.REVIEW_NEW_TEAMS)}
      migrationHref={env.MIGRATION_CONTACT_URL ?? "/signup"}
      accessRequests={
        accessRequestRecipient() ? { turnstileSiteKey: env.TURNSTILE_SITE_KEY ?? null } : null
      }
    />
  );
}

export const metadata: Metadata = {
  title: "Mailsheep: inboxes, newsletters and product email in one place",
  description:
    "Real inboxes, newsletters, automations and a Resend-compatible API for every project you run. Priced by emails sent, not contacts stored. Open source.",
  robots: { index: true, follow: true },
};
