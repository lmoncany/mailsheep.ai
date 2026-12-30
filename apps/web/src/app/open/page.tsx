import { env, signupOpen } from "@millionsend/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CHROME_CSS, REPO, SiteFooter, SiteHeader } from "@/components/landing/chrome";
import { LANDING_CSS } from "@/components/landing/landing";
import { loadOpenStats, type OpenStats, percent } from "@/server/public/open-stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mailsheep in the open: live numbers",
  description:
    "The real numbers of this Mailsheep instance: emails sent and delivered, bounces, complaints, inboxes and contacts. Updated every ten minutes.",
  robots: { index: true, follow: true },
};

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

const fmt = (value: number) => new Intl.NumberFormat("en-US").format(value);
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso),
  );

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
  const top = Math.max(1, ...stats.days.map((entry) => entry.sent));
  const total = stats.days.reduce((sum, entry) => sum + entry.sent, 0);
  return (
    <div className="lo-chart">
      <strong>Emails sent per day, last 30 days</strong>
      <div style={{ color: "var(--lp-muted)", fontSize: 14 }}>{fmt(total)} in total</div>
      <div
        className="lo-bars"
        role="img"
        aria-label={`${fmt(total)} emails sent in the last 30 days`}
      >
        {stats.days.map((entry, index) => (
          <i
            key={entry.day}
            title={`${entry.day}: ${fmt(entry.sent)}`}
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
        startLabel={open ? "Start sending" : "Get the code"}
        home="/"
      />
      <div className="lp-wrap">
        <section className="lo-hero">
          <span className="lp-pill">📊 Live from the database</span>
          <h1>Mailsheep, in the open</h1>
          <p>
            No rounded-up vanity figures. These are the real counts of this instance, read from its
            database and refreshed every ten minutes. They are small today: Mailsheep is new.
          </p>
        </section>
        {stats ? (
          <>
            <div className="lo-grid">
              <Stat
                label="Emails sent"
                value={fmt(stats.sent)}
                note={stats.since ? `since ${day(stats.since)}` : undefined}
              />
              <Stat
                label="Delivery rate"
                value={percent(stats.delivered, settled)}
                note={`${fmt(stats.delivered)} delivered, ${fmt(stats.bounced)} bounced`}
              />
              <Stat
                label="Spam complaint rate"
                value={percent(stats.complained, stats.delivered + stats.complained)}
                note={`${fmt(stats.complained)} complaints`}
              />
              <Stat label="Emails received" value={fmt(stats.received)} note="in the inboxes" />
              <Stat
                label="Inboxes"
                value={fmt(stats.inboxes)}
                note={`on ${fmt(stats.domains)} domains`}
              />
              <Stat
                label="Contacts"
                value={fmt(stats.contacts)}
                note={`across ${fmt(stats.teams)} teams`}
              />
            </div>
            <Chart stats={stats} />
          </>
        ) : (
          <p className="lp-note" style={{ textAlign: "center", margin: "40px 0" }}>
            The numbers could not be read just now. Try again in a minute.
          </p>
        )}
      </div>
      <section className="lp-sec" style={{ marginTop: 56 }}>
        <div className="lp-wrap lo-note">
          <h2>How we count</h2>
          <p>
            <strong>Sent</strong> is every email handed to the mail provider: campaigns,
            automations, confirmation emails, product email sent through the API, replies written in
            an inbox, and tests. <strong>Delivered</strong> means the receiving server accepted it.
            The <strong>delivery rate</strong> is delivered divided by delivered plus bounced;
            emails still on their way are left out. The <strong>complaint rate</strong> is the share
            of delivered emails a reader marked as spam.
          </p>
          <p>
            The figures cover every team on this instance together. Nothing here shows a single
            team, contact or message. The code that produces this page is{" "}
            <a href={REPO}>in the repository</a>.
          </p>
          {stats ? <p>Last read: {new Date(stats.at).toUTCString()}.</p> : null}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
