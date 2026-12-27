import { schema } from "@millionsend/db";
import { and, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { listMemberships } from "../membership";
import { protectedProcedure, router } from "../trpc";

/** Senders no person writes from: reports, receipts, alerts and bulk mail. */
const AUTOMATED_LOCAL =
  /^(no[-_.]?reply|do[-_.]?not[-_.]?reply|notifications?|notify|mailer-daemon|postmaster|dmarc.*|bounces?|newsletters?|news|alerts?|updates?|digest|receipts?|invoices?|billing|automated|system|robot|bot|marketing|promo.*)$/;

export type OverviewPriority = "reply" | "person" | "automated";

/** Where a message sits in the reading order, from what the mail itself shows. */
export function overviewPriority(mail: {
  from: string;
  senderTrust: string;
  spamVerdict: string | null;
}): OverviewPriority {
  const local = mail.from.split("@")[0]?.toLowerCase() ?? "";
  if (AUTOMATED_LOCAL.test(local) || mail.spamVerdict === "fail" || mail.spamVerdict === "gray") {
    return "automated";
  }
  // Someone the team wrote to first, or put on its allowlist: a reply or a known contact.
  if (["owner", "allowlisted", "known_thread"].includes(mail.senderTrust)) return "reply";
  return "person";
}

const UNREAD_SHOWN = 80;

/**
 * The home page across teams: for every team the signed-in user belongs to,
 * its inboxes with their unread counts, and the unread mail itself, sorted
 * so replies and mail from people come before automated mail. Scoped by the
 * user's own memberships, never by client input.
 */
export const overviewRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    const memberships = await listMemberships(ctx.db, ctx.session.user.id);
    const teamIds = memberships.map((m) => m.teamId);
    if (teamIds.length === 0)
      return { activeTeamId: ctx.teamId ?? null, totalUnread: 0, teams: [], unread: [] };

    const i = schema.inboxes;
    const rei = schema.receivedEmailInboxes;
    const th = schema.inboxThreads;
    const re = schema.receivedEmails;
    // Unread means: delivered (not held or quarantined), not read, thread still in the inbox folder.
    const isUnread = and(
      inArray(rei.teamId, teamIds),
      isNull(rei.readAt),
      isNotNull(rei.deliveredAt),
      eq(th.folder, "inbox"),
    );

    const inboxes = await ctx.db
      .select({
        id: i.id,
        teamId: i.teamId,
        address: i.emailAddress,
        name: i.name,
        kind: i.kind,
        unread: sql<number>`(
          select count(*)::int from ${rei}
          inner join ${th} on ${th.id} = ${rei.threadId}
          where ${rei.inboxId} = ${i.id} and ${rei.readAt} is null
            and ${rei.deliveredAt} is not null and ${th.folder} = 'inbox'
        )`,
        lastReceivedAt: sql<string | null>`(
          select max(${rei.createdAt}) from ${rei} where ${rei.inboxId} = ${i.id}
        )`,
      })
      .from(i)
      .where(inArray(i.teamId, teamIds));

    const rows = await ctx.db
      .select({
        id: re.id,
        teamId: rei.teamId,
        inboxId: rei.inboxId,
        threadId: rei.threadId,
        address: rei.address,
        from: re.from,
        fromName: re.fromName,
        subject: re.subject,
        receivedAt: rei.createdAt,
        senderTrust: rei.senderTrust,
        spamVerdict: re.spamVerdict,
        warning: rei.warning,
      })
      .from(rei)
      .innerJoin(th, eq(th.id, rei.threadId))
      .innerJoin(re, eq(re.id, rei.receivedEmailId))
      .where(isUnread)
      .orderBy(desc(rei.createdAt))
      .limit(UNREAD_SHOWN);

    const [total] = await ctx.db
      .select({ n: sql<number>`count(*)::int` })
      .from(rei)
      .innerJoin(th, eq(th.id, rei.threadId))
      .where(isUnread);

    const teamName = new Map(memberships.map((m) => [m.teamId, m.teamName]));
    return {
      activeTeamId: ctx.teamId ?? null,
      totalUnread: total?.n ?? 0,
      teams: memberships.map((m) => {
        const own = inboxes
          .filter((inbox) => inbox.teamId === m.teamId)
          .sort((a, b) => b.unread - a.unread || a.address.localeCompare(b.address));
        return {
          teamId: m.teamId,
          name: m.teamName,
          unread: own.reduce((n, inbox) => n + inbox.unread, 0),
          inboxes: own,
        };
      }),
      unread: rows.map((row) => ({
        ...row,
        teamName: teamName.get(row.teamId) ?? "",
        priority: overviewPriority(row),
      })),
    };
  }),
});
