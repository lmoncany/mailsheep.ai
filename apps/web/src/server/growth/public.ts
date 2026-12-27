import { env, isCloudDeployment } from "@millionsend/config";
import { deriveUnsubscribeKey, escapeHtml, type GrowthDeps } from "@millionsend/core";
import { getDb } from "@millionsend/db";
import { appBaseUrl } from "@/lib/api-base-url";
import { getKeyring } from "../keyring";
import { enqueueEmailSend } from "../queue";

/** What a public signup needs to send its confirmation email. */
export function growthDeps(): GrowthDeps {
  return {
    db: getDb(),
    keyring: getKeyring(),
    isCloud: isCloudDeployment(),
    enqueueEmailSend: (emailId) => enqueueEmailSend(emailId),
    appBaseUrl: appBaseUrl(),
  };
}

/** The key keep-me links are signed with; null on an instance without a master key. */
export function keepKey(): Buffer | null {
  if (!env.MASTER_ENCRYPTION_KEY) return null;
  return deriveUnsubscribeKey(Buffer.from(env.MASTER_ENCRYPTION_KEY, "base64"));
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STYLE = `*{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;background:#f6f5f2;line-height:1.55}
main{max-width:560px;margin:0 auto;padding:48px 20px}
.card{background:#fff;border-radius:14px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.05)}
h1{font-size:24px;line-height:1.25;margin:0 0 10px}p{margin:0 0 16px;color:#444}
label{display:block;font-size:13px;font-weight:600;margin:0 0 6px}
input[type=email],input[type=text]{width:100%;padding:12px 14px;font-size:16px;border:1px solid #d6d3cc;border-radius:9px;margin:0 0 14px;background:#fff;color:#1a1a1a}
input:focus{outline:2px solid #1a1a1a;outline-offset:1px}
button,.btn{display:inline-block;width:100%;padding:13px 18px;font-size:16px;font-weight:600;color:#fff;background:#1a1a1a;border:0;border-radius:9px;cursor:pointer;text-align:center;text-decoration:none}
.hp{position:absolute;left:-9999px;height:0;width:0;overflow:hidden}
.muted{font-size:13px;color:#777;margin:18px 0 0;text-align:center}.muted a{color:#777}
.error{color:#b42318;font-size:14px;margin:0 0 12px}
header.site{max-width:720px;margin:0 auto;padding:40px 20px 0}header.site h1{font-size:30px}
ul.issues{list-style:none;margin:24px 0 0;padding:0}ul.issues li{background:#fff;border-radius:12px;margin:0 0 10px}
ul.issues a{display:block;padding:18px 20px;color:#1a1a1a;text-decoration:none;font-weight:600}
ul.issues time{display:block;font-size:13px;font-weight:400;color:#777;margin-top:2px}
.wide{max-width:720px}
@media (prefers-color-scheme:dark){body{background:#151515;color:#eee}.card,ul.issues li{background:#1f1f1f}p{color:#bbb}ul.issues a{color:#eee}input[type=email],input[type=text]{background:#151515;color:#eee;border-color:#3a3a3a}button,.btn{background:#eee;color:#151515}}`;

/** A complete public page. Everything in `body` must already be escaped. */
export function page(opts: {
  title: string;
  body: string;
  lang?: string | undefined;
  head?: string;
  index?: boolean;
  status?: number;
  headers?: Record<string, string>;
}): Response {
  const html = `<!doctype html><html lang="${escapeHtml(opts.lang ?? "en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(opts.title)}</title>${opts.index ? "" : '<meta name="robots" content="noindex">'}${opts.head ?? ""}<style>${STYLE}</style></head><body>${opts.body}</body></html>`;
  return new Response(html, {
    status: opts.status ?? 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      ...opts.headers,
    },
  });
}

export function message(title: string, text: string, lang?: string, status = 200): Response {
  return page({
    title,
    lang,
    status,
    body: `<main><div class="card"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p></div></main>`,
  });
}

export const notFound = () => message("Page not found", "This link does not exist.", "en", 404);
