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

const REVIEW_QUESTION = "Can I send as soon as I sign up?";

const AGENTS = ["Claude", "ChatGPT", "Cursor", "Hermes", "Any MCP client"];

const FAQ = [
  {
    q: "What counts as an email?",
    a: "Every message that leaves: campaigns, automations, confirmation emails, product email sent through the API, and tests. Contacts you store cost nothing.",
  },
  {
    q: "What happens at the monthly limit?",
    a: "Sending waits. Nothing is lost and nothing extra is billed: mail goes out when the next month starts or when you move to a bigger plan.",
  },
  {
    q: REVIEW_QUESTION,
    a: "Not immediately. A person reviews every new account before its first send, because everyone on the service shares the same sending reputation. You can set up your domain, inboxes and first campaign while you wait.",
  },
  {
    q: "Can I import my list?",
    a: "Yes: a CSV, or an export from Mailchimp, beehiiv, Substack, Kit, Brevo, MailerLite or Ghost. People who unsubscribed or bounced there are left out. Bought or scraped lists are not allowed.",
  },
  {
    q: "Can I run it myself instead?",
    a: "Yes. Mailsheep is open source under the AGPL. The repository has a guide for Coolify and for Docker.",
  },
];

export const LANDING_CSS = `
.lp{--lp-bg:#fafaf8;--lp-card:#ffffff;--lp-line:#e7e5e0;--lp-fg:#18181b;--lp-muted:#5b5b63;--lp-accent:#15803d;--lp-soft:#f1f0ec;--lp-serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;background:var(--lp-bg);color:var(--lp-fg);min-height:100vh;font-size:16px;line-height:1.6}
.lp a{color:inherit}
.lp-wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.lp-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 0}
.lp-head img{height:26px;display:block}
.lp-nav{display:flex;gap:18px;align-items:center;font-size:14px}
.lp-nav a{text-decoration:none;color:var(--lp-muted)}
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
.lp-plan .lp-btn{margin-top:auto;padding:9px 12px;font-size:14px}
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
@media (max-width:560px){.lp-nav a.lp-hide{display:none}.lp-hero{padding:44px 0 40px}}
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
  const startHref = signupOpen ? "/signup" : REPO;
  const startLabel = signupOpen ? "Start sending" : "Get the code";
  return (
    <div className="lp">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a constant stylesheet written above, no input */}
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <SiteHeader startHref={startHref} startLabel={startLabel} />
      <div className="lp-wrap">
        <section className="lp-hero">
          <span className="lp-pill">🐑 Open source · AGPL-3.0</span>
          <h1>Inboxes, newsletters and product email in one place</h1>
          <p>
            Mailsheep gives every project you run real inboxes, a newsletter and an API for the
            emails your app sends. You pay for the emails that leave, not for the contacts you keep.
          </p>
          <div className="lp-cta">
            <a className="lp-btn lp-btn-main" href={startHref}>
              {startLabel}
            </a>
            <a className="lp-btn lp-btn-ghost" href="#pricing">
              See pricing
            </a>
          </div>
          <div className="lp-shot">
            <OverviewVisual />
          </div>
        </section>
      </div>

      <section className="lp-sec lp-tint">
        <div className="lp-wrap lp-why">
          <h2>Why I built Mailsheep</h2>
          <p>
            Hi, I'm{" "}
            {/* biome-ignore lint/performance/noImgElement: a small inline portrait, nothing for next/image to optimize */}
            <img className="lp-face" src={AUTHOR_PHOTO} alt="" width={34} height={34} />{" "}
            <a href={AUTHOR_URL}>Loïc</a>, and I build small software products on my own.{" "}
            <strong>I built Mailsheep because of Marc Lou.</strong>
          </p>
          <p>
            <span className="lp-chip">💸</span> Marc built{" "}
            <a href="https://github.com/marclou/mailcheap">MailCheap</a> because his newsletter tool
            had become too expensive. He made his own, opened the code, and showed that one person
            can now replace a tool they are tired of paying for.
          </p>
          <p>
            <span className="lp-chip">🤔</span> I wanted the same thing for my products, with two
            differences: I did not want to maintain his tech stack, and I needed{" "}
            <strong>real inboxes</strong> (hello@, support@, sales@) for every startup I run, next
            to the newsletter.
          </p>
          <p>
            <span className="lp-chip">🛠️</span> So I did what he did. I took{" "}
            <a href="https://github.com/MillionSend/millionsend">MillionSend</a>, an open-source
            email platform built on the stack I like, and added the newsletter side it was missing:
            signup forms, automations, a public newsletter site, list cleanup.
          </p>
          <p>
            <span className="lp-chip">🐑</span> The result replaces a newsletter platform, an email
            API and a shared inbox, and your app can talk to it through an API that is compatible
            with Resend.
          </p>
          <p>
            <span className="lp-chip">📰</span> I use it for all my projects, and for my own
            newsletter, <a href={NEWSLETTER_PATH}>AI Caramba</a>.
          </p>
          <ol>
            <li>
              <strong>One tool for all of it.</strong> Inboxes, newsletter and product email, for
              every project.
            </li>
            <li>
              <strong>Open source.</strong> The code is on <a href={REPO}>GitHub</a>. Take it, tweak
              it, nail it.
            </li>
            <li>
              <strong>Built for AI agents.</strong> Anything you can do in the dashboard, your
              assistant can do too.
            </li>
          </ol>
          <p>
            <span className="lp-chip">🤯</span> One founder is tired of a bill and ships a product.
            Another wants a different stack and ships his own a few days later. That is the world we
            live in now.
          </p>
          <p className="lp-sign">Loïc</p>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap">
          <h2>🧰 One tool where you had four</h2>
          <p className="lp-lead">
            Most small teams end up with a stack like the one on the left, once per project.
          </p>
          <div className="lp-swap">
            <div className="lp-old">
              <h3>😩 Before</h3>
              <ul>
                <li>A newsletter platform, priced by how many contacts you store</li>
                <li>An email API for the emails your app sends</li>
                <li>A shared-inbox or help-desk tool for support@</li>
                <li>Forwarding rules into somebody's personal mailbox</li>
                <li>Four logins, four bills, and contacts that never match</li>
              </ul>
            </div>
            <div className="lp-old lp-new">
              <h3>🐑 With Mailsheep</h3>
              <ul>
                <li>Newsletter, forms and automations, priced by emails sent</li>
                <li>A Resend-compatible API on the same domain and the same contacts</li>
                <li>Real inboxes your team reads and answers from</li>
                <li>One overview of unread mail across every project</li>
                <li>One login, one bill, one list of who you talk to</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec" id="features">
        <div className="lp-wrap">
          <h2>Everything a small team's email needs</h2>
          <p className="lp-lead">
            Built by one founder for his own products, then opened to everyone.
          </p>
          <div className="lb">
            <div className="lb-cell lb-3">
              <h3>📰 Grow a list people asked to be on</h3>
              <p>
                A signup form on your site or a hosted page. Each person confirms by email before
                joining, so your mail keeps landing in the inbox.
              </p>
              <SignupVisual />
            </div>
            <div className="lb-cell lb-3 lb-tall">
              <h3>⚡ Welcome series on a canvas</h3>
              <p>
                Emails, waits and conditions laid out as a tree. Nudge the people who did not open,
                tag the ones who did.
              </p>
              <FlowVisual />
            </div>
            <div className="lb-cell lb-3">
              <h3>📬 Real inboxes for every project</h3>
              <p>
                hello@, support@ and sales@ on your own domain. Read and answer from one place, with
                one overview of what needs you across all your projects.
              </p>
              <div className="lb-tags">
                <span>hello@acme.com</span>
                <span>support@acme.com</span>
                <span>sales@side.dev</span>
                <span>news@side.dev</span>
              </div>
            </div>
            <div className="lb-cell lb-4">
              <h3>🤖 Hand the routine to your AI assistant</h3>
              <p>
                A built-in MCP server: Claude, ChatGPT or your own agent reads the inboxes, drafts
                replies and prepares campaigns. You decide what it may send.
              </p>
              <AgentVisual />
            </div>
            <div className="lb-cell lb-2 lb-dark">
              <h3>🔓 Open source</h3>
              <p>
                The same code runs on your own server, with your own Amazon SES account. Take it,
                tweak it, nail it.
              </p>
              <a className="lp-btn lp-btn-light" href={REPO}>
                Read the code
              </a>
            </div>
            <div className="lb-cell lb-2">
              <h3>🔌 Product email</h3>
              <p>
                A Resend-compatible API and webhooks. If your app already talks to Resend, change
                the address and the key.
              </p>
            </div>
            <div className="lb-cell lb-2">
              <h3>🌍 A public newsletter site</h3>
              <p>
                Every issue you publish gets a page, with RSS, a sitemap and share images. See{" "}
                <a href={NEWSLETTER_PATH}>AI Caramba</a>.
              </p>
            </div>
            <div className="lb-cell lb-2">
              <h3>🧹 A list that stays clean</h3>
              <p>
                Imports are checked for typos and dead addresses, bounces are kept out, and readers
                who stopped opening are asked whether they want to stay.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec lp-tint lp-agents">
        <div className="lp-wrap">
          <p>
            🤖 Everything you can do here, your AI agent can do too.{" "}
            <a href={`${REPO}#readme`}>See how</a>
          </p>
          <div className="lp-chips">
            {AGENTS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap">
          <h2>🚀 Sending in an afternoon</h2>
          <p className="lp-lead">No sales call, no onboarding project.</p>
          <div className="lv-steps" style={{ marginTop: 0 }}>
            <div className="lv-step">
              <i>1</i>
              <h3>Add your domain</h3>
              <p>
                You get the DNS records to copy. Mailsheep checks them and tells you when mail will
                land.
              </p>
            </div>
            <div className="lv-step">
              <i>2</i>
              <h3>Create your inboxes</h3>
              <p>
                hello@, support@, sales@: as many as you need, shared with your team or kept to
                yourself.
              </p>
            </div>
            <div className="lv-step">
              <i>3</i>
              <h3>Bring your list and send</h3>
              <p>
                Import a CSV, put a form on your site, or point your app at the API. Then write the
                first issue.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap lp-two">
          <div>
            <h2>🔌 Already using Resend? Point it here</h2>
            <p style={{ color: "var(--lp-muted)" }}>
              The email API accepts the same requests as Resend's and answers in the same shape, so
              moving an app over is a new address and a new key. Bounces and complaints are recorded
              for you, and every email is listed in the dashboard.
            </p>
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
          <h2>📦 We move you in</h2>
          <p className="lp-lead">
            Switching tools is the part everyone dreads, so we do it with you: your contacts, your
            forms, your welcome series and your sending domain, moved and checked before you send a
            single email from here.
          </p>
          <MigrationVisual />
          <div className="lv-steps">
            <div className="lv-step">
              <i>1</i>
              <h3>Tell us what you use</h3>
              <p>
                Export your list from your current tool, or give us read access. We check what can
                come over as it is.
              </p>
            </div>
            <div className="lv-step">
              <i>2</i>
              <h3>We rebuild it here</h3>
              <p>
                Contacts with their fields, unsubscribes and bounces kept out, forms and automations
                recreated, DNS records prepared for you to add.
              </p>
            </div>
            <div className="lv-step">
              <i>3</i>
              <h3>You check, then switch</h3>
              <p>
                You get a test send and a short report of what moved. Your old tool stays live until
                you say go.
              </p>
            </div>
          </div>
          <p className="lp-note">
            <a className="lp-btn lp-btn-ghost" href={migrationHref}>
              Ask for a migration
            </a>
          </p>
        </div>
      </section>

      <section className="lp-sec" id="pricing">
        <div className="lp-wrap">
          <h2>💸 Priced by emails sent</h2>
          <p className="lp-lead">
            Most newsletter tools charge for every subscriber you store. Storing a contact costs
            almost nothing; sending is what costs. So that is what the price follows.
          </p>
          <Pricing startHref={startHref} accessRequests={accessRequests} />
        </div>
      </section>

      <section className="lp-sec lp-faq">
        <div className="lp-wrap">
          <h2>💬 Questions</h2>
          {FAQ.filter((item) => reviewed || item.q !== REVIEW_QUESTION).map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-sec lp-end lp-tint">
        <div className="lp-wrap">
          <h2>Give every project a proper inbox and a newsletter</h2>
          <p>
            Start on the smallest plan and move up when you send more. Or take the code and run it
            yourself.
          </p>
          <div className="lp-cta">
            <a className="lp-btn lp-btn-main" href={startHref}>
              {startLabel}
            </a>
            <a className="lp-btn lp-btn-ghost" href={REPO}>
              Read the code
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
