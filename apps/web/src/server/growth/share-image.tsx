import { ImageResponse } from "next/og";

/** The share image of a newsletter website or one of its issues: its title on a plain card, 1200×630. */
export function shareImage(opts: { site: string; title: string; subtitle?: string | null }) {
  const title = opts.title.length > 110 ? `${opts.title.slice(0, 107)}…` : opts.title;
  const subtitle =
    opts.subtitle && opts.subtitle.length > 160 ? `${opts.subtitle.slice(0, 157)}…` : opts.subtitle;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        backgroundColor: "#111111",
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", fontSize: 30, color: "#b9b9b9" }}>
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: "#4ade80",
            marginRight: 16,
          }}
        />
        {opts.site}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: title.length > 60 ? 60 : 76,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: -1.5,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{ fontSize: 32, lineHeight: 1.35, color: "#b9b9b9", marginTop: 28 }}>
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      headers: { "cache-control": "public, max-age=3600" },
    },
  );
}
