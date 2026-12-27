"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";

const muted = { color: "var(--ms-muted)", fontSize: 13 } as const;

function ago(value: string | Date): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h`;
  return `${Math.round(minutes / 1440)} d`;
}

/**
 * Home across teams: every team's inboxes with their unread counts, and the
 * unread mail itself, replies and people first. Opening anything in another
 * team switches to that team first, since every other page shows one team.
 */
export function OverviewView() {
  const trpc = useTRPC();
  const { data, isLoading } = useQuery({
    ...trpc.overview.get.queryOptions(),
    refetchInterval: 60_000,
  });
  const switchTeam = useMutation(trpc.team.switch.mutationOptions());
  const open = async (teamId: string, path: string) => {
    if (data?.activeTeamId !== teamId) await switchTeam.mutateAsync({ teamId });
    window.location.assign(path);
  };

  const first = data?.unread.filter((mail) => mail.priority !== "automated") ?? [];
  const automated = data?.unread.filter((mail) => mail.priority === "automated") ?? [];
  const shown = data?.unread.length ?? 0;

  const row = (mail: NonNullable<typeof data>["unread"][number]) => (
    <button
      key={`${mail.id}:${mail.inboxId}`}
      type="button"
      onClick={() => open(mail.teamId, `/inboxes/${mail.inboxId}?thread=${mail.threadId}`)}
      style={{
        display: "flex",
        gap: 12,
        width: "100%",
        textAlign: "left",
        padding: "12px 0",
        border: 0,
        borderTop: "1px solid var(--ms-line)",
        background: "none",
        color: "inherit",
        cursor: "pointer",
        alignItems: "baseline",
      }}
    >
      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
          <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {mail.fromName || mail.from}
          </strong>
          {mail.priority === "reply" ? (
            <span
              style={{
                fontSize: 11,
                padding: "1px 8px",
                borderRadius: 999,
                border: "1px solid #10b981",
                color: "#10b981",
              }}
            >
              Known contact
            </span>
          ) : null}
          {mail.warning ? (
            <span
              style={{
                fontSize: 11,
                padding: "1px 8px",
                borderRadius: 999,
                border: "1px solid #f59e0b",
                color: "#f59e0b",
              }}
            >
              Flagged
            </span>
          ) : null}
        </div>
        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {mail.subject || "(no subject)"}
        </div>
        <div style={muted}>
          {mail.teamName} · {mail.address}
          {mail.fromName ? ` · ${mail.from}` : ""}
        </div>
      </div>
      <span style={{ ...muted, flex: "none" }}>{ago(mail.receivedAt)}</span>
    </button>
  );

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle={
          data
            ? `${data.totalUnread} unread across ${data.teams.length} ${data.teams.length === 1 ? "team" : "teams"}`
            : "All your teams in one place"
        }
      />
      {isLoading ? <p style={muted}>Loading…</p> : null}
      {data ? (
        <div style={{ display: "grid", gap: 24 }}>
          <div
            style={{
              display: "grid",
              gap: 16,
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            }}
          >
            {data.teams.map((team) => (
              <SectionCard
                key={team.teamId}
                title={team.name}
                action={
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    {team.unread > 0 ? `${team.unread} unread` : "All read"}
                  </span>
                }
              >
                {team.inboxes.length === 0 ? <p style={muted}>No inboxes yet.</p> : null}
                {team.inboxes.map((inbox) => (
                  <button
                    key={inbox.id}
                    type="button"
                    onClick={() => open(team.teamId, `/inboxes/${inbox.id}`)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      width: "100%",
                      padding: "7px 0",
                      border: 0,
                      background: "none",
                      color: "inherit",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 14,
                    }}
                  >
                    <span
                      style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    >
                      {inbox.address}
                      {inbox.kind === "agent" ? <span style={muted}> · agent</span> : null}
                    </span>
                    <span
                      style={{
                        flex: "none",
                        fontWeight: inbox.unread > 0 ? 700 : 400,
                        color: inbox.unread > 0 ? "inherit" : "var(--ms-muted)",
                      }}
                    >
                      {inbox.unread}
                    </span>
                  </button>
                ))}
              </SectionCard>
            ))}
          </div>

          <SectionCard title={`To read first (${first.length})`}>
            <p style={muted}>
              Unread mail from people, newest first. Known contacts are people one of your inboxes
              wrote to before, or on its allowlist.
            </p>
            {first.length === 0 ? (
              <p style={{ ...muted, marginTop: 12 }}>Nothing waiting from a person.</p>
            ) : null}
            <div style={{ marginTop: 8 }}>
              {[...first]
                .sort((a, b) => Number(b.priority === "reply") - Number(a.priority === "reply"))
                .map(row)}
            </div>
          </SectionCard>

          {automated.length > 0 ? (
            <SectionCard title={`Automated and bulk (${automated.length})`}>
              <details>
                <summary style={{ cursor: "pointer", fontSize: 14 }}>
                  Notifications, reports, receipts and mail that looks like spam
                </summary>
                <div style={{ marginTop: 8 }}>{automated.map(row)}</div>
              </details>
            </SectionCard>
          ) : null}
          {data.totalUnread > shown ? (
            <p style={muted}>
              Showing the newest {shown} of {data.totalUnread} unread messages.
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
