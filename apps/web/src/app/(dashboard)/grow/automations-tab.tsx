"use client";

import type { FlowNode } from "@millionsend/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("grow");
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
      title={t("automations.title")}
      action={
        <button
          type="button"
          className="ms-btn ms-btn-primary"
          onClick={() => {
            const form = forms?.forms[0];
            open({
              id: null,
              settings: {
                name: t("automations.defaultName"),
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
          {t("automations.new")}
        </button>
      }
    >
      <p style={muted}>
        {t.rich("automations.note", {
          link: (chunks) => <Link href="/templates">{chunks}</Link>,
        })}
      </p>
      {automations?.length === 0 ? (
        <p style={{ ...muted, marginTop: 16 }}>{t("automations.empty")}</p>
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
                  ? t("automations.active")
                  : automation.status === "paused"
                    ? t("automations.paused")
                    : t("automations.draft")}
              </span>
              <div style={muted}>
                {automation.formName
                  ? t("automations.startsForm", { form: automation.formName })
                  : t("automations.startsAny")}{" "}
                ·{" "}
                {t("automations.stats", {
                  steps: automation.steps,
                  active: automation.active,
                  done: automation.done,
                  stopped: automation.stopped,
                  sent: automation.emailsSent,
                })}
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
                {automation.status === "active" ? t("automations.pause") : t("automations.turnOn")}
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
                {t("automations.open")}
              </button>
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(t("automations.confirmDelete", { name: automation.name }))) {
                    remove.mutate({ id: automation.id });
                  }
                }}
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      ))}
      <ErrorLine error={setStatus.error ?? remove.error} />
    </SectionCard>
  );
}
