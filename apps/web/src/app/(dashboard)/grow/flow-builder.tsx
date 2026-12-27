"use client";

import type { FlowAction, FlowNode, FlowTest } from "@millionsend/core";
import { useState } from "react";
import { ErrorLine, Field, muted } from "./parts";

export interface FlowSettings {
  name: string;
  from: string;
  topicId: string;
  formId: string;
}

interface Option {
  id: string;
  name: string;
}

type Slot = { parent: string | null; branch: "yes" | "no"; index: number };
type Unit = "minutes" | "hours" | "days";
const PER: Record<Unit, number> = { minutes: 1, hours: 60, days: 1440 };

function splitWait(minutes: number): { amount: number; unit: Unit } {
  if (minutes % 1440 === 0) return { amount: minutes / 1440, unit: "days" };
  if (minutes % 60 === 0) return { amount: minutes / 60, unit: "hours" };
  return { amount: minutes, unit: "minutes" };
}

const newId = () => `n${Math.random().toString(36).slice(2, 10)}`;

function listAt(flow: FlowNode[], parent: string | null, branch: "yes" | "no"): FlowNode[] | null {
  if (parent === null) return flow;
  for (const node of flow) {
    if (node.kind !== "condition") continue;
    if (node.id === parent) return node[branch];
    const found = listAt(node.yes, parent, branch) ?? listAt(node.no, parent, branch);
    if (found) return found;
  }
  return null;
}

function find(flow: FlowNode[], id: string): FlowNode | null {
  for (const node of flow) {
    if (node.id === id) return node;
    if (node.kind === "condition") {
      const found = find(node.yes, id) ?? find(node.no, id);
      if (found) return found;
    }
  }
  return null;
}

function without(flow: FlowNode[], id: string): FlowNode[] {
  return flow
    .filter((node) => node.id !== id)
    .map((node) =>
      node.kind === "condition"
        ? { ...node, yes: without(node.yes, id), no: without(node.no, id) }
        : node,
    );
}

function replace(flow: FlowNode[], next: FlowNode): FlowNode[] {
  return flow.map((node) => {
    if (node.id === next.id) return next;
    return node.kind === "condition"
      ? { ...node, yes: replace(node.yes, next), no: replace(node.no, next) }
      : node;
  });
}

function count(flow: FlowNode[]): number {
  return flow.reduce(
    (n, node) => n + 1 + (node.kind === "condition" ? count(node.yes) + count(node.no) : 0),
    0,
  );
}

const TEST_LABEL: Record<FlowTest["type"], string> = {
  opened_last_email: "Opened the last email",
  clicked_last_email: "Clicked in the last email",
  subscribed_to_topic: "Is subscribed to a topic",
  property_is: "Has a property",
};
const ACTION_LABEL: Record<FlowAction["type"], string> = {
  subscribe_topic: "Subscribe to a topic",
  unsubscribe_topic: "Unsubscribe from a topic",
  set_property: "Set a property",
};

const KIND = {
  email: { label: "Email", color: "#3b82f6" },
  wait: { label: "Wait", color: "#a855f7" },
  condition: { label: "Condition", color: "#f59e0b" },
  action: { label: "Action", color: "#10b981" },
} as const;

/**
 * The automation canvas: the series drawn as a tree, top to bottom. "+" on a
 * line adds a step there; a condition splits the line into a Yes and a No
 * branch; a click on a step opens it in the panel on the right.
 */
export function FlowBuilder({
  initial,
  initialFlow,
  isNew,
  templates,
  topics,
  forms,
  saving,
  error,
  onSave,
  onClose,
}: {
  initial: FlowSettings;
  initialFlow: FlowNode[];
  isNew: boolean;
  templates: (Option & { subject: string | null })[];
  topics: Option[];
  forms: Option[];
  saving: boolean;
  error: { message: string } | null;
  onSave: (settings: FlowSettings, flow: FlowNode[]) => void;
  onClose: () => void;
}) {
  const [settings, setSettings] = useState(initial);
  const [flow, setFlow] = useState<FlowNode[]>(initialFlow);
  const [selected, setSelected] = useState<string>("trigger");
  const [adding, setAdding] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const change = (next: FlowNode[]) => {
    setFlow(next);
    setDirty(true);
  };
  const set = (patch: Partial<FlowSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setDirty(true);
  };
  const update = (node: FlowNode) => change(replace(flow, node));
  const slotKey = (slot: Slot) => `${slot.parent ?? "root"}:${slot.branch}:${slot.index}`;

  const insert = (slot: Slot, kind: FlowNode["kind"]) => {
    const next = structuredClone(flow);
    const list = listAt(next, slot.parent, slot.branch);
    if (!list) return;
    const id = newId();
    let node: FlowNode;
    if (kind === "email") node = { id, kind, templateId: templates[0]?.id ?? "", subject: "" };
    else if (kind === "wait") node = { id, kind, minutes: 1440 };
    else if (kind === "action") {
      node = { id, kind, action: { type: "set_property", key: "", value: "" } };
    } else {
      // Branches don't merge: what followed the new condition becomes its Yes branch.
      node = {
        id,
        kind,
        test: { type: "opened_last_email" },
        yes: list.splice(slot.index),
        no: [],
      };
    }
    list.splice(slot.index, 0, node);
    change(next);
    setSelected(id);
    setAdding(null);
  };

  const describe = (node: FlowNode): string => {
    if (node.kind === "email") {
      const template = templates.find((t) => t.id === node.templateId);
      return template ? template.name : "Choose a template";
    }
    if (node.kind === "wait") {
      const { amount, unit } = splitWait(node.minutes);
      return `${amount} ${amount === 1 ? unit.slice(0, -1) : unit}`;
    }
    const topicName = (id: string) => topics.find((t) => t.id === id)?.name ?? "choose a topic";
    if (node.kind === "condition") {
      const test = node.test;
      if (test.type === "subscribed_to_topic") return `Subscribed to ${topicName(test.topicId)}?`;
      if (test.type === "property_is") {
        return test.value
          ? `${test.key || "property"} is "${test.value}"?`
          : `Has ${test.key || "a property"}?`;
      }
      return `${TEST_LABEL[test.type]}?`;
    }
    const action = node.action;
    if (action.type === "set_property") return `Set ${action.key || "property"} = ${action.value}`;
    return `${action.type === "subscribe_topic" ? "Subscribe to" : "Unsubscribe from"} ${topicName(action.topicId)}`;
  };

  const incomplete = (node: FlowNode): boolean => {
    if (node.kind === "email") return !templates.some((t) => t.id === node.templateId);
    if (node.kind === "condition") {
      const test = node.test;
      if (test.type === "subscribed_to_topic") return !topics.some((t) => t.id === test.topicId);
      return test.type === "property_is" && test.key.trim() === "";
    }
    if (node.kind === "action") {
      const action = node.action;
      if (action.type === "set_property") return action.key.trim() === "";
      return !topics.some((t) => t.id === action.topicId);
    }
    return node.minutes < 1;
  };
  const anyIncomplete = (list: FlowNode[]): boolean =>
    list.some(
      (node) =>
        incomplete(node) ||
        (node.kind === "condition" && (anyIncomplete(node.yes) || anyIncomplete(node.no))),
    );
  const hasEmail = (list: FlowNode[]): boolean =>
    list.some(
      (node) =>
        node.kind === "email" ||
        (node.kind === "condition" && (hasEmail(node.yes) || hasEmail(node.no))),
    );
  const ready =
    settings.name.trim() !== "" &&
    settings.from.trim() !== "" &&
    settings.topicId !== "" &&
    hasEmail(flow) &&
    !anyIncomplete(flow);

  const line = <div style={{ width: 2, height: 18, background: "var(--ms-line)" }} />;

  const adder = (slot: Slot) => {
    const key = slotKey(slot);
    const full = count(flow) >= 60;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {line}
        {adding === key ? (
          <div
            style={{
              display: "flex",
              gap: 6,
              padding: 6,
              borderRadius: 10,
              border: "1px solid var(--ms-line)",
              background: "var(--ms-surface, #111)",
              flexWrap: "wrap",
              justifyContent: "center",
              maxWidth: 240,
            }}
          >
            {(["email", "wait", "condition", "action"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                onClick={() => insert(slot, kind)}
              >
                {KIND[kind].label}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            aria-label="Add a step here"
            title="Add a step here"
            disabled={full}
            onClick={() => setAdding(key)}
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              border: "1px solid var(--ms-line)",
              background: "var(--ms-surface, #111)",
              color: "inherit",
              cursor: "pointer",
              fontSize: 16,
              lineHeight: 1,
            }}
          >
            +
          </button>
        )}
        {line}
      </div>
    );
  };

  const card = (id: string, color: string, kind: string, text: string, warn: boolean) => (
    <button
      type="button"
      onClick={() => setSelected(id)}
      aria-pressed={selected === id}
      style={{
        width: 230,
        textAlign: "left",
        padding: "10px 12px",
        borderRadius: 10,
        border: `1px solid ${selected === id ? color : "var(--ms-line)"}`,
        boxShadow: selected === id ? `0 0 0 2px ${color}44` : "none",
        borderLeft: `4px solid ${color}`,
        background: "var(--ms-surface, #111)",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.6, color }}>
        {kind}
        {warn ? " · to complete" : ""}
      </div>
      <div
        style={{
          fontSize: 14,
          marginTop: 2,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </button>
  );

  const end = (
    <div
      style={{
        fontSize: 11,
        padding: "3px 10px",
        borderRadius: 999,
        border: "1px solid var(--ms-line)",
        color: "var(--ms-muted)",
      }}
    >
      End
    </div>
  );

  const sequence = (list: FlowNode[], parent: string | null, branch: "yes" | "no") => {
    const last = list[list.length - 1];
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {list.map((node, index) => (
          <div
            key={node.id}
            style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
          >
            {adder({ parent, branch, index })}
            {card(
              node.id,
              KIND[node.kind].color,
              KIND[node.kind].label,
              describe(node),
              incomplete(node),
            )}
            {node.kind === "condition" ? (
              <>
                {line}
                <div style={{ display: "flex", alignItems: "flex-start" }}>
                  {(["yes", "no"] as const).map((side) => (
                    <div
                      key={side}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        padding: "0 14px",
                        borderTop: "2px solid var(--ms-line)",
                        minWidth: 260,
                      }}
                    >
                      <div style={{ width: 2, height: 12, background: "var(--ms-line)" }} />
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: "2px 10px",
                          borderRadius: 999,
                          color: side === "yes" ? "#10b981" : "#ef4444",
                          border: `1px solid ${side === "yes" ? "#10b981" : "#ef4444"}`,
                        }}
                      >
                        {side === "yes" ? "Yes" : "No"}
                      </div>
                      {sequence(node[side], node.id, side)}
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ))}
        {last?.kind === "condition" ? null : (
          <>
            {adder({ parent, branch, index: list.length })}
            {end}
          </>
        )}
      </div>
    );
  };

  const node = selected === "trigger" ? null : find(flow, selected);
  const input = { className: "ms-input", style: { width: "100%" } } as const;
  const topicSelect = (value: string, onChange: (id: string) => void) => (
    <select {...input} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose a topic</option>
      {topics.map((topic) => (
        <option key={topic.id} value={topic.id}>
          {topic.name}
        </option>
      ))}
    </select>
  );

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="ms-btn ms-btn-secondary"
          onClick={() => {
            if (!dirty || window.confirm("Leave without saving your changes?")) onClose();
          }}
        >
          ← Automations
        </button>
        <strong style={{ flex: "1 1 auto", minWidth: 120 }}>
          {settings.name || "New automation"}
        </strong>
        <button
          type="button"
          className="ms-btn ms-btn-primary"
          disabled={!ready || saving}
          onClick={() => onSave(settings, flow)}
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
      <ErrorLine error={error} />
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div
          style={{
            flex: "1 1 420px",
            minWidth: 0,
            overflow: "auto",
            maxHeight: "75vh",
            padding: "24px 16px 40px",
            borderRadius: 12,
            border: "1px solid var(--ms-line)",
            backgroundImage: "radial-gradient(var(--ms-line) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "max-content",
              minWidth: "100%",
            }}
          >
            {card(
              "trigger",
              "#64748b",
              "Trigger",
              settings.formId
                ? `Signs up through ${forms.find((f) => f.id === settings.formId)?.name ?? "a form"}`
                : "Signs up through any form",
              !settings.from.trim() || !settings.topicId || !settings.name.trim(),
            )}
            {sequence(flow, null, "yes")}
          </div>
        </div>

        <div
          style={{
            flex: "0 1 320px",
            minWidth: 260,
            padding: 16,
            borderRadius: 12,
            border: "1px solid var(--ms-line)",
          }}
        >
          {selected === "trigger" || !node ? (
            <>
              <strong>Trigger and settings</strong>
              <Field label="Name">
                <input
                  {...input}
                  value={settings.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </Field>
              <Field label="Starts when someone signs up through">
                <select
                  {...input}
                  value={settings.formId}
                  onChange={(e) => set({ formId: e.target.value })}
                >
                  <option value="">Any form</option>
                  {forms.map((form) => (
                    <option key={form.id} value={form.id}>
                      {form.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="From" hint="On a verified domain. Example: Est8 <hello@est8.app>">
                <input
                  {...input}
                  value={settings.from}
                  onChange={(e) => set({ from: e.target.value })}
                />
              </Field>
              <Field label="Topic" hint="The emails carry this topic's unsubscribe link.">
                {topicSelect(settings.topicId, (topicId) => set({ topicId }))}
              </Field>
              <p style={{ ...muted, marginTop: 14 }}>
                {isNew
                  ? "A new automation is saved as a draft. Turn it on from the list when it is ready."
                  : "Subscribers already in the series carry on from their step. If you delete the step they are on, the series stops for them."}
              </p>
            </>
          ) : (
            <>
              <strong style={{ color: KIND[node.kind].color }}>{KIND[node.kind].label}</strong>
              {node.kind === "email" ? (
                <>
                  <Field label="Template">
                    <select
                      {...input}
                      value={node.templateId}
                      onChange={(e) => update({ ...node, templateId: e.target.value })}
                    >
                      <option value="">Choose a template</option>
                      {templates.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {templates.length === 0 ? (
                    <p style={muted}>
                      No templates yet: create one under Templates for each email of the series.
                    </p>
                  ) : null}
                  <Field label="Subject" hint="Leave empty to use the template's subject.">
                    <input
                      {...input}
                      value={node.subject ?? ""}
                      placeholder={templates.find((t) => t.id === node.templateId)?.subject ?? ""}
                      onChange={(e) => update({ ...node, subject: e.target.value })}
                    />
                  </Field>
                </>
              ) : null}
              {node.kind === "wait" ? (
                <Field label="Wait for">
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      className="ms-input"
                      style={{ width: 90 }}
                      type="number"
                      min={1}
                      value={splitWait(node.minutes).amount}
                      onChange={(e) =>
                        update({
                          ...node,
                          minutes:
                            Math.max(1, Number(e.target.value) || 1) *
                            PER[splitWait(node.minutes).unit],
                        })
                      }
                    />
                    <select
                      className="ms-input"
                      value={splitWait(node.minutes).unit}
                      onChange={(e) =>
                        update({
                          ...node,
                          minutes: splitWait(node.minutes).amount * PER[e.target.value as Unit],
                        })
                      }
                    >
                      <option value="minutes">minutes</option>
                      <option value="hours">hours</option>
                      <option value="days">days</option>
                    </select>
                  </div>
                </Field>
              ) : null}
              {node.kind === "condition" ? (
                <>
                  <Field label="If the subscriber">
                    <select
                      {...input}
                      value={node.test.type}
                      onChange={(e) => {
                        const type = e.target.value as FlowTest["type"];
                        const test: FlowTest =
                          type === "subscribed_to_topic"
                            ? { type, topicId: "" }
                            : type === "property_is"
                              ? { type, key: "", value: "" }
                              : { type };
                        update({ ...node, test });
                      }}
                    >
                      {Object.entries(TEST_LABEL).map(([type, label]) => (
                        <option key={type} value={type}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {node.test.type === "subscribed_to_topic" ? (
                    <Field label="Topic">
                      {topicSelect(node.test.topicId, (topicId) =>
                        update({ ...node, test: { type: "subscribed_to_topic", topicId } }),
                      )}
                    </Field>
                  ) : null}
                  {node.test.type === "property_is" ? (
                    <>
                      <Field label="Property">
                        <input
                          {...input}
                          value={node.test.key}
                          placeholder="plan"
                          onChange={(e) =>
                            update({
                              ...node,
                              test: {
                                type: "property_is",
                                key: e.target.value,
                                value: node.test.type === "property_is" ? node.test.value : "",
                              },
                            })
                          }
                        />
                      </Field>
                      <Field label="Equals" hint="Leave empty to test that the property is set.">
                        <input
                          {...input}
                          value={node.test.value}
                          onChange={(e) =>
                            update({
                              ...node,
                              test: {
                                type: "property_is",
                                key: node.test.type === "property_is" ? node.test.key : "",
                                value: e.target.value,
                              },
                            })
                          }
                        />
                      </Field>
                    </>
                  ) : null}
                  {node.test.type === "opened_last_email" ||
                  node.test.type === "clicked_last_email" ? (
                    <p style={{ ...muted, marginTop: 12 }}>
                      Checks the last email this automation sent. Put a wait before it to give
                      people time. It needs open or click tracking on your sending domain.
                    </p>
                  ) : null}
                </>
              ) : null}
              {node.kind === "action" ? (
                <>
                  <Field label="Do">
                    <select
                      {...input}
                      value={node.action.type}
                      onChange={(e) => {
                        const type = e.target.value as FlowAction["type"];
                        update({
                          ...node,
                          action:
                            type === "set_property"
                              ? { type, key: "", value: "" }
                              : { type, topicId: "" },
                        });
                      }}
                    >
                      {Object.entries(ACTION_LABEL).map(([type, label]) => (
                        <option key={type} value={type}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {node.action.type === "set_property" ? (
                    <>
                      <Field label="Property">
                        <input
                          {...input}
                          value={node.action.key}
                          placeholder="onboarded"
                          onChange={(e) =>
                            update({
                              ...node,
                              action: {
                                type: "set_property",
                                key: e.target.value,
                                value: node.action.type === "set_property" ? node.action.value : "",
                              },
                            })
                          }
                        />
                      </Field>
                      <Field label="Value">
                        <input
                          {...input}
                          value={node.action.value}
                          onChange={(e) =>
                            update({
                              ...node,
                              action: {
                                type: "set_property",
                                key: node.action.type === "set_property" ? node.action.key : "",
                                value: e.target.value,
                              },
                            })
                          }
                        />
                      </Field>
                    </>
                  ) : (
                    <Field label="Topic">
                      {topicSelect(node.action.topicId, (topicId) =>
                        update({
                          ...node,
                          action: {
                            type:
                              node.action.type === "unsubscribe_topic"
                                ? "unsubscribe_topic"
                                : "subscribe_topic",
                            topicId,
                          },
                        }),
                      )}
                    </Field>
                  )}
                </>
              ) : null}
              <button
                type="button"
                className="ms-btn ms-btn-secondary ms-btn-sm"
                style={{ marginTop: 18 }}
                onClick={() => {
                  if (
                    node.kind !== "condition" ||
                    node.yes.length + node.no.length === 0 ||
                    window.confirm("Delete this condition and every step in its branches?")
                  ) {
                    change(without(flow, node.id));
                    setSelected("trigger");
                  }
                }}
              >
                Delete step
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
