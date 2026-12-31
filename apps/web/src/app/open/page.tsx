import { env, signupOpen } from "@millionsend/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { CHROME_CSS, REPO, SiteFooter, SiteHeader } from "@/components/landing/chrome";
import { LANDING_CSS } from "@/components/landing/landing";
import { loadOpenStats, type OpenStats, percent } from "@/server/public/open-stats";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("landing.open");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    robots: { index: true, follow: true },
  };
}

const CSS = `
.lo-hero{padding:64px 0 20px;text-align:center}
.lo-hero h1{font-family:var(--lp-serif);font-weight:500;font-size:clamp(34px,5.6vw,58px);line-height:1.06;letter-spacing:-0.025em;margin:0 auto 16px;max-width:18ch}
.lo-hero p{color:var(--lp-muted);max-width:60ch;margin:0 auto;font-size:18px}
.lo-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:34px 0}
.lo-stat{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:18px;padding:22px;box-shadow:0 1px 2px rgba(24,24,27,.04)}
.lo-stat span{display:block;color:var(--lp-muted);font-size:14px}
.lo-stat b{display:block;font-family:var(--lp-serif);font-weight:500;font-size:44px;letter-spacing:-0.02em;line-height:1.15;font-variant-numeric:tabular-nums}
.lo-stat small{color:var(--lp-muted);font-size:13px}
.lo-chart{background:var(--lp-card);border:1px solid var(--lp-line);border-radius:18px;padding:22px}
.lo-bars{display:flex;align-items:flex-end;gap:3px;height:160px;margin-top:18px}
.lo-bars i{flex:1;background:var(--lp-accent);border-radius:3px 3px 0 0;min-height:2px;opacity:.85;transform-origin:bottom;animation:lo-grow .7s ease both}
.lo-bars i[data-zero]{background:var(--lp-line)}
@keyframes lo-grow{from{transform:scaleY(0)}}
.lo-axis{display:flex;justify-content:space-between;color:var(--lp-muted);font-size:12px;margin-top:8px}
.lo-note{color:var(--lp-muted);max-width:70ch}
.lo-note h2{color:var(--lp-fg)}
`;

/** Numbers and dates as the page's language writes them; English for any it has no copy in. */
function formats(locale: string) {
  const french = locale === "fr";
  const number = new Intl.NumberFormat(french ? "fr" : "en-US");
  const date = new Intl.DateTimeFormat(french ? "fr" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const moment = new Intl.DateTimeFormat(french ? "fr" : "en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return {
    fmt: (value: number) => number.format(value),
    day: (iso: string) => date.format(new Date(iso)),
    moment: (at: Date) => `${moment.format(at)} UTC`,
    /** "98.2%" from open-stats, as "98,2 %" in French. */
    rate: (value: string) => (french ? value.replace(".", ",").replace("%", "\u00a0%") : value),
  };
}

function Stat({ label, value, note }: { label: string; value: string; note?: string | undefined }) {
  return (
    <div className="lo-stat">
      <span>{label}</span>
      <b>{value}</b>
      {note ? <small>{note}</small> : null}
    </div>
  );
}

function Chart({ stats }: { stats: OpenStats }) {
  const t = useTranslations("landing.open");
  const { fmt } = formats(useLocale());
  const top = Math.max(1, ...stats.days.map((entry) => entry.sent));
  const total = stats.days.reduce((sum, entry) => sum + entry.sent, 0);
  return (
    <div className="lo-chart">
      <strong>{t("chart")}</strong>
      <div style={{ color: "var(--lp-muted)", fontSize: 14 }}>
        {t("total", { count: fmt(total) })}
      </div>
      <div className="lo-bars" role="img" aria-label={t("chartLabel", { count: fmt(total) })}>
        {stats.days.map((entry, index) => (
          <i
            key={entry.day}
            title={t("bar", { day: entry.day, count: fmt(entry.sent) })}
            data-zero={entry.sent === 0 ? "" : undefined}
            style={{ height: `${(entry.sent / top) * 100}%`, animationDelay: `${index * 20}ms` }}
          />
        ))}
      </div>
      <div className="lo-axis">
        <span>{stats.days[0]?.day}</span>
        <span>{stats.days.at(-1)?.day}</span>
      </div>
    </div>
  );
}

export default async function OpenPage() {
  if (!env.LANDING_PAGE) notFound();
  const open = signupOpen();
  const [t, tStart, locale] = await Promise.all([
    getTranslations("landing.open"),
    getTranslations("landing.start"),
    getLocale(),
  ]);
  const { fmt, day, moment, rate } = formats(locale);
  let stats: OpenStats | null = null;
  try {
    stats = await loadOpenStats();
  } catch {
    stats = null;
  }
  const settled = stats ? stats.delivered + stats.bounced : 0;
  return (
    <div className="lp">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant stylesheets, no input */}
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS + CHROME_CSS + CSS }} />
      <SiteHeader
        startHref={open ? "/signup" : REPO}
        startLabel={tStart(open ? "signup" : "code")}
        home="/"
      />
      <div className="lp-wrap">
        <section className="lo-hero">
          <span className="lp-pill">{t("pill")}</span>
          <h1>{t("title")}</h1>
          <p>{t("body")}</p>
        </section>
        {stats ? (
          <>
            <div className="lo-grid">
              <Stat
                label={t("sent")}
                value={fmt(stats.sent)}
                note={stats.since ? t("since", { date: day(stats.since) }) : undefined}
              />
              <Stat
                label={t("delivery")}
                value={rate(percent(stats.delivered, settled))}
                note={t("deliveryNote", {
                  delivered: fmt(stats.delivered),
                  bounced: fmt(stats.bounced),
                })}
              />
              <Stat
                label={t("complaint")}
                value={rate(percent(stats.complained, stats.delivered + stats.complained))}
                note={t("complaintNote", { count: fmt(stats.complained) })}
              />
              <Stat label={t("received")} value={fmt(stats.received)} note={t("receivedNote")} />
              <Stat
                label={t("inboxes")}
                value={fmt(stats.inboxes)}
                note={t("inboxesNote", { count: fmt(stats.domains) })}
              />
              <Stat
                label={t("contacts")}
                value={fmt(stats.contacts)}
                note={t("contactsNote", { count: fmt(stats.teams) })}
              />
            </div>
            <Chart stats={stats} />
          </>
        ) : (
          <p className="lp-note" style={{ textAlign: "center", margin: "40px 0" }}>
            {t("error")}
          </p>
        )}
      </div>
      <section className="lp-sec" style={{ marginTop: 56 }}>
        <div className="lp-wrap lo-note">
          <h2>{t("howTitle")}</h2>
          <p>{t.rich("how1", { b: (chunks) => <strong>{chunks}</strong> })}</p>
          <p>{t.rich("how2", { repo: (chunks) => <a href={REPO}>{chunks}</a> })}</p>
          {stats ? <p>{t("lastRead", { date: moment(new Date(stats.at)) })}</p> : null}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
