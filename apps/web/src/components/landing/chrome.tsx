import { useTranslations } from "next-intl";
import { LanguageSwitch } from "./language-switch";

/**
 * The header and footer shared by the public pages (home, /open, /help),
 * with their styles. The pages wrap themselves in `.lp` and include
 * LANDING_CSS first: these rules build on its variables.
 */
export const REPO = "https://github.com/lmoncany/mailsheep.app";
export const AUTHOR_URL = "https://lomonventures.com";
export const AUTHOR_PHOTO = "/loic-moncany.jpg";
export const NEWSLETTER_PATH = "/n/aicaramba";
export const CONTACT_EMAIL = "hello@lomonventures.com";

export const CHROME_CSS = `
.lc-foot{border-top:1px solid var(--lp-line);padding:56px 0 28px;font-size:15px}
.lc-foot-grid{display:grid;gap:36px;grid-template-columns:1.6fr repeat(3,1fr)}
.lc-foot img{height:26px;display:block;margin-bottom:14px}
.lc-foot p{color:var(--lp-muted);margin:0 0 16px;max-width:40ch}
.lc-foot h4{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--lp-muted);font-weight:500;margin:0 0 14px}
.lc-foot ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.lc-foot ul a{text-decoration:none;color:#3f3f46}
.lc-foot ul a:hover{color:var(--lp-fg);text-decoration:underline}
.lc-by{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--lp-line);background:var(--lp-card);border-radius:999px;padding:6px 14px 6px 6px;text-decoration:none;color:var(--lp-muted);box-shadow:0 1px 2px rgba(24,24,27,.06);transition:transform .15s ease,box-shadow .15s ease}
.lc-by:hover{transform:translateY(-1px);box-shadow:0 6px 16px -8px rgba(24,24,27,.3)}
.lc-by b{color:var(--lp-fg);font-weight:600}
.lc-foot .lc-by img.lc-face{width:28px;height:28px;border-radius:50%;object-fit:cover;margin:0;display:block}
.lc-legal{margin-top:44px;padding-top:20px;border-top:1px solid var(--lp-line);color:var(--lp-muted);font-size:13px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap}
.lc-lang{display:inline-flex;gap:2px;border:1px solid var(--lp-line);background:var(--lp-card);border-radius:999px;padding:3px}
.lc-lang button{border:0;background:none;color:var(--lp-muted);font:inherit;font-size:12px;font-weight:600;line-height:1;padding:6px 9px;border-radius:999px;cursor:pointer}
.lc-lang button:hover{color:var(--lp-fg)}
.lc-lang button[aria-pressed=true]{background:var(--lp-fg);color:#fff}
@media (max-width:760px){.lc-foot-grid{grid-template-columns:1fr 1fr}.lc-foot-grid>div:first-child{grid-column:1/-1}}
`;

export function SiteHeader({
  startHref,
  startLabel,
  home = "",
}: {
  startHref: string;
  startLabel: string;
  /** "" on the home page (plain anchors), "/" elsewhere. */
  home?: string;
}) {
  const t = useTranslations("landing.chrome");
  return (
    <div className="lp-wrap">
      <header className="lp-head">
        <a href="/">
          {/* biome-ignore lint/performance/noImgElement: static SVG logo, nothing for next/image to optimize */}
          <img src="/logo/mailsheep-wordmark-light.svg" alt="Mailsheep" />
        </a>
        <nav className="lp-nav">
          <a className="lp-hide" href={`${home}#features`}>
            {t("features")}
          </a>
          <a className="lp-hide" href={`${home}#pricing`}>
            {t("pricing")}
          </a>
          <a className="lp-hide" href="/open">
            {t("open")}
          </a>
          <a className="lp-hide" href="/help">
            {t("help")}
          </a>
          <LanguageSwitch label={t("language")} />
          <a href="/login">{t("login")}</a>
          <a className="lp-btn lp-btn-main" href={startHref}>
            {startLabel}
          </a>
        </nav>
      </header>
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations("landing.chrome");
  return (
    <footer className="lc-foot">
      <div className="lp-wrap">
        <div className="lc-foot-grid">
          <div>
            {/* biome-ignore lint/performance/noImgElement: static SVG logo, nothing for next/image to optimize */}
            <img src="/logo/mailsheep-wordmark-light.svg" alt="Mailsheep" />
            <p>{t("tagline")}</p>
            <a className="lc-by" href={AUTHOR_URL} target="_blank" rel="noopener">
              {/* biome-ignore lint/performance/noImgElement: a 28px portrait, nothing for next/image to optimize */}
              <img className="lc-face" src={AUTHOR_PHOTO} alt="" width={28} height={28} />
              <span>{t.rich("by", { b: (chunks) => <b>{chunks}</b> })}</span>
            </a>
          </div>
          <div>
            <h4>{t("product")}</h4>
            <ul>
              <li>
                <a href="/#pricing">{t("pricing")}</a>
              </li>
              <li>
                <a href="/#migration">{t("migration")}</a>
              </li>
              <li>
                <a href="/open">{t("openNumbers")}</a>
              </li>
              <li>
                <a href="/help">{t("help")}</a>
              </li>
              <li>
                <a href={`${REPO}#readme`}>{t("apiMcp")}</a>
              </li>
              <li>
                <a href={`${REPO}/tree/main/deploy/coolify`}>{t("selfHosting")}</a>
              </li>
              <li>
                <a href={REPO}>{t("openSource")}</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>{t("newsletter")}</h4>
            <ul>
              <li>
                <a href={NEWSLETTER_PATH}>AI Caramba</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>{t("contact")}</h4>
            <ul>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="lc-legal">
          <span>{t("legal")}</span>
          <span>{t("notAffiliated")}</span>
        </div>
      </div>
    </footer>
  );
}
