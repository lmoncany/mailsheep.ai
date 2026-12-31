import { describe, expect, it } from "vitest";
import {
  normalizeSignature,
  SIGNATURE_MAX,
  SIGNATURE_MAX_LINES,
  signatureHtml,
  signatureText,
  withSignature,
} from "../src/inboxes/signature.js";

const SIG =
  "Ada Lovelace\nFounder · Acme\n[acme.test](https://acme.test) · [LinkedIn](https://www.linkedin.com/in/ada)";

describe("normalizeSignature", () => {
  it("stores \\n line ends without outer blank lines or trailing spaces; empty removes it", () => {
    expect(normalizeSignature("\r\n Ada  \r\nAcme\r\n\r\n")).toBe(" Ada\nAcme");
    expect(normalizeSignature("  \n ")).toBeNull();
    expect(normalizeSignature("")).toBeNull();
  });

  it("refuses one that is too long, has too many lines or holds control characters", () => {
    expect(normalizeSignature("a".repeat(SIGNATURE_MAX))).toBe("a".repeat(SIGNATURE_MAX));
    expect(normalizeSignature("a".repeat(SIGNATURE_MAX + 1))).toHaveProperty("problem");
    expect(
      normalizeSignature(
        Array(SIGNATURE_MAX_LINES + 1)
          .fill("x")
          .join("\n"),
      ),
    ).toHaveProperty("problem");
    expect(normalizeSignature("Ada\u0000")).toHaveProperty("problem");
  });
});

describe("rendering", () => {
  it("text: a link is its label, with its URL unless the label already is it", () => {
    expect(signatureText(SIG)).toBe(
      "Ada Lovelace\nFounder · Acme\nacme.test · LinkedIn: https://www.linkedin.com/in/ada",
    );
  });

  it("html: escaped text, links as their label, lines as <br>", () => {
    const html = signatureHtml('Ada <b> & "Co"\n[Site](https://acme.test/?a=1&b=2)');
    expect(html).toContain("Ada &lt;b&gt; &amp; &quot;Co&quot;<br>");
    expect(html).toContain(
      '<a href="https://acme.test/?a=1&amp;b=2" style="color:#666666">Site</a>',
    );
    expect(html).not.toContain("<b>");
  });

  it("only http(s) links are links: anything else stays text", () => {
    const html = signatureHtml("[x](javascript:alert(1)) [y](https://ok.test)");
    expect(html).not.toContain('href="javascript');
    expect(html).toContain("[x](javascript:alert(1))");
    expect(html).toContain('<a href="https://ok.test"');
  });
});

describe("withSignature", () => {
  it("signs each part the send has, the html before </body>", () => {
    const out = withSignature({ html: "<html><body><p>Hi</p></body></html>", text: "Hi\n" }, SIG);
    expect(out.text).toBe(`Hi\n\n-- \n${signatureText(SIG)}\n`);
    expect(out.html).toBe(`<html><body><p>Hi</p>${signatureHtml(SIG)}</body></html>`);
    expect(withSignature({ html: null, text: "Hi" }, SIG).html).toBeNull();
    expect(withSignature({ html: "<p>Hi</p>", text: null }, SIG)).toEqual({
      html: `<p>Hi</p>${signatureHtml(SIG)}`,
      text: null,
    });
  });

  it("never signs twice, and leaves a body alone without a signature", () => {
    const once = withSignature({ html: "<p>Hi</p>", text: "Hi" }, SIG);
    expect(withSignature(once, SIG)).toEqual(once);
    const body = { html: "<p>Hi</p>", text: "Hi" };
    expect(withSignature(body, null)).toBe(body);
    expect(withSignature({ html: null, text: "" }, SIG)).toEqual({ html: null, text: "" });
  });
});
