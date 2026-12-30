import { getDb, schema } from "@millionsend/db";
import { sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

/**
 * The numbers the public /open page shows: counts over the whole instance,
 * never anything about one team, one contact or one message.
 */
export interface OpenStats {
  since: string | null;
  sent: number;
  delivered: number;
  bounced: number;
  complained: number;
  received: number;
  inboxes: number;
  contacts: number;
  domains: number;
  teams: number;
  /** Emails sent per day for the last 30 days, oldest first. */
  days: { day: string; sent: number }[];
  at: string;
}

const TEN_MINUTES = 10 * 60 * 1000;
let cached: { at: number; stats: OpenStats } | null = null;

const num = (value: unknown) => Number(value ?? 0);

async function count(table: PgTable): Promise<number> {
  const [row] = await getDb().select({ n: sql<number>`count(*)::int` }).from(table);
  return num(row?.n);
}

export async function loadOpenStats(now = new Date()): Promise<OpenStats> {
  if (cached && now.getTime() - cached.at < TEN_MINUTES) return cached.stats;
  const db = getDb();
  const e = schema.emails;
  const [totals] = await db
    .select({
      since: sql<string | null>`min(${e.createdAt})`,
      sent: sql<number>`count(*) filter (where ${e.sentAt} is not null)::int`,
      delivered: sql<number>`count(*) filter (where ${e.latestStatus} in ('delivered','opened','clicked'))::int`,
      bounced: sql<number>`count(*) filter (where ${e.latestStatus} = 'bounced')::int`,
      complained: sql<number>`count(*) filter (where ${e.latestStatus} = 'complained')::int`,
    })
    .from(e);
  const daily = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${e.sentAt}), 'YYYY-MM-DD')`,
      sent: sql<number>`count(*)::int`,
    })
    .from(e)
    .where(sql`${e.sentAt} >= now() - interval '30 days'`)
    .groupBy(sql`1`);
  const byDay = new Map(daily.map((row) => [row.day, num(row.sent)]));
  const days: OpenStats["days"] = [];
  for (let back = 29; back >= 0; back--) {
    const day = new Date(now.getTime() - back * 86_400_000).toISOString().slice(0, 10);
    days.push({ day, sent: byDay.get(day) ?? 0 });
  }
  const [received, inboxes, contacts, domains, teams] = await Promise.all([
    count(schema.receivedEmails),
    count(schema.inboxes),
    count(schema.contacts),
    count(schema.domains),
    count(schema.teams),
  ]);
  const stats: OpenStats = {
    since: totals?.since ? new Date(totals.since).toISOString() : null,
    sent: num(totals?.sent),
    delivered: num(totals?.delivered),
    bounced: num(totals?.bounced),
    complained: num(totals?.complained),
    received,
    inboxes,
    contacts,
    domains,
    teams,
    days,
    at: now.toISOString(),
  };
  cached = { at: now.getTime(), stats };
  return stats;
}

/** A share as a percentage with one decimal, or a dash when there is nothing to divide by. */
export function percent(part: number, whole: number): string {
  if (whole <= 0) return "–";
  return `${(Math.round((part / whole) * 1000) / 10).toFixed(1)}%`;
}
