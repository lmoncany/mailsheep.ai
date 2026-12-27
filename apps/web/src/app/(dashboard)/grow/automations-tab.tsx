"use client";

import type { FlowNode } from "@millionsend/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";
import { FlowBuilder, type FlowSettings } from "./flow-builder";
import { ErrorLine, muted } from "./parts";

interface Editing {
  id: string | null;
  settings: FlowSettings;
  flow: FlowNode[];
}

export function AutomationsTab() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: automations } = useQuery(trpc.growth.automations.list.queryOptions());
  const { data: templates } = useQuery(trpc.growth.automations.templates.queryOptions());
  const { data: forms } = useQuery(trpc.growth.forms.list.queryOptions());
  const { data: topics } = useQuery(trpc.topics.list.queryOptions());
  const [editing, setEditing] = useState<Editing | null>(null);
  const refresh = () => queryClient.invalidateQueries(trpc.growth.pathFilter());
  const saved = {
    onSuccess: async () => {
      await refresh();
      setEditing(null);
    },
  };
  const create = useMutation(trpc.growth.automations.create.mutationOptions(saved));
  const update = useMutation(trpc.growth.automations.update.mutationOptions(saved));
  const remove = useMutation(
    trpc.growth.automations.delete.mutationOptions({ onSuccess: refresh }),
  );
  const setStatus = useMutation(
    trpc.growth.automations.setStatus.mutationOptions({ onSuccess: refresh }),
  );

  const open = (next: Editing) => {
    create.reset();
    update.reset();
    setEditing(next);
  };

  if (editing) {
    return (
      <FlowBuilder
        key={editing.id ?? "new"}
        initial={editing.settings}
        initialFlow={editing.flow}
        isNew={editing.id === null}
        templates={templates ?? []}
        topics={topics ?? []}
        forms={forms?.forms ?? []}
        saving={create.isPending || update.isPending}
        error={create.error ?? update.error}
        onClose={() => setEditing(null)}
        onSave={(settings, flow) => {
          const values = {
            name: settings.name,
            from: settings.from,
            topicId: settings.topicId,
            formId: settings.formId || null,
            flow,
          };
          if (editing.id) update.mutate({ id: editing.id, ...values });
          else create.mutate(values);
        }}
      />
    );
  }

  return (
    <SectionCard
      title="Automations"
      action={
        <button
          type="button"
          className="ms-btn ms-btn-primary"
          onClick={() => {
            const form = forms?.forms[0];
            open({
              id: null,
              settings: {
                name: "Welcome series",
                from: form?.from ?? "",
                topicId: form?.topicId ?? "",
                formId: form?.id ?? "",
              },
              flow: [
                { id: "welcome", kind: "email", templateId: templates?.[0]?.id ?? "", subject: "" },
              ],
            });
          }}
        >
          New automation
        </button>
      }
    >
      <p style={muted}>
        An automation sends a series of emails to each new subscriber, built on a canvas: emails,
        waits, conditions that split the path (opened the last email? has a property?) and actions
        (subscribe to a topic, set a property). Emails are <Link href="/templates">templates</Link>.
        Each carries the topic's unsubscribe link, and the series stops for anyone who unsubscribes.
      </p>
      {automations?.length === 0 ? (
        <p style={{ ...muted, marginTop: 16 }}>No automations yet.</p>
      ) : null}
      {automations?.map((automation) => (
        <div
          key={automation.id}
          style={{ borderTop: "1px solid var(--ms-line)", marginTop: 18, paddingTop: 18 }}
        >
          <div
            style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}
          >
            <div>
              <strong>{automation.name}</strong>{" "}
              <span style={muted}>
                ·{" "}
                {automation.status === "active"
                  ? "Live"
                  : automation.status === "paused"
                    ? "Paused"
                    : "Draft"}
              </span>
              <div style={muted}>
                Starts on {automation.formName ? `form "${automation.formName}"` : "any form"} ·{" "}
                {automation.steps} {automation.steps === 1 ? "step" : "steps"} · {automation.active}{" "}
                in progress · {automation.done} finished · {automation.stopped} stopped ·{" "}
                {automation.emailsSent} emails sent
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flex: "none", alignItems: "flex-start" }}>
              <button
                type="button"
                className="ms-btn ms-btn-primary ms-btn-sm"
                disabled={setStatus.isPending}
                onClick={() =>
                  setStatus.mutate({
                    id: automation.id,
                    status: automation.status === "active" ? "paused" : "active",
                  })
                }
              >
                {automation.status === "active" ? "Pause" : "Turn on"}
              </button>
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                onClick={() =>
                  open({
                    id: automation.id,
                    settings: {
                      name: automation.name,
                      from: automation.from,
                      topicId: automation.topicId ?? "",
                      formId: automation.formId ?? "",
                    },
                    flow: automation.flow,
                  })
                }
              >
                Open builder
              </button>
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(`Delete "${automation.name}"? Series in progress stop.`)) {
                    remove.mutate({ id: automation.id });
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
      <ErrorLine error={setStatus.error ?? remove.error} />
    </SectionCard>
  );
}
