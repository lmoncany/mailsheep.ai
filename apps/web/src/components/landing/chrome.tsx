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
  return (
    <div className="lp-wrap">
      <header className="lp-head">
        <a href="/">
          {/* biome-ignore lint/performance/noImgElement: static SVG logo, nothing for next/image to optimize */}
          <img src="/logo/mailsheep-wordmark-light.svg" alt="Mailsheep" />
        </a>
        <nav className="lp-nav">
          <a className="lp-hide" href={`${home}#features`}>
            Features
          </a>
          <a className="lp-hide" href={`${home}#pricing`}>
            Pricing
          </a>
          <a className="lp-hide" href="/open">
            Open
          </a>
          <a className="lp-hide" href="/help">
            Help
          </a>
          <a href="/login">Log in</a>
          <a className="lp-btn lp-btn-main" href={startHref}>
            {startLabel}
          </a>
        </nav>
      </header>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="lc-foot">
      <div className="lp-wrap">
        <div className="lc-foot-grid">
          <div>
            {/* biome-ignore lint/performance/noImgElement: static SVG logo, nothing for next/image to optimize */}
            <img src="/logo/mailsheep-wordmark-light.svg" alt="Mailsheep" />
            <p>Inboxes, newsletters and product email in one place. Open source.</p>
            <a className="lc-by" href={AUTHOR_URL} target="_blank" rel="noopener">
              {/* biome-ignore lint/performance/noImgElement: a 28px portrait, nothing for next/image to optimize */}
              <img className="lc-face" src={AUTHOR_PHOTO} alt="" width={28} height={28} />
              <span>
                By <b>Loïc Moncany</b> ↗
              </span>
            </a>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li>
                <a href="/#pricing">Pricing</a>
              </li>
              <li>
                <a href="/#migration">Migration</a>
              </li>
              <li>
                <a href="/open">Open numbers</a>
              </li>
              <li>
                <a href="/help">Help</a>
              </li>
              <li>
                <a href={`${REPO}#readme`}>API and MCP</a>
              </li>
              <li>
                <a href={`${REPO}/tree/main/deploy/coolify`}>Self-hosting</a>
              </li>
              <li>
                <a href={REPO}>Open source</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Newsletter</h4>
            <ul>
              <li>
                <a href={NEWSLETTER_PATH}>AI Caramba</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="lc-legal">
          <span>© 2026 Lomon Ventures. Open source under AGPL-3.0, a fork of MillionSend.</span>
          <span>Not affiliated with MillionSend, MailCheap or Marc Lou.</span>
        </div>
      </div>
    </footer>
  );
}
