/**
 * The hero's system map (system-map.tsx): the parts most products are made
 * of, the lines between them, and the flows that light up in turn. Pure
 * data and helpers, so the map renders the same on the server and the
 * client and can be tested without a DOM (tests/unit/system-map.test.ts).
 *
 * It is deliberately general: no project, client or domain. Each part lists
 * tools from the Tech stack (src/content/skills.ts); the test fails if one
 * isn't there, so the map can't claim a tool the stack doesn't.
 *
 * Coordinates are in a 384 x 272 box, the size of the hero slot.
 */

export const MAP_SIZE = { width: 384, height: 272 } as const;

export type NodeId =
  "web" | "mobile" | "api" | "queue" | "data" | "ai" | "integrations";

export type MapNode = {
  id: NodeId;
  label: string;
  x: number;
  y: number;
  /** What this part does, in a few words. */
  role: string;
  /** Tools for this part, each one listed in src/content/skills.ts. */
  tools: readonly string[];
};

export const NODES: readonly MapNode[] = [
  {
    id: "web",
    label: "Web",
    x: 52,
    y: 64,
    role: "Web apps and dashboards",
    tools: ["React", "Next.js", "Vue.js", "Livewire"],
  },
  {
    id: "mobile",
    label: "Mobile",
    x: 52,
    y: 192,
    role: "Apps for iOS and Android",
    tools: ["React Native", "Flutter"],
  },
  {
    id: "api",
    label: "API",
    x: 192,
    y: 128,
    role: "The core: rules, auth and data access",
    tools: ["Laravel", "Node.js", "NestJS", "GraphQL"],
  },
  {
    id: "ai",
    label: "AI",
    x: 326,
    y: 40,
    role: "Model features inside the product",
    tools: ["OpenAI API", "Claude API", "Structured output", "Evals"],
  },
  {
    id: "integrations",
    label: "Integrations",
    x: 326,
    y: 128,
    role: "Payments, stores and other systems",
    tools: ["Stripe", "Shopify", "Odoo", "Webhooks"],
  },
  {
    id: "queue",
    label: "Queue",
    x: 192,
    y: 232,
    role: "Background work that retries safely",
    tools: ["Queues and scheduled jobs", "RabbitMQ / Kafka", "Redis"],
  },
  {
    id: "data",
    label: "Data",
    x: 326,
    y: 232,
    role: "Storage that stays consistent",
    tools: ["PostgreSQL", "MySQL", "Redis", "MongoDB"],
  },
];

/** Undirected lines between parts. */
export const EDGES: readonly (readonly [NodeId, NodeId])[] = [
  ["web", "api"],
  ["mobile", "api"],
  ["api", "ai"],
  ["api", "integrations"],
  ["api", "queue"],
  ["api", "data"],
  ["queue", "data"],
  ["queue", "integrations"],
];

export type Flow = {
  /** The parts the signal passes through, in order. */
  path: readonly NodeId[];
  /** What happened, shown in the status line. */
  label: string;
  /** How it ended. */
  result: string;
};

/** Everyday things a product does, one after another. */
export const FLOWS: readonly Flow[] = [
  { path: ["web", "api", "data"], label: "page request", result: "200 OK" },
  {
    path: ["integrations", "api", "data"],
    label: "webhook in",
    result: "stored once",
  },
  { path: ["mobile", "api", "queue"], label: "upload", result: "job queued" },
  { path: ["queue", "integrations"], label: "job runs", result: "synced" },
  {
    path: ["web", "api", "ai"],
    label: "ask a question",
    result: "answer streamed",
  },
  { path: ["queue", "data"], label: "nightly job", result: "report ready" },
];

/** How long each flow stays lit, in ms. */
export const FLOW_MS = 2600;

export function nodeById(id: NodeId): MapNode {
  const node = NODES.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`unknown node ${id}`);
  return node;
}

export function edgeKey(a: NodeId, b: NodeId): string {
  return [a, b].sort().join("-");
}

const EDGE_KEYS = new Set(EDGES.map(([a, b]) => edgeKey(a, b)));

export function hasEdge(a: NodeId, b: NodeId): boolean {
  return EDGE_KEYS.has(edgeKey(a, b));
}

/** The flow's steps as directed segments, in order. */
export function segmentsOf(flow: Flow): [NodeId, NodeId][] {
  return flow.path.slice(1).map((to, index) => [flow.path[index]!, to]);
}

/** Keys of the lines touching a part, for the hover highlight. */
export function edgesOf(id: NodeId): Set<string> {
  return new Set(
    EDGES.filter(([a, b]) => a === id || b === id).map(([a, b]) =>
      edgeKey(a, b),
    ),
  );
}

/** The next flow, wrapping round. */
export function nextFlow(index: number): number {
  return (index + 1) % FLOWS.length;
}

/** "web → api → data", using the parts' labels. */
export function describePath(flow: Flow): string {
  return flow.path.map((id) => nodeById(id).label.toLowerCase()).join(" → ");
}
