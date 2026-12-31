import { useTranslations } from "next-intl";

/**
 * The landing page's pictures: small animated mock-ups of the product, drawn
 * in HTML and CSS so they stay sharp, weigh nothing and show no real data.
 * Animations stop for visitors who ask for reduced motion.
 */

export const VISUALS_CSS = `
.lv-win{background:#fff;border:1px solid var(--lp-line);border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(24,24,27,.05),0 30px 60px -30px rgba(24,24,27,.22);text-align:left;font-size:13px}
.lv-bar{display:flex;gap:6px;padding:10px 12px;border-bottom:1px solid var(--lp-line);align-items:center}
.lv-bar i{width:10px;height:10px;border-radius:50%;background:#dcdad4;display:block}
.lv-bar span{margin-left:10px;color:var(--lp-muted);font-size:12px}
.lv-body{padding:16px}
.lv-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.lv-team{border:1px solid var(--lp-line);border-radius:10px;padding:10px 12px}
.lv-team b{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px}
.lv-team b em{font-style:normal;color:var(--lp-accent);font-size:12px}
.lv-team div{display:flex;justify-content:space-between;color:var(--lp-muted);padding:2px 0}
.lv-team div u{text-decoration:none;color:var(--lp-fg);font-weight:600}
.lv-mail{display:flex;gap:10px;align-items:center;border-top:1px solid var(--lp-line);padding:9px 0;opacity:0;transform:translateY(8px);animation:lv-in .5s ease forwards}
.lv-mail:nth-of-type(1){animation-delay:.4s}.lv-mail:nth-of-type(2){animation-delay:1.1s}.lv-mail:nth-of-type(3){animation-delay:1.8s}.lv-mail:nth-of-type(4){animation-delay:2.5s}
.lv-av{width:26px;height:26px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:11px;font-weight:700;color:#18181b}
.lv-mail p{margin:0;min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--lp-muted)}
.lv-mail p b{color:var(--lp-fg);font-weight:600;margin-right:6px}
.lv-tag{font-size:10px;padding:1px 7px;border-radius:999px;border:1px solid var(--lp-accent);color:var(--lp-accent);flex:none}
@keyframes lv-in{to{opacity:1;transform:none}}

.lv-flow{display:flex;flex-direction:column;align-items:center;padding:22px 12px;background-image:radial-gradient(var(--lp-line) 1px,transparent 1px);background-size:16px 16px}
.lv-node{width:190px;border:1px solid var(--lp-line);border-left-width:4px;border-radius:9px;background:#fff;padding:8px 10px;box-shadow:0 1px 2px rgba(24,24,27,.06);opacity:0;animation:lv-in .45s ease forwards}
.lv-node small{display:block;font-size:10px;letter-spacing:.06em;text-transform:uppercase}
.lv-link{width:2px;height:16px;background:var(--lp-line);position:relative;overflow:hidden}
.lv-link:after{content:"";position:absolute;left:0;top:-16px;width:2px;height:16px;background:var(--lp-accent);animation:lv-run 2.4s linear infinite}
@keyframes lv-run{to{top:16px}}
.lv-split{display:flex;gap:14px;border-top:2px solid var(--lp-line);padding-top:0}
.lv-split>div{display:flex;flex-direction:column;align-items:center}
.lv-pill{background:#fff;font-size:10px;font-weight:700;padding:1px 9px;border-radius:999px;border:1px solid;margin:0 0 0}
.lv-split .lv-node{width:150px}

.lv-form{display:grid;gap:10px}
.lv-input{border:1px solid var(--lp-line);border-radius:8px;padding:9px 11px;color:var(--lp-fg);overflow:hidden;white-space:nowrap;width:0;animation:lv-type 2.2s steps(22) .6s forwards;border-right:2px solid var(--lp-accent)}
@keyframes lv-type{to{width:100%}}
.lv-submit{background:var(--lp-fg);color:#fff;border-radius:8px;padding:9px;text-align:center;font-weight:700}
.lv-toast{border:1px solid var(--lp-accent);color:var(--lp-accent);border-radius:8px;padding:9px 11px;opacity:0;animation:lv-in .5s ease 3.1s forwards}
.lv-count{display:flex;justify-content:space-between;color:var(--lp-muted);border-top:1px solid var(--lp-line);padding-top:10px}
.lv-count b{color:var(--lp-fg);font-variant-numeric:tabular-nums}
.lv-count b:after{content:"1,284"}
.lv-count b:lang(fr):after{content:"1 284"}
.lv-count b:after{animation:lv-tick .1s steps(1) 3.6s forwards}
.lv-count b:lang(fr):after{animation-name:lv-tick-fr}
@keyframes lv-tick{to{content:"1,285"}}
@keyframes lv-tick-fr{to{content:"1 285"}}

.lv-chat{display:grid;gap:10px}
.lv-msg{max-width:88%;padding:9px 12px;border-radius:12px;opacity:0;animation:lv-in .5s ease forwards;line-height:1.45}
.lv-me{justify-self:end;background:#f1f0ec}
.lv-ai{background:#ecfdf3;border:1px solid #bbf7d0}
.lv-msg:nth-child(1){animation-delay:.3s}.lv-msg:nth-child(2){animation-delay:1.4s}.lv-msg:nth-child(3){animation-delay:2.6s}.lv-msg:nth-child(4){animation-delay:3.8s}
.lv-tool{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--lp-muted);opacity:0;animation:lv-in .4s ease forwards}

.lv-move{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center}
.lv-chip{background:#fff;border:1px solid var(--lp-line);border-radius:999px;padding:6px 12px;font-size:13px;color:var(--lp-muted);animation:lv-float 4s ease-in-out infinite}
.lv-chip:nth-child(2n){animation-delay:-1.3s}.lv-chip:nth-child(3n){animation-delay:-2.6s}
@keyframes lv-float{50%{transform:translateY(-5px)}}
.lv-arrow{font-size:22px;color:var(--lp-accent);animation:lv-nudge 1.6s ease-in-out infinite}
@keyframes lv-nudge{50%{transform:translateX(6px)}}
.lv-dest{background:#ecfdf3;border:1px solid var(--lp-accent);border-radius:12px;padding:10px 16px;font-weight:700}
.lv-steps{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:26px}
.lv-step{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:14px;padding:20px}
.lv-step i{font-style:normal;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--lp-accent);color:#fff;font-weight:800;margin-bottom:10px}
.lv-step h3{margin:0 0 6px;font-size:16px}
.lv-step p{margin:0;color:var(--lp-muted);font-size:14px}
@media (prefers-reduced-motion:reduce){.lp *{animation:none !important}.lv-mail,.lv-node,.lv-msg,.lv-tool,.lv-toast{opacity:1;transform:none}.lv-input{width:100%}}
@media (max-width:480px){.lv-cols{grid-template-columns:1fr}.lv-split .lv-node{width:128px}}
`;

function Win({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="lv-win" aria-hidden="true">
      <div className="lv-bar">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

const MAIL = [
  {
    who: "Ada Lovelace",
    what: "mail1",
    box: "sales@",
    color: "#fbbf24",
    known: true,
  },
  {
    who: "Grace Hopper",
    what: "mail2",
    box: "hello@",
    color: "#60a5fa",
    known: false,
  },
  {
    who: "Linus T.",
    what: "mail3",
    box: "support@",
    color: "#f472b6",
    known: true,
  },
  {
    who: "Margaret H.",
    what: "mail4",
    box: "news@",
    color: "#a78bfa",
    known: false,
  },
] as const;

/** Hero: the overview across projects, with new mail arriving. */
export function OverviewVisual() {
  const t = useTranslations("landing.visuals");
  return (
    <Win title={t("overviewTitle")}>
      <div className="lv-body">
        <div className="lv-cols">
          <div className="lv-team">
            <b>
              Acme <em>{t("unread", { count: 4 })}</em>
            </b>
            <div>
              hello@acme.com <u>2</u>
            </div>
            <div>
              support@acme.com <u>2</u>
            </div>
          </div>
          <div className="lv-team">
            <b>
              {t("sideProject")} <em>{t("unread", { count: 3 })}</em>
            </b>
            <div>
              sales@side.dev <u>1</u>
            </div>
            <div>
              news@side.dev <u>2</u>
            </div>
          </div>
        </div>
        {MAIL.map((mail) => (
          <div className="lv-mail" key={mail.who}>
            <span className="lv-av" style={{ background: mail.color }}>
              {mail.who[0]}
            </span>
            <p>
              <b>{mail.who}</b>
              {t(mail.what)}
            </p>
            {mail.known ? <span className="lv-tag">{t("known")}</span> : null}
          </div>
        ))}
      </div>
    </Win>
  );
}

const node = (color: string, kind: string, text: string, delay: number) => (
  <div className="lv-node" style={{ borderLeftColor: color, animationDelay: `${delay}s` }}>
    <small style={{ color }}>{kind}</small>
    {text}
  </div>
);

/** The automation canvas: a welcome series with a branch. */
export function FlowVisual() {
  const t = useTranslations("landing.visuals");
  return (
    <Win title={t("flowTitle")}>
      <div className="lv-flow">
        {node("#64748b", t("trigger"), t("triggerText"), 0.2)}
        <div className="lv-link" />
        {node("#3b82f6", t("email"), t("welcome"), 0.7)}
        <div className="lv-link" />
        {node("#a855f7", t("wait"), t("waitText"), 1.2)}
        <div className="lv-link" />
        {node("#f59e0b", t("condition"), t("conditionText"), 1.7)}
        <div className="lv-link" />
        <div className="lv-split">
          <div>
            <div className="lv-link" style={{ height: 10 }} />
            <span className="lv-pill" style={{ color: "#10b981" }}>
              {t("yes")}
            </span>
            <div className="lv-link" />
            {node("#10b981", t("action"), t("actionText"), 2.3)}
          </div>
          <div>
            <div className="lv-link" style={{ height: 10 }} />
            <span className="lv-pill" style={{ color: "#ef4444" }}>
              {t("no")}
            </span>
            <div className="lv-link" />
            {node("#3b82f6", t("email"), t("nudge"), 2.6)}
          </div>
        </div>
      </div>
    </Win>
  );
}

/** A signup form filling itself in, then the list growing by one. */
export function SignupVisual() {
  const t = useTranslations("landing.visuals");
  return (
    <Win title={t("site")}>
      <div className="lv-body lv-form">
        <strong style={{ fontSize: 16 }}>{t("subscribeTitle")}</strong>
        <div className="lv-input">ada@example.com</div>
        <div className="lv-submit">{t("subscribe")}</div>
        <div className="lv-toast">{t("toast")}</div>
        <div className="lv-count">
          {t("confirmed")} <b />
        </div>
      </div>
    </Win>
  );
}

/** An assistant working through the MCP server. */
export function AgentVisual() {
  const t = useTranslations("landing.visuals");
  return (
    <Win title={t("agentTitle")}>
      <div className="lv-body lv-chat">
        <div className="lv-msg lv-me">{t("ask1")}</div>
        <div className="lv-tool" style={{ animationDelay: "1s" }}>
          {t("tool1")}
        </div>
        <div className="lv-msg lv-ai" style={{ animationDelay: "1.6s" }}>
          {t("reply1")}
        </div>
        <div className="lv-msg lv-me" style={{ animationDelay: "2.8s" }}>
          {t("ask2")}
        </div>
        <div className="lv-tool" style={{ animationDelay: "3.5s" }}>
          → create_draft · sales@
        </div>
        <div className="lv-msg lv-ai" style={{ animationDelay: "4s" }}>
          {t("reply2")}
        </div>
      </div>
    </Win>
  );
}

const SOURCES = [
  "Mailchimp",
  "beehiiv",
  "Substack",
  "Kit",
  "Brevo",
  "MailerLite",
  "Ghost",
  "Resend",
];

/** Where people move from, and where they land. */
export function MigrationVisual() {
  return (
    <div className="lv-move" aria-hidden="true">
      {SOURCES.map((name) => (
        <span className="lv-chip" key={name}>
          {name}
        </span>
      ))}
      <span className="lv-arrow">→</span>
      <span className="lv-dest">Mailsheep</span>
    </div>
  );
}
