import { Pricing } from "./pricing";
import {
  AgentVisual,
  FlowVisual,
  MigrationVisual,
  OverviewVisual,
  SignupVisual,
  VISUALS_CSS,
} from "./visuals";

const REPO = "https://github.com/lmoncany/mailsheep.ai";

const FEATURES = [
  {
    title: "Real inboxes",
    text: "hello@, support@ and sales@ on your own domain. Read and answer from one place, for every project, with a single overview of what needs you.",
  },
  {
    title: "Newsletters",
    text: "Signup forms with confirmed opt-in, an editor, scheduling, a public page for every issue with RSS, and cleanup of readers who stopped opening.",
  },
  {
    title: "Automations",
    text: "Welcome series on a canvas: emails, waits, conditions (opened the last one?) and actions (add to a topic, set a property).",
  },
  {
    title: "Product email",
    text: "A Resend-compatible API and webhooks. If your app already talks to Resend, change the base URL and the key.",
  },
  {
    title: "Built for AI agents",
    text: "A built-in MCP server: your assistant can read mail, draft replies and prepare campaigns, with the permissions you give it.",
  },
  {
    title: "Open source",
    text: "The same code runs on your own server with your own Amazon SES account, for the price of the emails.",
  },
];

const REVIEW_QUESTION = "Can I send as soon as I sign up?";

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

const CSS = `
.lp{--lp-bg:#0b0b0c;--lp-card:#141416;--lp-line:#26262a;--lp-fg:#f4f4f5;--lp-muted:#a1a1aa;--lp-accent:#4ade80;background:var(--lp-bg);color:var(--lp-fg);min-height:100vh;font-size:16px;line-height:1.6}
.lp a{color:inherit}
.lp-wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.lp-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 0}
.lp-head img{height:26px;display:block}
.lp-nav{display:flex;gap:18px;align-items:center;font-size:14px}
.lp-nav a{text-decoration:none;color:var(--lp-muted)}
.lp-nav a:hover{color:var(--lp-fg)}
.lp-btn{display:inline-block;white-space:nowrap;padding:11px 18px;border-radius:10px;font-weight:600;font-size:15px;text-decoration:none;text-align:center;border:1px solid transparent}
.lp-btn-main{background:var(--lp-fg);color:#0b0b0c !important}
.lp-btn-ghost{border-color:var(--lp-line);color:var(--lp-fg) !important}
.lp-hero{padding:72px 0 56px;text-align:center}
.lp-hero h1{font-size:clamp(34px,6vw,60px);line-height:1.06;letter-spacing:-0.03em;margin:0 auto 20px;max-width:15ch}
.lp-hero p{color:var(--lp-muted);font-size:clamp(17px,2.2vw,20px);max-width:60ch;margin:0 auto 30px}
.lp-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.lp-hero p.lp-instead{margin:34px auto 0;font-size:14px}
.lp-shot{max-width:760px;margin:44px auto 0}
.lp-row{display:grid;gap:32px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:center;margin-top:44px}
.lp-row h3{font-size:22px;letter-spacing:-0.01em;margin:0 0 10px}
.lp-row p{color:var(--lp-muted);margin:0;max-width:46ch}
@media (min-width:700px){.lp-row-flip>div:first-child{order:2}}
.lp-sec{padding:56px 0;border-top:1px solid var(--lp-line)}
.lp-sec h2{font-size:clamp(26px,4vw,36px);letter-spacing:-0.02em;line-height:1.15;margin:0 0 10px}
.lp-sec>.lp-wrap>p.lp-lead{color:var(--lp-muted);max-width:62ch;margin:0 0 30px}
.lp-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}
.lp-card{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:14px;padding:22px}
.lp-card h3{margin:0 0 8px;font-size:17px}
.lp-card p{margin:0;color:var(--lp-muted);font-size:15px}
.lp-code{background:#09090a;border:1px solid var(--lp-line);border-radius:12px;padding:18px;overflow:auto;font-size:13px;line-height:1.7;color:#d4d4d8;margin:0}
.lp-code b{color:var(--lp-accent);font-weight:500}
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
.lp-foot{padding:36px 0 48px;border-top:1px solid var(--lp-line);color:var(--lp-muted);font-size:14px;display:flex;gap:16px;justify-content:space-between;flex-wrap:wrap}
@media (max-width:560px){.lp-nav a.lp-hide{display:none}.lp-hero{padding:44px 0 40px}}
`;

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
}: {
  signupOpen: boolean;
  /** This instance's public API address, shown in the example. */
  apiUrl: string;
  /** Whether new accounts wait for an operator's approval before sending. */
  reviewed: boolean;
  /** Where "Ask for a migration" leads: a mailto: link or a page. */
  migrationHref: string;
}) {
  const startHref = signupOpen ? "/signup" : REPO;
  const startLabel = signupOpen ? "Start sending" : "Get the code";
  return (
    <div className="lp">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a constant stylesheet written above, no input */}
      <style dangerouslySetInnerHTML={{ __html: CSS + VISUALS_CSS }} />
      <div className="lp-wrap">
        <header className="lp-head">
          {/* biome-ignore lint/performance/noImgElement: static SVG logo, nothing for next/image to optimize */}
          <img src="/logo/mailsheep-wordmark.svg" alt="Mailsheep" />
          <nav className="lp-nav">
            <a className="lp-hide" href="#features">
              Features
            </a>
            <a className="lp-hide" href="#migration">
              Migration
            </a>
            <a className="lp-hide" href="#pricing">
              Pricing
            </a>
            <a className="lp-hide" href={REPO}>
              GitHub
            </a>
            <a href="/login">Log in</a>
            <a className="lp-btn lp-btn-main" href={startHref}>
              {startLabel}
            </a>
          </nav>
        </header>

        <section className="lp-hero">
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
          <p className="lp-instead">
            One tool where you used to need a newsletter platform, an email API and a shared
            mailbox.
          </p>
          <div className="lp-shot">
            <OverviewVisual />
          </div>
        </section>
      </div>

      <section className="lp-sec" id="features">
        <div className="lp-wrap">
          <h2>Everything a small team's email needs</h2>
          <p className="lp-lead">
            Built by one founder for his own products, then opened to everyone.
          </p>
          <div className="lp-row">
            <div>
              <h3>Grow a list people asked to be on</h3>
              <p>
                Put a signup form on your site, or use the hosted page. Each person confirms by
                email before joining, so the list stays clean and your mail keeps landing in the
                inbox.
              </p>
            </div>
            <SignupVisual />
          </div>
          <div className="lp-row lp-row-flip">
            <div>
              <h3>Welcome series on a canvas</h3>
              <p>
                Lay out emails, waits and conditions as a tree. Send a nudge to people who did not
                open, tag the ones who did. The series stops by itself for anyone who unsubscribes.
              </p>
            </div>
            <FlowVisual />
          </div>
          <div className="lp-row">
            <div>
              <h3>Hand the routine to your AI assistant</h3>
              <p>
                Connect Claude, ChatGPT or your own agent through the built-in MCP server. It can
                read the inboxes, draft replies and prepare campaigns. You decide what it may send.
              </p>
            </div>
            <AgentVisual />
          </div>
          <div className="lp-grid" style={{ marginTop: 44 }}>
            {FEATURES.map((feature) => (
              <div className="lp-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-wrap lp-two">
          <div>
            <h2>Already using Resend? Point it here</h2>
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
          <h2>We move you in</h2>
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
          <h2>Priced by emails sent</h2>
          <p className="lp-lead">
            Most newsletter tools charge for every subscriber you store. Storing a contact costs
            almost nothing; sending is what costs. So that is what the price follows.
          </p>
          <Pricing startHref={startHref} />
        </div>
      </section>

      <section className="lp-sec lp-faq">
        <div className="lp-wrap">
          <h2>Questions</h2>
          {FAQ.filter((item) => reviewed || item.q !== REVIEW_QUESTION).map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="lp-wrap">
        <footer className="lp-foot">
          <span>
            Mailsheep is open source (AGPL-3.0), a fork of MillionSend. Not affiliated with the
            MillionSend project.
          </span>
          <span>
            <a href={REPO}>Source code</a> · <a href="/login">Log in</a>
          </span>
        </footer>
      </div>
    </div>
  );
}
