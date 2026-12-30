/**
 * Styles of the access-request form. Apart from the component because the
 * landing page, a server component, cannot read a constant out of a client
 * module. Builds on LANDING_CSS's variables.
 */
export const REQUEST_CSS = `
.lp-plan button.lp-btn{background:none;font-family:inherit;cursor:pointer}
.lp-plan button.lp-btn:hover{background:var(--lp-soft)}
.lr{border:1px solid var(--lp-line);border-radius:20px;padding:0;margin:auto;width:min(480px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:var(--lp-card);color:var(--lp-fg);box-shadow:0 40px 90px -30px rgba(24,24,27,.5)}
.lr::backdrop{background:rgba(24,24,27,.45);backdrop-filter:blur(3px)}
.lr[open]{animation:lr-pop .28s cubic-bezier(.2,1.3,.4,1)}
.lr-in{padding:26px;position:relative}
.lr h3{font-family:var(--lp-serif);font-weight:500;font-size:28px;letter-spacing:-0.02em;line-height:1.15;margin:0 40px 6px 0}
.lr p{margin:0 0 18px;color:var(--lp-muted);font-size:15px}
.lr form{display:grid;gap:14px}
.lr form>div:empty{display:none}
.lr label{display:grid;gap:6px;font-size:14px;font-weight:600}
.lr input,.lr select,.lr textarea{font:inherit;font-weight:400;font-size:16px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--lp-line);background:#fff;color:var(--lp-fg)}
.lr textarea{resize:vertical;min-height:76px}
.lr input:focus,.lr select:focus,.lr textarea:focus{outline:2px solid var(--lp-accent);outline-offset:1px}
.lr-pair{display:grid;gap:14px;grid-template-columns:1fr 1fr}
.lr .lp-btn{font-family:inherit;cursor:pointer}
.lr .lp-btn:disabled{opacity:.6;cursor:default}
.lr p.lr-err{margin:0;color:#b91c1c;font-size:14px}
.lr .lr-x{position:absolute;top:18px;right:18px;width:34px;height:34px;border-radius:50%;border:1px solid var(--lp-line);background:var(--lp-card);color:var(--lp-muted);font-size:18px;line-height:1;cursor:pointer}
.lr .lr-x:hover{background:var(--lp-soft);color:var(--lp-fg)}
.lr-trap{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.lr-done{text-align:center;padding:14px 0 4px}
.lr-done h3{margin:0 0 8px}
.lr-sheep{font-size:54px;line-height:1.2;display:inline-block;animation:lr-hop .7s ease 2}
@keyframes lr-pop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
@keyframes lr-hop{0%,100%{transform:none}40%{transform:translateY(-14px) rotate(-6deg)}}
@media (max-width:440px){.lr-in{padding:20px}.lr-pair{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.lr[open],.lr-sheep{animation:none}}
`;
