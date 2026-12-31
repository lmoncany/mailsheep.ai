import { escapeHtml } from "../html.js";

/** The longest signature an inbox keeps, in characters. */
export const SIGNATURE_MAX = 1000;
/** The most lines a signature may have. */
export const SIGNATURE_MAX_LINES = 12;

// [label](https://url): the only markup a signature has.
const LINK = /\[([^\][\n]{1,200})\]\((https?:\/\/[^\s()<>"]{1,500})\)/g;
// C0 controls other than \n, and DEL.
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are what it refuses
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f]/;

/**
 * A signature as stored: \n line ends, no trailing spaces, outer blank lines
 * gone. Null for an empty one (removes it), or the reason it is refused.
 */
export function normalizeSignature(value: string): string | null | { problem: string } {
  const text = value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
  if (text.trim() === "") return null;
  if (text.length > SIGNATURE_MAX) {
    return { problem: `signature must be at most ${SIGNATURE_MAX} characters` };
  }
  if (text.split("\n").length > SIGNATURE_MAX_LINES) {
    return { problem: `signature must be at most ${SIGNATURE_MAX_LINES} lines` };
  }
  if (CONTROL.test(text)) return { problem: "signature can't hold control characters" };
  return text;
}

/** A URL as a person would type it: no scheme, no www., no trailing slash. */
function bareUrl(url: string): string {
  return url
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/$/, "");
}

/** The plain-text form: a link is its label, followed by its URL unless the label already is it. */
export function signatureText(signature: string): string {
  return signature.replace(LINK, (_m, label: string, url: string) =>
    bareUrl(label.trim()).toLowerCase() === bareUrl(url).toLowerCase()
      ? label.trim()
      : `${label.trim()}: ${url}`,
  );
}

/** The HTML form: escaped text, links as their label, one line per <br>. */
export function signatureHtml(signature: string): string {
  const lines = signature.split("\n").map((line) => {
    let out = "";
    let at = 0;
    for (const m of line.matchAll(LINK)) {
      const [whole, label, url] = m as unknown as [string, string, string];
      out += escapeHtml(line.slice(at, m.index));
      out += `<a href="${escapeHtml(url)}" style="color:#666666">${escapeHtml(label.trim())}</a>`;
      at = (m.index ?? 0) + whole.length;
    }
    return out + escapeHtml(line.slice(at));
  });
  return `<div style="margin-top:16px;color:#666666;font-size:13px;line-height:1.5">${lines.join("<br>")}</div>`;
}

export interface SignedBody {
  html: string | null;
  text: string | null;
}

/**
 * The body with the inbox's signature after it, in each part the send has.
 * A part that already ends its message with the signature is left as it is,
 * so a held draft sent later, or a body composed with the signature in it,
 * isn't signed twice.
 */
export function withSignature(body: SignedBody, signature: string | null | undefined): SignedBody {
  if (!signature) return body;
  const text = signatureText(signature);
  const html = signatureHtml(signature);
  let outText = body.text;
  if (outText !== null && outText.trim() !== "" && !outText.includes(text)) {
    outText = `${outText.replace(/\s+$/, "")}\n\n-- \n${text}\n`;
  }
  let outHtml = body.html;
  if (outHtml !== null && outHtml.trim() !== "" && !outHtml.includes(html)) {
    const close = outHtml.search(/<\/body\s*>/i);
    outHtml =
      close === -1
        ? `${outHtml}${html}`
        : `${outHtml.slice(0, close)}${html}${outHtml.slice(close)}`;
  }
  return { html: outHtml, text: outText };
}
