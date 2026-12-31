"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";

const muted = { color: "var(--ms-muted)", fontSize: 13 } as const;

/** How long ago, as an overview key and its number. */
function ago(value: string | Date): { key: "now" | "minutes" | "hours" | "days"; n: number } {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return { key: "now", n: 0 };
  if (minutes < 60) return { key: "minutes", n: minutes };
  if (minutes < 60 * 24) return { key: "hours", n: Math.round(minutes / 60) };
  return { key: "days", n: Math.round(minutes / 1440) };
}

/**
 * Home across teams: every team's inboxes with their unread counts, and the
 * unread mail itself, replies and people first. Opening anything in another
 * team switches to that team first, since every other page shows one team.
 */
export function OverviewView() {
  const t = useTranslations("overview");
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

  const row = (mail: NonNullable<typeof data>["unread"][number]) => {
    const age = ago(mail.receivedAt);
    return (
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
                {t("known")}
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
                {t("flagged")}
              </span>
            ) : null}
          </div>
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {mail.subject || t("noSubject")}
          </div>
          <div style={muted}>
            {mail.teamName} · {mail.address}
            {mail.fromName ? ` · ${mail.from}` : ""}
          </div>
        </div>
        <span style={{ ...muted, flex: "none" }}>{t(age.key, { n: age.n })}</span>
      </button>
    );
  };

  return (
    <>
      <PageHeader
        title={t("title")}
        subtitle={
          data
            ? t("subtitle", { unread: data.totalUnread, teams: data.teams.length })
            : t("subtitleEmpty")
        }
      />
      {isLoading ? <p style={muted}>{t("loading")}</p> : null}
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
                    {team.unread > 0 ? t("unread", { count: team.unread }) : t("allRead")}
                  </span>
                }
              >
                {team.inboxes.length === 0 ? <p style={muted}>{t("noInboxes")}</p> : null}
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
                      {inbox.kind === "agent" ? <span style={muted}> · {t("agent")}</span> : null}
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

          <SectionCard title={t("first", { count: first.length })}>
            <p style={muted}>{t("firstNote")}</p>
            {first.length === 0 ? (
              <p style={{ ...muted, marginTop: 12 }}>{t("firstEmpty")}</p>
            ) : null}
            <div style={{ marginTop: 8 }}>
              {[...first]
                .sort((a, b) => Number(b.priority === "reply") - Number(a.priority === "reply"))
                .map(row)}
            </div>
          </SectionCard>

          {automated.length > 0 ? (
            <SectionCard title={t("automated", { count: automated.length })}>
              <details>
                <summary style={{ cursor: "pointer", fontSize: 14 }}>{t("automatedNote")}</summary>
                <div style={{ marginTop: 8 }}>{automated.map(row)}</div>
              </details>
            </SectionCard>
          ) : null}
          {data.totalUnread > shown ? (
            <p style={muted}>{t("more", { shown, total: data.totalUnread })}</p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
