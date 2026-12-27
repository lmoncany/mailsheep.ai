"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Modal } from "@/components/modal";
import { ModalFooter } from "@/components/modal-footer";
import { SectionCard } from "@/components/section-card";
import { useTRPC } from "@/lib/trpc";
import { ErrorLine, Field, muted } from "./parts";

type Unit = "minutes" | "hours" | "days";
type StepDraft =
  | { key: number; kind: "email"; templateId: string; subject: string }
  | { key: number; kind: "wait"; amount: number; unit: Unit };

interface Draft {
  id: string | null;
  name: string;
  from: string;
  topicId: string;
  formId: string;
  steps: StepDraft[];
}

const PER: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };
let nextKey = 1;

function splitWait(minutes: number): { amount: number; unit: Unit } {
  if (minutes % 1440 === 0) return { amount: minutes / 1440, unit: "days" };
  if (minutes % 60 === 0) return { amount: minutes / 60, unit: "hours" };
  return { amount: minutes, unit: "minutes" };
}

function describeWait(minutes: number): string {
  const { amount, unit } = splitWait(minutes);
  return `${amount} ${amount === 1 ? unit.slice(0, -1) : unit}`;
}

export function AutomationsTab() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { data: automations } = useQuery(trpc.growth.automations.list.queryOptions());
  const { data: templates } = useQuery(trpc.growth.automations.templates.queryOptions());
  const { data: forms } = useQuery(trpc.growth.forms.list.queryOptions());
  const { data: topics } = useQuery(trpc.topics.list.queryOptions());
  const [draft, setDraft] = useState<Draft | null>(null);
  const done = {
    onSuccess: async () => {
      await queryClient.invalidateQueries(trpc.growth.pathFilter());
      setDraft(null);
    },
  };
  const create = useMutation(trpc.growth.automations.create.mutationOptions(done));
  const update = useMutation(trpc.growth.automations.update.mutationOptions(done));
  const remove = useMutation(trpc.growth.automations.delete.mutationOptions(done));
  const setStatus = useMutation(trpc.growth.automations.setStatus.mutationOptions(done));
  const pending = create.isPending || update.isPending;
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const setStep = (key: number, patch: Partial<StepDraft>) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            steps: d.steps.map((s) => (s.key === key ? ({ ...s, ...patch } as StepDraft) : s)),
          }
        : d,
    );

  const open = (seed: Draft) => {
    create.reset();
    update.reset();
    setDraft(seed);
  };

  const submit = () => {
    if (!draft || pending) return;
    const values = {
      name: draft.name,
      from: draft.from,
      topicId: draft.topicId,
      formId: draft.formId || null,
      steps: draft.steps.map((step) =>
        step.kind === "email"
          ? { kind: "email" as const, templateId: step.templateId, subject: step.subject }
          : { kind: "wait" as const, waitMinutes: Math.max(1, step.amount) * PER[step.unit] },
      ),
    };
    if (draft.id) update.mutate({ id: draft.id, ...values });
    else create.mutate(values);
  };

  const ready =
    draft !== null &&
    draft.name.trim() !== "" &&
    draft.from.trim() !== "" &&
    draft.topicId !== "" &&
    draft.steps.some((s) => s.kind === "email") &&
    draft.steps.every((s) => s.kind === "wait" || s.templateId !== "");

  return (
    <>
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
                name: "Welcome series",
                from: form?.from ?? "",
                topicId: form?.topicId ?? "",
                formId: form?.id ?? "",
                steps: [{ key: nextKey++, kind: "email", templateId: "", subject: "" }],
              });
            }}
          >
            New automation
          </button>
        }
      >
        <p style={muted}>
          An automation sends a series of emails to each new subscriber: a welcome email right after
          they confirm, then more after the waits you set. Emails are{" "}
          <Link href="/templates">templates</Link>; each carries the topic's unsubscribe link, and
          the series stops for anyone who unsubscribes.
        </p>
        {automations?.length === 0 ? (
          <p style={{ ...muted, marginTop: 16 }}>No automations yet.</p>
        ) : null}
        {automations?.map((automation) => (
          <div
            key={automation.id}
            style={{ borderTop: "1px solid var(--ms-line)", marginTop: 18, paddingTop: 18 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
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
                  {automation.active} in progress · {automation.done} finished ·{" "}
                  {automation.stopped} stopped · {automation.emailsSent} emails sent
                </div>
                <div style={{ ...muted, marginTop: 6 }}>
                  {automation.steps
                    .map((step) =>
                      step.kind === "wait"
                        ? `wait ${describeWait(step.waitMinutes ?? 0)}`
                        : `email "${step.templateName ?? "deleted template"}"`,
                    )
                    .join(" → ")}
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
                      name: automation.name,
                      from: automation.from,
                      topicId: automation.topicId ?? "",
                      formId: automation.formId ?? "",
                      steps: automation.steps.map((step) =>
                        step.kind === "wait"
                          ? { key: nextKey++, kind: "wait", ...splitWait(step.waitMinutes ?? 1) }
                          : {
                              key: nextKey++,
                              kind: "email",
                              templateId: step.templateId ?? "",
                              subject: step.subject ?? "",
                            },
                      ),
                    })
                  }
                >
                  Edit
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
        <ErrorLine error={setStatus.error} />
      </SectionCard>

      <Modal
        open={draft !== null}
        onClose={() => setDraft(null)}
        onConfirm={submit}
        title={draft?.id ? "Edit automation" : "New automation"}
      >
        {draft ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <Field label="Name">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </Field>
            <Field label="Starts when someone signs up through">
              <select
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.formId}
                onChange={(e) => set({ formId: e.target.value })}
              >
                <option value="">Any form</option>
                {forms?.forms.map((form) => (
                  <option key={form.id} value={form.id}>
                    {form.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="From" hint="On a verified domain. Example: Est8 <hello@est8.app>">
              <input
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.from}
                onChange={(e) => set({ from: e.target.value })}
              />
            </Field>
            <Field label="Topic" hint="The emails carry this topic's unsubscribe link.">
              <select
                className="ms-input"
                style={{ width: "100%" }}
                value={draft.topicId}
                onChange={(e) => set({ topicId: e.target.value })}
              >
                <option value="">Choose a topic</option>
                {topics?.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </Field>

            <div style={{ marginTop: 20, fontWeight: 600, fontSize: 14 }}>Steps</div>
            {templates?.length === 0 ? (
              <p style={muted}>
                You have no templates yet. <Link href="/templates/new">Create one</Link> for each
                email of the series.
              </p>
            ) : null}
            {draft.steps.map((step, index) => (
              <div
                key={step.key}
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  marginTop: 10,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ ...muted, width: 18 }}>{index + 1}.</span>
                {step.kind === "email" ? (
                  <>
                    <select
                      className="ms-input"
                      style={{ flex: "1 1 160px" }}
                      aria-label="Template"
                      value={step.templateId}
                      onChange={(e) => setStep(step.key, { templateId: e.target.value })}
                    >
                      <option value="">Send template…</option>
                      {templates?.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                    <input
                      className="ms-input"
                      style={{ flex: "1 1 160px" }}
                      aria-label="Subject"
                      placeholder="Subject (template's by default)"
                      value={step.subject}
                      onChange={(e) => setStep(step.key, { subject: e.target.value })}
                    />
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 14 }}>Wait</span>
                    <input
                      className="ms-input"
                      style={{ width: 80 }}
                      type="number"
                      min={1}
                      aria-label="Wait"
                      value={step.amount}
                      onChange={(e) => setStep(step.key, { amount: Number(e.target.value) || 1 })}
                    />
                    <select
                      className="ms-input"
                      aria-label="Unit"
                      value={step.unit}
                      onChange={(e) => setStep(step.key, { unit: e.target.value as Unit })}
                    >
                      <option value="minutes">minutes</option>
                      <option value="hours">hours</option>
                      <option value="days">days</option>
                    </select>
                  </>
                )}
                <button
                  type="button"
                  className="ms-btn ms-btn-secondary ms-btn-sm"
                  aria-label={`Remove step ${index + 1}`}
                  disabled={draft.steps.length === 1}
                  onClick={() => set({ steps: draft.steps.filter((s) => s.key !== step.key) })}
                >
                  ✕
                </button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                onClick={() =>
                  set({
                    steps: [
                      ...draft.steps,
                      { key: nextKey++, kind: "wait", amount: 1, unit: "days" },
                    ],
                  })
                }
              >
                + Wait
              </button>
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                onClick={() =>
                  set({
                    steps: [
                      ...draft.steps,
                      { key: nextKey++, kind: "email", templateId: "", subject: "" },
                    ],
                  })
                }
              >
                + Email
              </button>
            </div>
            {draft.id ? (
              <p style={{ ...muted, marginTop: 12 }}>
                Subscribers already in the series keep their place: if you add or remove steps, they
                may skip or repeat one.
              </p>
            ) : (
              <p style={{ ...muted, marginTop: 12 }}>
                A new automation is saved as a draft. Turn it on when it is ready.
              </p>
            )}
            <ErrorLine error={create.error ?? update.error} />
            <ModalFooter>
              <button
                type="button"
                className="ms-btn ms-btn-secondary"
                onClick={() => setDraft(null)}
              >
                Cancel
              </button>
              <button type="submit" className="ms-btn ms-btn-primary" disabled={pending || !ready}>
                Save
              </button>
            </ModalFooter>
          </form>
        ) : null}
      </Modal>
    </>
  );
}
