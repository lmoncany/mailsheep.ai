import { env, signupOpen } from "@millionsend/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import {
  CHROME_CSS,
  CONTACT_EMAIL,
  REPO,
  SiteFooter,
  SiteHeader,
} from "@/components/landing/chrome";
import { LANDING_CSS } from "@/components/landing/landing";
import { HelpView } from "./help-view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("help.meta");
  return {
    title: t("title"),
    description: t("description"),
    robots: { index: true, follow: true },
  };
}

const CSS = `
.lh-hero{padding:64px 0 8px;text-align:center}
.lh-hero h1{font-family:var(--lp-serif);font-weight:500;font-size:clamp(34px,5.6vw,58px);line-height:1.06;letter-spacing:-0.025em;margin:0 auto 14px}
.lh-hero p{color:var(--lp-muted);margin:0 auto;max-width:56ch;font-size:18px}
.lh-body{max-width:760px;margin:0 auto;padding:28px 20px 64px}
.lh-search{width:100%;font:inherit;padding:14px 16px;border-radius:12px;border:1px solid var(--lp-line);background:var(--lp-card);color:var(--lp-fg);box-shadow:0 1px 2px rgba(24,24,27,.05)}
.lh-search:focus{outline:2px solid var(--lp-accent);outline-offset:1px}
.lh-groups section{margin-top:34px}
.lh-groups h2{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--lp-muted);font-weight:600;margin:0 0 6px}
.lh-groups details{border-bottom:1px solid var(--lp-line);padding:15px 0}
.lh-groups summary{cursor:pointer;font-weight:600;font-size:18px}
.lh-groups details p{color:#3f3f46;margin:10px 0 0}
.lh-more{background:var(--lp-soft);border-radius:16px;padding:22px;margin-top:40px}
.lh-more p{margin:0;color:var(--lp-muted)}
`;

export default function HelpPage() {
  const t = useTranslations("help");
  const tStart = useTranslations("landing.start");
  if (!env.LANDING_PAGE) notFound();
  const open = signupOpen();
  return (
    <div className="lp">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant stylesheets, no input */}
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS + CHROME_CSS + CSS }} />
      <SiteHeader
        startHref={open ? "/signup" : REPO}
        startLabel={tStart(open ? "signup" : "code")}
        home="/"
      />
      <section className="lh-hero">
        <div className="lp-wrap">
          <span className="lp-pill">{t("pill")}</span>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
        </div>
      </section>
      <div className="lh-body">
        <HelpView />
        <div className="lh-more">
          <p>
            {t.rich("more", {
              mail: () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>,
              issues: (chunks) => <a href={`${REPO}/issues`}>{chunks}</a>,
            })}
          </p>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
