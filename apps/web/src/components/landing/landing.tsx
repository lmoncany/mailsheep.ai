import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  AUTHOR_PHOTO,
  AUTHOR_URL,
  CHROME_CSS,
  NEWSLETTER_PATH,
  REPO,
  SiteFooter,
  SiteHeader,
} from "./chrome";
import { Pricing } from "./pricing";
import { REQUEST_CSS } from "./request-css";
import {
  AgentVisual,
  FlowVisual,
  MigrationVisual,
  OverviewVisual,
  SignupVisual,
  VISUALS_CSS,
} from "./visuals";

const AGENTS = ["Claude", "ChatGPT", "Cursor", "Hermes"];

/** The questions, by catalog key: landing.faq.<key>Q and <key>A. */
const FAQ = ["email", "limit", "review", "import", "self"] as const;

export const LANDING_CSS = `
.lp{--lp-bg:#fafaf8;--lp-card:#ffffff;--lp-line:#e7e5e0;--lp-fg:#18181b;--lp-muted:#5b5b63;--lp-accent:#15803d;--lp-soft:#f1f0ec;--lp-serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;background:var(--lp-bg);color:var(--lp-fg);min-height:100vh;font-size:16px;line-height:1.6}
.lp a{color:inherit}
.lp-wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.lp-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 0}
.lp-head img{height:26px;display:block}
.lp-nav{display:flex;gap:18px;align-items:center;font-size:14px}
.lp-nav a{white-space:nowrap;text-decoration:none;color:var(--lp-muted)}
.lp-nav a:hover{color:var(--lp-fg)}
.lp-btn{display:inline-block;white-space:nowrap;padding:11px 18px;border-radius:10px;font-weight:600;font-size:15px;text-decoration:none;text-align:center;border:1px solid transparent}
.lp-btn-main{background:var(--lp-fg);color:#fff !important}
.lp-btn-main:hover{background:#000}
.lp-btn-ghost:hover{background:var(--lp-soft)}
.lp-btn-ghost{border-color:var(--lp-line);color:var(--lp-fg) !important}
.lp-hero{padding:72px 0 56px;text-align:center}
.lp-hero h1{font-family:var(--lp-serif);font-weight:500;font-size:clamp(38px,6.4vw,68px);line-height:1.04;letter-spacing:-0.025em;margin:0 auto 20px;max-width:19ch}
.lp-hero p{color:var(--lp-muted);font-size:clamp(17px,2.2vw,20px);max-width:60ch;margin:0 auto 30px}
.lp-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.lp-hero p.lp-instead{margin:34px auto 0;font-size:14px}
.lp-shot{max-width:760px;margin:44px auto 0}
.lp-row{display:grid;gap:32px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:center;margin-top:44px}
.lp-row h3{font-size:22px;letter-spacing:-0.01em;margin:0 0 10px}
.lp-row p{color:var(--lp-muted);margin:0;max-width:46ch}
@media (min-width:700px){.lp-row-flip>div:first-child{order:2}}
.lp-sec{padding:56px 0;border-top:1px solid var(--lp-line)}
.lp-sec h2{font-family:var(--lp-serif);font-weight:500;font-size:clamp(28px,4.2vw,42px);letter-spacing:-0.02em;line-height:1.15;margin:0 0 10px}
.lp-sec>.lp-wrap>p.lp-lead{color:var(--lp-muted);max-width:62ch;margin:0 0 30px}
.lp-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}
.lp-card{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:14px;padding:22px;box-shadow:0 1px 2px rgba(24,24,27,.04)}
.lp-card h3{margin:0 0 8px;font-size:17px}
.lp-card p{margin:0;color:var(--lp-muted);font-size:15px}
.lp-code{background:#18181b;border:1px solid #18181b;border-radius:12px;padding:18px;overflow:auto;font-size:13px;line-height:1.7;color:#d4d4d8;margin:0}
.lp-code b{color:#4ade80;font-weight:500}
.lp-two{display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:center}
.lp-calc{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:14px;padding:22px;margin-bottom:16px}
.lp-calc label{display:block;font-size:17px;margin-bottom:14px}
.lp-calc input{width:100%;accent-color:var(--lp-accent)}
.lp-calc p{margin:14px 0 0;color:var(--lp-muted)}
.lp-calc strong{color:var(--lp-fg)}
.lp-plans{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.lp-plan{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:6px}
.lp-plan-fit{border-color:var(--lp-accent);box-shadow:0 0 0 1px var(--lp-accent)}
.lp-plan-name{font-size:14px;color:var(--lp-muted)}
.lp-plan-price{font-size:28px;font-weight:700;letter-spacing:-0.02em}
.lp-plan-price span{font-size:13px;font-weight:400;color:var(--lp-muted)}
.lp-plan-volume{font-size:14px;color:var(--lp-muted);margin-bottom:10px}
.lp-plan .lp-btn{margin-top:auto;padding:9px 6px;font-size:14px;white-space:normal}
.lp-note{color:var(--lp-muted);font-size:14px;margin:18px 0 0}
.lp-faq details{border-bottom:1px solid var(--lp-line);padding:16px 0}
.lp-faq summary{cursor:pointer;font-weight:600;font-size:17px}
.lp-faq p{color:var(--lp-muted);margin:10px 0 0;max-width:70ch}
.lp-pill{display:inline-block;font-size:13px;font-weight:600;color:var(--lp-accent);background:#ecfdf3;border:1px solid #bbf7d0;border-radius:999px;padding:4px 12px;margin-bottom:22px}
.lp-why{max-width:680px;margin:0 auto;font-size:clamp(17px,2vw,20px);line-height:1.75;color:#3f3f46}
.lp-why h2{margin-bottom:26px}
.lp-why p{margin:0 0 20px}
.lp-why strong{color:var(--lp-fg)}
.lp-why ol{margin:0 0 20px;padding-left:22px}
.lp-why li{margin-bottom:10px}
.lp-why .lp-sign{font-family:var(--lp-serif);font-style:italic;font-size:22px;color:var(--lp-fg)}
.lp-swap{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.lp-swap>div{border:1px solid var(--lp-line);border-radius:14px;padding:22px;background:var(--lp-card)}
.lp-swap h3{margin:0 0 14px;font-size:14px;letter-spacing:.06em;text-transform:uppercase;color:var(--lp-muted)}
.lp-swap ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.lp-swap li{display:flex;gap:10px;align-items:baseline}
.lp-swap li:before{flex:none;font-weight:700}
.lp-old li{color:var(--lp-muted)}
.lp-old li:before{content:"×";color:#b91c1c}
.lp-new{border-color:var(--lp-accent) !important;box-shadow:0 0 0 1px var(--lp-accent)}
.lp-new li:before{content:"✓";color:var(--lp-accent)}
.lp-agents{text-align:center}
.lp-agents p{font-size:clamp(18px,2.4vw,24px);color:var(--lp-muted);margin:0 0 22px}
.lp-agents p a{color:var(--lp-fg);font-weight:600}
.lp-chips{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.lp-chips span{border:1px solid var(--lp-line);background:var(--lp-card);border-radius:12px;padding:10px 16px;font-weight:600;font-size:15px;box-shadow:0 1px 2px rgba(24,24,27,.05)}
.lp-end{text-align:center;padding:80px 0}
.lp-end h2{font-size:clamp(32px,5vw,52px) !important;max-width:18ch;margin:0 auto 14px !important}
.lp-end p{color:var(--lp-muted);margin:0 auto 26px;max-width:52ch}
.lp-tint{background:var(--lp-soft)}
.lp-chip{display:inline-grid;place-items:center;width:1.7em;height:1.7em;border-radius:.45em;background:var(--lp-card);border:1px solid var(--lp-line);box-shadow:0 1px 2px rgba(24,24,27,.06);font-size:.85em;vertical-align:-.25em;margin-right:.15em}
.lp-face{width:1.7em;height:1.7em;border-radius:50%;object-fit:cover;vertical-align:-.45em;box-shadow:0 0 0 1px var(--lp-line),0 1px 2px rgba(24,24,27,.12)}
.lp-btn-light{background:#fff;color:#18181b !important}
.lb{display:grid;gap:14px;grid-template-columns:repeat(6,1fr);margin-top:30px}
.lb-cell{grid-column:span 6;background:var(--lp-card);border:1px solid var(--lp-line);border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(24,24,27,.04);transition:transform .2s ease,box-shadow .2s ease;overflow:hidden}
.lb-cell:hover{transform:translateY(-3px);box-shadow:0 18px 40px -22px rgba(24,24,27,.35)}
.lb-cell h3{margin:0;font-size:19px;letter-spacing:-0.01em}
.lb-cell p{margin:0;color:var(--lp-muted);font-size:15px}
.lb-cell .lv-win{margin-top:auto;box-shadow:none}
.lb-cell>.lv-win,.lb-cell>.lb-tags,.lb-cell>.lp-btn{margin-top:auto}
.lb-cell>p+.lv-win,.lb-cell>p+.lb-tags,.lb-cell>p+.lp-btn{padding-top:0}
.lb-cell>p{margin-bottom:10px}
.lb-dark{background:#18181b;border-color:#18181b}
.lb-dark h3{color:#fff}
.lb-dark p{color:#c4c4cc}
.lb-dark .lp-btn{align-self:flex-start}
.lb-tags{display:flex;flex-wrap:wrap;gap:8px}
.lb-tags span{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;background:var(--lp-soft);border:1px solid var(--lp-line);border-radius:999px;padding:5px 11px;animation:lv-float 4s ease-in-out infinite}
.lb-tags span:nth-child(2n){animation-delay:-1.4s}.lb-tags span:nth-child(3n){animation-delay:-2.7s}
@media (min-width:860px){.lb-2{grid-column:span 2}.lb-3{grid-column:span 3}.lb-4{grid-column:span 4}.lb-tall{grid-row:span 2}}
@supports (animation-timeline:view()){.lb-cell,.lv-step,.lp-swap>div,.lp-plan{animation:lp-rise linear both;animation-timeline:view();animation-range:entry 0% entry 45%}}
@keyframes lp-rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
.lp-foot{padding:36px 0 48px;border-top:1px solid var(--lp-line);color:var(--lp-muted);font-size:14px;display:flex;gap:16px;justify-content:space-between;flex-wrap:wrap}
@media (max-width:880px){.lp-nav a.lp-hide{display:none}}
@media (max-width:560px){.lp-nav a.lp-btn{display:none}.lp-nav{gap:10px}.lp-head{gap:10px}.lp-head img{height:22px}.lp-hero{padding:44px 0 40px}}
`;

const PAGE_CSS = LANDING_CSS + VISUALS_CSS + CHROME_CSS + REQUEST_CSS;

/**
 * The public landing page: what Mailsheep is, what it costs, and how to
 * start. `signupOpen` decides where the buttons lead: the sign-up screen, or
 * the repository while this instance takes no new accounts.
 */
export function Landing({
  signupOpen,
  apiUrl,
  reviewed,
  migrationHref,
  accessRequests,
}: {
  signupOpen: boolean;
  /** This instance's public API address, shown in the example. */
  apiUrl: string;
  /** Whether new accounts wait for an operator's approval before sending. */
  reviewed: boolean;
  /** Where "Ask for a migration" leads: a mailto: link or a page. */
  migrationHref: string;
  /** Set when the plan buttons open the access-request form instead of leading to startHref. */
  accessRequests: { turnstileSiteKey: string | null } | null;
}) {
  const t = useTranslations("landing");
  const startHref = signupOpen ? "/signup" : REPO;
  const startLabel = t(signupOpen ? "start.signup" : "start.code");
  const link = (href: string) => (chunks: ReactNode) => <a href={href}>{chunks}</a>;
  const rich = {
    b: (chunks: ReactNode) => <strong>{chunks}</strong>,
    chip: (chunks: ReactNode) => <span className="lp-chip">{chunks}</span>,
    face: () => (
      // biome-ignore lint/performance/noImgElement: a small inline portrait, nothing for next/image to optimize
      <img className="lp-face" src={AUTHOR_PHOTO} alt="" width={34} height={34} />
    ),
    author: link(AUTHOR_URL),
    mailcheap: link("https://github.com/marclou/mailcheap"),
    millionsend: link("https://github.com/MillionSend/millionsend"),
    newsletter: link(NEWSLETTER_PATH),
    repo: link(REPO),
    readme: link(`${REPO}#readme`),
  };
  const steps = (section: "steps" | "migration") =>
    ([1, 2, 3] as const).map((n) => (
      <div className="lv-step" key={n}>
        <i>{n}</i>
        <h3>{t(`${section}.s${n}Title`)}</h3>
        <p>{t(`${section}.s${n}`)}</p>
      </div>
    ));
  return (
    <div className="lp">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a constant stylesheet written above, no input */}
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <SiteHeader startHref={startHref} startLabel={startLabel} />
      <div className="lp-wrap">
        <section className="lp-hero">
          <span className="lp-pill">{t("hero.pill")}</span>
          <h1>{t("hero.title")}</h1>
          <p>{t("hero.body")}</p>
          <div className="lp-cta">
            <a className="lp-btn lp-btn-main" href={startHref}>
              {startLabel}
            </a>
            <a className="lp-btn lp-btn-ghost" href="#pricing">
              {t("hero.pricing")}
            </a>
          </div>
          <div className="lp-shot">
            <OverviewVisual />
          </div>
        </section>
      </div>

      <section className="lp-sec lp-tint">
        <div className="lp-wrap lp-why">
          <h2>{t("why.title")}</h2>
          {(["p1", "p2", "p3", "p4", "p5", "p6"] as const).map((key) => (
            <p key={key}>{t.rich(`why.${key}`, rich)}</p>
          ))}
          <ol>
            {(["l1", "l2", "l3"] as const).map((key) => (
              <li key={key}>{t.rich(`why.${key}`, rich)}</li>
            ))}
          </ol>
          <p>{t.rich("why.p7", rich)}</p>
          <p className="lp-sign">Loïc</p>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap">
          <h2>{t("swap.title")}</h2>
          <p className="lp-lead">{t("swap.lead")}</p>
          <div className="lp-swap">
            <div className="lp-old">
              <h3>{t("swap.before")}</h3>
              <ul>
                {(["b1", "b2", "b3", "b4", "b5"] as const).map((key) => (
                  <li key={key}>{t(`swap.${key}`)}</li>
                ))}
              </ul>
            </div>
            <div className="lp-old lp-new">
              <h3>{t("swap.after")}</h3>
              <ul>
                {(["a1", "a2", "a3", "a4", "a5"] as const).map((key) => (
                  <li key={key}>{t(`swap.${key}`)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec" id="features">
        <div className="lp-wrap">
          <h2>{t("features.title")}</h2>
          <p className="lp-lead">{t("features.lead")}</p>
          <div className="lb">
            <div className="lb-cell lb-3">
              <h3>{t("features.growTitle")}</h3>
              <p>{t("features.growBody")}</p>
              <SignupVisual />
            </div>
            <div className="lb-cell lb-3 lb-tall">
              <h3>{t("features.flowTitle")}</h3>
              <p>{t("features.flowBody")}</p>
              <FlowVisual />
            </div>
            <div className="lb-cell lb-3">
              <h3>{t("features.inboxTitle")}</h3>
              <p>{t("features.inboxBody")}</p>
              <div className="lb-tags">
                <span>hello@acme.com</span>
                <span>support@acme.com</span>
                <span>sales@side.dev</span>
                <span>news@side.dev</span>
              </div>
            </div>
            <div className="lb-cell lb-4">
              <h3>{t("features.agentTitle")}</h3>
              <p>{t("features.agentBody")}</p>
              <AgentVisual />
            </div>
            <div className="lb-cell lb-2 lb-dark">
              <h3>{t("features.openTitle")}</h3>
              <p>{t("features.openBody")}</p>
              <a className="lp-btn lp-btn-light" href={REPO}>
                {t("features.readCode")}
              </a>
            </div>
            <div className="lb-cell lb-2">
              <h3>{t("features.apiTitle")}</h3>
              <p>{t("features.apiBody")}</p>
            </div>
            <div className="lb-cell lb-2">
              <h3>{t("features.siteTitle")}</h3>
              <p>{t.rich("features.siteBody", rich)}</p>
            </div>
            <div className="lb-cell lb-2">
              <h3>{t("features.cleanTitle")}</h3>
              <p>{t("features.cleanBody")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec lp-tint lp-agents">
        <div className="lp-wrap">
          <p>{t.rich("agents.line", rich)}</p>
          <div className="lp-chips">
            {[...AGENTS, t("agents.any")].map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap">
          <h2>{t("steps.title")}</h2>
          <p className="lp-lead">{t("steps.lead")}</p>
          <div className="lv-steps" style={{ marginTop: 0 }}>
            {steps("steps")}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap lp-two">
          <div>
            <h2>{t("resend.title")}</h2>
            <p style={{ color: "var(--lp-muted)" }}>{t("resend.body")}</p>
          </div>
          <pre className="lp-code">
            {"curl "}
            <b>{`${apiUrl}/emails`}</b>
            {
              ' \\\n  -H "Authorization: Bearer $MAILSHEEP_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "from": "Acme <hello@acme.com>",\n    "to": "ada@example.com",\n    "subject": "Welcome",\n    "html": "<p>Glad you are here.</p>"\n  }\''
            }
          </pre>
        </div>
      </section>

      <section className="lp-sec" id="migration">
        <div className="lp-wrap">
          <h2>{t("migration.title")}</h2>
          <p className="lp-lead">{t("migration.lead")}</p>
          <MigrationVisual />
          <div className="lv-steps">{steps("migration")}</div>
          <p className="lp-note">
            <a className="lp-btn lp-btn-ghost" href={migrationHref}>
              {t("migration.ask")}
            </a>
          </p>
        </div>
      </section>

      <section className="lp-sec" id="pricing">
        <div className="lp-wrap">
          <h2>{t("pricing.title")}</h2>
          <p className="lp-lead">{t("pricing.lead")}</p>
          <Pricing startHref={startHref} accessRequests={accessRequests} />
        </div>
      </section>

      <section className="lp-sec lp-faq">
        <div className="lp-wrap">
          <h2>{t("faq.title")}</h2>
          {FAQ.filter((key) => reviewed || key !== "review").map((key) => (
            <details key={key}>
              <summary>{t(`faq.${key}Q`)}</summary>
              <p>{t(`faq.${key}A`)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-sec lp-end lp-tint">
        <div className="lp-wrap">
          <h2>{t("end.title")}</h2>
          <p>{t("end.body")}</p>
          <div className="lp-cta">
            <a className="lp-btn lp-btn-main" href={startHref}>
              {startLabel}
            </a>
            <a className="lp-btn lp-btn-ghost" href={REPO}>
              {t("features.readCode")}
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
