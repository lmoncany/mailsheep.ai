/**
 * An automation's steps, as the canvas builder draws them: a tree. Steps run
 * top to bottom; a condition splits into a "yes" and a "no" branch, and a
 * branch that ends, ends the series for that contact (branches don't merge).
 */

export type FlowTest =
  /** The contact opened (or clicked in) the last email this series sent them. */
  | { type: "opened_last_email" }
  /** The contact clicked a link in the last email this series sent them. */
  | { type: "clicked_last_email" }
  | { type: "subscribed_to_topic"; topicId: string }
  /** A contact property equals a value (case-insensitive); an empty value tests "is set". */
  | { type: "property_is"; key: string; value: string };

export type FlowAction =
  | { type: "subscribe_topic"; topicId: string }
  | { type: "unsubscribe_topic"; topicId: string }
  | { type: "set_property"; key: string; value: string };

export type FlowNode =
  | { id: string; kind: "email"; templateId: string; subject?: string | null }
  | { id: string; kind: "wait"; minutes: number }
  | { id: string; kind: "action"; action: FlowAction }
  | { id: string; kind: "condition"; test: FlowTest; yes: FlowNode[]; no: FlowNode[] };

export const FLOW_MAX_NODES = 60;
export const FLOW_MAX_DEPTH = 6;

/** Every node of a flow, branches included, in reading order. */
export function flowNodes(flow: readonly FlowNode[]): FlowNode[] {
  const out: FlowNode[] = [];
  const walk = (list: readonly FlowNode[]) => {
    for (const node of list) {
      out.push(node);
      if (node.kind === "condition") {
        walk(node.yes);
        walk(node.no);
      }
    }
  };
  walk(flow);
  return out;
}

function depthOf(flow: readonly FlowNode[]): number {
  let deepest = 1;
  for (const node of flow) {
    if (node.kind === "condition") {
      deepest = Math.max(deepest, 1 + depthOf(node.yes), 1 + depthOf(node.no));
    }
  }
  return deepest;
}

/** Why a flow can't be saved, or null when it can. */
export function flowProblem(flow: readonly FlowNode[]): string | null {
  const nodes = flowNodes(flow);
  if (nodes.length === 0) return "Add at least one step.";
  if (nodes.length > FLOW_MAX_NODES) return `An automation can have ${FLOW_MAX_NODES} steps.`;
  if (depthOf(flow) > FLOW_MAX_DEPTH) return "Conditions are nested too deep.";
  if (new Set(nodes.map((n) => n.id)).size !== nodes.length) return "Two steps share an id.";
  if (!nodes.some((n) => n.kind === "email")) return "An automation needs at least one email.";
  // Branches don't merge, so nothing can follow a condition in its own list.
  const conditionLast = (list: readonly FlowNode[]): boolean =>
    list.every(
      (node, index) =>
        node.kind !== "condition" ||
        (index === list.length - 1 && conditionLast(node.yes) && conditionLast(node.no)),
    );
  if (!conditionLast(flow)) return "Steps after a condition must go inside its branches.";
  return null;
}

/** The list a node sits in, and its place there. */
function locate(
  flow: readonly FlowNode[],
  id: string,
): { list: readonly FlowNode[]; index: number } | null {
  for (let index = 0; index < flow.length; index += 1) {
    const node = flow[index];
    if (!node) continue;
    if (node.id === id) return { list: flow, index };
    if (node.kind === "condition") {
      const found = locate(node.yes, id) ?? locate(node.no, id);
      if (found) return found;
    }
  }
  return null;
}

export function findNode(flow: readonly FlowNode[], id: string): FlowNode | null {
  const at = locate(flow, id);
  return at ? (at.list[at.index] ?? null) : null;
}

/** The step after a node in its own list; null when the node ends its branch. */
export function nodeAfter(flow: readonly FlowNode[], id: string): FlowNode | null {
  const at = locate(flow, id);
  return at ? (at.list[at.index + 1] ?? null) : null;
}

/** The flow of an automation saved before the builder: its steps, in a line. */
export function flowFromSteps(
  steps: readonly {
    position: number;
    kind: string;
    templateId: string | null;
    subject: string | null;
    waitMinutes: number | null;
  }[],
): FlowNode[] {
  return [...steps]
    .sort((a, b) => a.position - b.position)
    .flatMap((step): FlowNode[] => {
      const id = `s${step.position}`;
      if (step.kind === "wait") return [{ id, kind: "wait", minutes: step.waitMinutes ?? 0 }];
      if (!step.templateId) return [];
      return [{ id, kind: "email", templateId: step.templateId, subject: step.subject }];
    });
}

/** Reads a stored flow, dropping anything that isn't one (the column is free-form JSON). */
export function parseFlow(value: unknown, depth = 1): FlowNode[] {
  if (!Array.isArray(value) || depth > FLOW_MAX_DEPTH) return [];
  const out: FlowNode[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const node = raw as Record<string, unknown>;
    const id = typeof node.id === "string" ? node.id : null;
    if (!id) continue;
    if (node.kind === "email" && typeof node.templateId === "string") {
      out.push({
        id,
        kind: "email",
        templateId: node.templateId,
        subject: typeof node.subject === "string" ? node.subject : null,
      });
    } else if (node.kind === "wait" && typeof node.minutes === "number") {
      out.push({ id, kind: "wait", minutes: node.minutes });
    } else if (node.kind === "action" && node.action && typeof node.action === "object") {
      out.push({ id, kind: "action", action: node.action as FlowAction });
    } else if (node.kind === "condition" && node.test && typeof node.test === "object") {
      out.push({
        id,
        kind: "condition",
        test: node.test as FlowTest,
        yes: parseFlow(node.yes, depth + 1),
        no: parseFlow(node.no, depth + 1),
      });
    }
  }
  return out;
}
