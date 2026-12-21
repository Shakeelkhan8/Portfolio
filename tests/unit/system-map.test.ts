import { describe, expect, it } from "vitest";
import {
  EDGES,
  FLOWS,
  MAP_SIZE,
  NODES,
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

  // The map must not claim a tool the Tech stack doesn't list.
  it("only lists tools from the tech stack", () => {
    const missing = NODES.flatMap((node) =>
      node.tools
        .filter((tool) => !stack.has(tool))
        .map((tool) => `${node.id}: ${tool}`),
    );
    expect(missing).toEqual([]);
  });

  it("keeps every part inside the box", () => {
    for (const node of NODES) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(MAP_SIZE.width);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(MAP_SIZE.height);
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

  it("wraps round to the first flow", () => {
    expect(nextFlow(FLOWS.length - 1)).toBe(0);
    expect(nextFlow(0)).toBe(1);
  });

  it("describes a flow by its parts", () => {
    expect(describePath(FLOWS[0]!)).toBe("web → api → data");
  });
});
