import { describe, expect, it } from "vitest";
import {
  EDGES,
  FLOWS,
  MAP_SIZE,
  SPAN_NAME_MAX,
  NODES,
  TRAVEL_SHARE,
  ZONES,
  arrivalTimes,
  describePath,
  edgeKey,
  edgesOf,
  hasEdge,
  nextFlow,
  segmentsOf,
} from "@/components/home/system-map-model";
import { skillGroups } from "@/content/skills";

describe("hero system map", () => {
  const stack = new Set(skillGroups.flatMap((group) => group.skills));

  // The map must not claim anything the Tech stack doesn't list.
  it("only lists tools from the tech stack", () => {
    const missing = NODES.flatMap((node) =>
      node.tools
        .filter((tool) => !stack.has(tool))
        .map((tool) => `${node.id}: ${tool}`),
    );
    expect(missing).toEqual([]);
  });

  it("shortens each card's stack from its own tools", () => {
    const unknown = NODES.flatMap((node) =>
      node.stack
        .split(" · ")
        .filter((part) => !node.tools.some((tool) => tool.includes(part)))
        .map((part) => `${node.id}: ${part}`),
    );
    expect(unknown).toEqual([]);
  });

  it("only names practices from the tech stack", () => {
    const missing = FLOWS.flatMap((flow) =>
      flow.spans
        .filter((span) => span.practice && !stack.has(span.practice))
        .map((span) => `${flow.label}: ${span.practice}`),
    );
    expect(missing).toEqual([]);
  });

  it("places every part inside its zone and the box", () => {
    for (const node of NODES) {
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(MAP_SIZE.height);
      const zone = ZONES.find(
        (candidate) =>
          node.x > candidate.x && node.x < candidate.x + candidate.width,
      );
      expect(zone, node.id).toBeDefined();
    }
    for (const zone of ZONES) {
      expect(zone.x).toBeGreaterThanOrEqual(0);
      expect(zone.x + zone.width).toBeLessThanOrEqual(MAP_SIZE.width);
    }
  });

  it("draws every flow along existing lines", () => {
    const broken = FLOWS.flatMap((flow) =>
      segmentsOf(flow)
        .filter(([from, to]) => !hasEdge(from, to))
        .map(([from, to]) => `${flow.label}: ${from}-${to}`),
    );
    expect(broken).toEqual([]);
  });

  it("keeps each trace on its timeline and its path", () => {
    for (const flow of FLOWS) {
      const [root, ...steps] = flow.spans;
      expect(root, flow.label).toMatchObject({ start: 0, end: 1 });
      expect(steps.length, flow.label).toBeGreaterThan(1);
      for (const span of flow.spans) {
        expect(span.start, span.name).toBeGreaterThanOrEqual(0);
        expect(span.end, span.name).toBeLessThanOrEqual(1);
        expect(span.end, span.name).toBeGreaterThan(span.start);
        expect(flow.path, span.name).toContain(span.node);
      }
    }
  });

  it("keeps every step name short enough for the trace column", () => {
    const long = FLOWS.flatMap((flow) =>
      flow.spans
        .filter((span) => span.name.length > SPAN_NAME_MAX)
        .map((span) => span.name),
    );
    expect(long).toEqual([]);
  });

  // A failure is only shown when the trace also shows the recovery.
  it("follows every failed step with a later successful one", () => {
    for (const flow of FLOWS) {
      flow.spans.forEach((span, index) => {
        if (!span.failed) return;
        const later = flow.spans.slice(index + 1);
        expect(
          later.some((next) => !next.failed && next.start >= span.end),
          `${flow.label}: ${span.name}`,
        ).toBe(true);
      });
    }
  });

  it("connects every part to something", () => {
    const touched = new Set(EDGES.flat());
    expect(NODES.filter((node) => !touched.has(node.id))).toEqual([]);
  });

  it("finds the lines of a part", () => {
    expect([...edgesOf("queue")].sort()).toEqual(
      [
        edgeKey("api", "queue"),
        edgeKey("queue", "data"),
        edgeKey("queue", "integrations"),
      ].sort(),
    );
  });

  it("splits a flow into ordered segments", () => {
    expect(segmentsOf(FLOWS[0]!)).toEqual([
      ["web", "api"],
      ["api", "data"],
    ]);
  });

  it("times the signal's arrival at each part", () => {
    expect(arrivalTimes(FLOWS[0]!)).toEqual([
      0,
      TRAVEL_SHARE / 2,
      TRAVEL_SHARE,
    ]);
  });

  it("wraps round to the first flow", () => {
    expect(nextFlow(FLOWS.length - 1)).toBe(0);
    expect(nextFlow(0)).toBe(1);
  });

  it("describes a flow by its parts", () => {
    expect(describePath(FLOWS[0]!)).toBe("web → api → data");
  });
});
