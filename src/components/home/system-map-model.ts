/**
 * The hero's system map (system-map.tsx): the parts most products are made
 * of, grouped into zones, the lines between them, and the flows that run in
 * turn, each with a small trace of the steps it takes. Pure data and
 * helpers, so the map renders the same on the server and the client and can
 * be tested without a DOM (tests/unit/system-map.test.ts).
 *
 * It is deliberately general: no project, client or domain, and no timings
 * (a made-up millisecond figure would read as a measurement). Each part's
 * tools come from the Tech stack (src/content/skills.ts), and every practice
 * a trace step names (idempotency, retries, spend limits...) is one the stack
 * lists; the test fails otherwise.
 *
 * Coordinates are in a 384 x 248 box, the size of the hero slot.
 */

export const MAP_SIZE = { width: 384, height: 248 } as const;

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
  /** The card's second line: a short form of `tools`, parts joined by " · ". */
  stack: string;
};

export type Zone = {
  label: string;
  x: number;
  width: number;
};

/** Three columns: what people use, the backend, and what it talks to. */
export const ZONES: readonly Zone[] = [
  { label: "Clients", x: 2, width: 116 },
  { label: "Backend", x: 134, width: 116 },
  { label: "Data & services", x: 266, width: 116 },
];

export const NODES: readonly MapNode[] = [
  {
    id: "web",
    label: "Web",
    x: 60,
    y: 64,
    role: "Web apps and dashboards",
    tools: ["React", "Next.js", "Vue.js", "Livewire"],
    stack: "React · Next.js",
  },
  {
    id: "mobile",
    label: "Mobile",
    x: 60,
    y: 172,
    role: "Apps for iOS and Android",
    tools: ["React Native", "Flutter"],
    stack: "React Native",
  },
  {
    id: "api",
    label: "API",
    x: 192,
    y: 92,
    role: "The core: rules, auth and data access",
    tools: ["Laravel", "Node.js", "NestJS", "GraphQL"],
    stack: "Laravel · Node.js",
  },
  {
    id: "queue",
    label: "Queue",
    x: 192,
    y: 184,
    role: "Background work that retries safely",
    tools: ["Queues and scheduled jobs", "RabbitMQ / Kafka", "Redis"],
    stack: "Redis · Kafka",
  },
  {
    id: "ai",
    label: "AI",
    x: 324,
    y: 40,
    role: "Model features inside the product",
    tools: ["OpenAI API", "Claude API", "Structured output", "Evals"],
    stack: "OpenAI · Claude",
  },
  {
    id: "integrations",
    label: "Integrations",
    x: 324,
    y: 116,
    role: "Payments, stores and other systems",
    tools: ["Stripe", "Shopify", "Odoo", "Webhooks"],
    stack: "Stripe · Shopify",
  },
  {
    id: "data",
    label: "Data",
    x: 324,
    y: 192,
    role: "Storage that stays consistent",
    tools: ["PostgreSQL", "MySQL", "Redis", "MongoDB"],
    stack: "PostgreSQL",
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

/**
 * One step of a flow's trace, placed on a 0..1 timeline. `practice`, when
 * set, is the Tech stack item the step puts into practice.
 */
export type Span = {
  name: string;
  start: number;
  end: number;
  /** The part doing the work. */
  node: NodeId;
  /** A step that fails on purpose, so the next one can recover. */
  failed?: boolean;
  practice?: string;
};

export type Flow = {
  /** The parts the signal passes through, in order. */
  path: readonly NodeId[];
  /** What happened, shown in the trace header. */
  label: string;
  /** How it ended. */
  result: string;
  /** The steps, first one spanning the whole flow. */
  spans: readonly Span[];
};

/** Everyday things a product does, one after another. */
export const FLOWS: readonly Flow[] = [
  {
    path: ["web", "api", "data"],
    label: "Page request",
    result: "200 OK",
    spans: [
      { name: "GET /dashboard", start: 0, end: 1, node: "web" },
      {
        name: "tenant-scoped auth",
        start: 0.06,
        end: 0.3,
        node: "api",
        practice: "Multi-tenancy",
      },
      {
        name: "indexed query",
        start: 0.3,
        end: 0.72,
        node: "data",
        practice: "Indexing",
      },
      { name: "render", start: 0.72, end: 0.96, node: "web" },
    ],
  },
  {
    path: ["integrations", "api", "data"],
    label: "Webhook in",
    result: "Stored once",
    spans: [
      { name: "POST /webhooks", start: 0, end: 1, node: "integrations" },
      { name: "verify signature", start: 0.05, end: 0.24, node: "api" },
      {
        name: "idempotency check",
        start: 0.24,
        end: 0.44,
        node: "api",
        practice: "Idempotent webhooks",
      },
      {
        name: "atomic write",
        start: 0.44,
        end: 0.84,
        node: "data",
      },
      { name: "ack 200", start: 0.84, end: 0.95, node: "api" },
    ],
  },
  {
    path: ["mobile", "api", "queue"],
    label: "Upload",
    result: "Queued",
    spans: [
      { name: "POST /uploads", start: 0, end: 1, node: "mobile" },
      {
        name: "validate · RBAC",
        start: 0.06,
        end: 0.34,
        node: "api",
        practice: "RBAC",
      },
      {
        name: "enqueue processing",
        start: 0.34,
        end: 0.62,
        node: "queue",
        practice: "Queues and scheduled jobs",
      },
      { name: "respond 202", start: 0.62, end: 0.9, node: "api" },
    ],
  },
  {
    path: ["queue", "integrations"],
    label: "Sync job",
    result: "Recovered on retry",
    spans: [
      { name: "job · push order", start: 0, end: 1, node: "queue" },
      {
        name: "try 1 · timeout",
        start: 0.05,
        end: 0.34,
        node: "integrations",
        failed: true,
      },
      { name: "back off", start: 0.34, end: 0.5, node: "queue" },
      { name: "try 2 · 200 OK", start: 0.5, end: 0.86, node: "integrations" },
    ],
  },
  {
    path: ["web", "api", "ai"],
    label: "AI answer",
    result: "Streamed",
    spans: [
      { name: "POST /ask", start: 0, end: 1, node: "web" },
      {
        name: "spend limit check",
        start: 0.05,
        end: 0.18,
        node: "api",
        practice: "Spend limits",
      },
      {
        name: "model · structured",
        start: 0.18,
        end: 0.74,
        node: "ai",
        practice: "Structured output",
      },
      { name: "stream to client", start: 0.42, end: 0.95, node: "web" },
    ],
  },
  {
    path: ["queue", "data"],
    label: "Nightly report",
    result: "Report ready",
    spans: [
      { name: "scheduled job", start: 0, end: 1, node: "queue" },
      {
        name: "read in batches",
        start: 0.06,
        end: 0.62,
        node: "data",
        practice: "Batch processing",
      },
      { name: "write report", start: 0.62, end: 0.9, node: "data" },
    ],
  },
];

/** The longest step name the trace column shows without cutting it. */
export const SPAN_NAME_MAX = 19;

/** How long each flow stays on screen, in ms. */
export const FLOW_MS = 5000;
/** The share of a flow the signal takes to cross its path. */
export const TRAVEL_SHARE = 0.5;
/** The share of a flow the trace takes to draw. */
export const TRACE_SHARE = 0.7;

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

/**
 * When the signal reaches each part of the path, as a share of the flow
 * (0 for the first part, TRAVEL_SHARE for the last).
 */
export function arrivalTimes(flow: Flow): number[] {
  const steps = flow.path.length - 1;
  return flow.path.map((_, index) =>
    steps === 0 ? 0 : (index / steps) * TRAVEL_SHARE,
  );
}
