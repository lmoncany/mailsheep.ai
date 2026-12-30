"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ArchiveIcon, InboxIcon, PaperclipIcon, TrashIcon } from "@/components/icons/mail-icons";
import { RelativeTime } from "@/components/relative-time";
import { Skeleton } from "@/components/skeleton";
import { toast } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import { senderName } from "@/lib/format";
import { useTRPC } from "@/lib/trpc";
import { oneOf, useUrlState } from "@/lib/url-state";
import { useRefreshInboxUnread } from "@/lib/use-inbox-unread";
import { StateCard } from "../emails/list-parts";

const FOLDERS = ["inbox", "archive", "spam", "sent", "trash"] as const;
type Folder = (typeof FOLDERS)[number];
type MoveTo = "inbox" | "archive" | "trash";

const ROW: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "28px minmax(120px, 200px) minmax(0, 1fr) auto",
  gap: 12,
  alignItems: "center",
  padding: "10px 12px",
  borderBottom: "1px solid var(--ms-line)",
  cursor: "pointer",
};

/**
 * The Inboxes page's mail view: one folder across every inbox, read like a
 * mail app. A row opens its conversation in the inbox it belongs to.
 */
export function AllMail() {
  const t = useTranslations("inboxes");
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const refreshUnread = useRefreshInboxUnread();
  const [folderParam, setFolder] = useUrlState("folder", "inbox");
  const folder: Folder = oneOf(FOLDERS, folderParam, "inbox");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const query = useQuery(trpc.inboxes.threads.listAll.queryOptions({ folder, limit: 40 }));
  const items = query.data?.items ?? [];
  const byId = new Map(items.map((item) => [item.id, item]));
  const selected = [...picked].filter((id) => byId.has(id));

  const update = useMutation(trpc.inboxes.threads.update.mutationOptions());
  const reload = () => {
    refreshUnread();
    return queryClient.invalidateQueries(trpc.inboxes.threads.listAll.pathFilter());
  };
  const move = async (ids: string[], to: MoveTo) => {
    const results = await Promise.allSettled(
      ids.flatMap((id) => {
        const item = byId.get(id);
        return item
          ? [update.mutateAsync({ inboxId: item.inbox_id, threadId: id, folder: to })]
          : [];
      }),
    );
    const moved = results.filter((result) => result.status === "fulfilled").length;
    if (moved > 0) toast(t("allMail.moved", { count: moved }));
    if (moved < results.length) toast(t("allMail.moveError"), "danger");
    setPicked(new Set());
    await reload();
  };
  const toggle = (id: string) =>
    setPicked((before) => {
      const next = new Set(before);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const targets: MoveTo[] =
    folder === "inbox" ? ["archive", "trash"] : folder === "trash" ? ["inbox"] : ["inbox", "trash"];
  const moveLabel = {
    inbox: "allMail.toInbox",
    archive: "allMail.archive",
    trash: "allMail.trash",
  };
  const moveIcon = { inbox: <InboxIcon />, archive: <ArchiveIcon />, trash: <TrashIcon /> };

  let body: React.ReactNode;
  if (query.isPending) {
    body = ["62%", "48%", "70%", "55%"].map((width) => (
      <div key={width} style={{ ...ROW, cursor: "default" }}>
        <span />
        <Skeleton width="70%" height={13} />
        <Skeleton width={width} height={13} />
        <Skeleton width={40} height={13} />
      </div>
    ));
  } else if (query.isError) {
    body = (
      <StateCard
        tone="error"
        headline={t("allMail.loadError")}
        actionLabel={t("retry")}
        onAction={() => query.refetch()}
      />
    );
  } else if (items.length === 0) {
    body = (
      <p style={{ margin: 0, padding: "22px 12px", color: "var(--ms-muted)", fontSize: 13.5 }}>
        {t("allMail.empty")}
      </p>
    );
  } else {
    body = items.map((item) => {
      const unread = !item.read;
      const open = () =>
        router.push(`/inboxes/${item.inbox_id}?folder=${item.folder}&thread=${item.id}`);
      return (
        // biome-ignore lint/a11y/useSemanticElements: a row of several controls; the subject inside is the link for keyboards
        <div
          key={item.id}
          role="row"
          tabIndex={-1}
          className="hoverable ms-allmail-row"
          style={{ ...ROW, background: unread ? "var(--ms-panel-raised)" : undefined }}
          onClick={open}
          onKeyDown={(event) => {
            if (event.key === "Enter") open();
          }}
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: only stops the row's own click; the checkbox takes the keys */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: same: it listens only to keep the click from opening the row */}
          <span onClick={(event) => event.stopPropagation()}>
            <input
              type="checkbox"
              aria-label={t("allMail.selectOne")}
              checked={picked.has(item.id)}
              onChange={() => toggle(item.id)}
            />
          </span>
          <span
            style={{
              fontWeight: unread ? 700 : 400,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {senderName(item.from) || t("allMail.noSender")}
            {item.message_count > 1 ? (
              <span style={{ color: "var(--ms-muted)", fontWeight: 400 }}>
                {" "}
                {item.message_count}
              </span>
            ) : null}
          </span>
          <span
            style={{
              minWidth: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                open();
              }}
              style={{
                all: "unset",
                cursor: "pointer",
                fontWeight: unread ? 700 : 500,
              }}
            >
              {item.subject || t("noSubject")}
            </button>
            {item.snippet ? (
              <span style={{ color: "var(--ms-muted)" }}> · {item.snippet}</span>
            ) : null}
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "var(--ms-muted)",
              fontSize: 12.5,
              whiteSpace: "nowrap",
            }}
          >
            {item.has_attachment ? <PaperclipIcon size={12} /> : null}
            <span className="ms-chip ms-mono" style={{ fontSize: 11, padding: "1px 7px" }}>
              {item.inbox_address}
            </span>
            <RelativeTime date={item.received_at} />
            {targets.map((to) => (
              <Tooltip key={to} inline text={t(moveLabel[to])}>
                <button
                  type="button"
                  className="ms-btn ms-btn-ghost ms-btn-sm"
                  aria-label={t(moveLabel[to])}
                  onClick={(event) => {
                    event.stopPropagation();
                    void move([item.id], to);
                  }}
                >
                  {moveIcon[to]}
                </button>
              </Tooltip>
            ))}
          </span>
        </div>
      );
    });
  }

  return (
    <section style={{ marginBottom: 28 }}>
      <div
        className="ms-filter-row"
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <div className="ms-tabs">
          {FOLDERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={folder === key}
              className={folder === key ? "active" : undefined}
              onClick={() => {
                setPicked(new Set());
                setFolder(key);
              }}
            >
              {t(`folder.${key}`)}
            </button>
          ))}
        </div>
        {items.length > 0 ? (
          <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 13 }}>
            <input
              type="checkbox"
              checked={selected.length === items.length}
              onChange={() =>
                setPicked(
                  selected.length === items.length ? new Set() : new Set(items.map((i) => i.id)),
                )
              }
            />
            {t("allMail.selectAll")}
          </label>
        ) : null}
        {selected.length > 0 ? (
          <>
            <span style={{ color: "var(--ms-muted)", fontSize: 13 }}>
              {t("allMail.selected", { count: selected.length })}
            </span>
            {targets.map((to) => (
              <button
                key={to}
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                disabled={update.isPending}
                onClick={() => void move(selected, to)}
              >
                {moveIcon[to]} {t(moveLabel[to])}
              </button>
            ))}
          </>
        ) : (
          <span style={{ color: "var(--ms-muted)", fontSize: 13 }}>{t("allMail.hint")}</span>
        )}
      </div>
      <div className="ms-card" style={{ padding: 0, overflow: "hidden" }}>
        {body}
      </div>
      {query.data?.more ? (
        <p style={{ margin: "8px 2px 0", color: "var(--ms-muted)", fontSize: 12.5 }}>
          {t("allMail.more")}
        </p>
      ) : null}
    </section>
  );
}
