import { describe, expect, it } from "vitest";
import {
  CAPACITY,
  INITIAL,
  LANES,
  RULES,
  tick,
  type State,
} from "@/components/home/dispatch-board-model";

/** Run the simulation until the next assignment and return that state. */
function nextAssignment(state: State): State {
  let current = tick(state);
  while (current.phase !== "assign") current = tick(current);
  return current;
}

describe("hero dispatch board simulation", () => {
  it("walks idle → scan (every lane) → check (every rule) → assign → idle", () => {
    const phases: string[] = [];
    let state = INITIAL;
    do {
      state = tick(state);
      phases.push(state.phase);
    } while (state.phase !== "idle");

    expect(phases.filter((phase) => phase === "scan")).toHaveLength(
      LANES.length + 1,
    );
    expect(phases.filter((phase) => phase === "check")).toHaveLength(
      RULES.length + 1,
    );
    expect(phases.filter((phase) => phase === "assign")).toHaveLength(1);
  });

  it("assigns the head of the queue to the least-loaded eligible lane, over many cycles", () => {
    let state = INITIAL;
    for (let cycle = 0; cycle < 200; cycle++) {
      const before = tick(state); // scan starts: verdicts and target are planned
      const head = before.queue[0]!;
      const assigned = nextAssignment(state);
      const target = assigned.target;

      expect(assigned.verdicts[target]!.ok).toBe(true);
      const eligibleLoads = before.lanes.map((load, index) =>
        before.verdicts[index]!.ok ? load.length : Infinity,
      );
      expect(before.lanes[target]!.length).toBe(Math.min(...eligibleLoads));
      expect(assigned.fresh).toEqual({ lane: target, job: head });
      expect(assigned.lanes[target]!.at(-1)).toBe(head);

      state = tick(assigned);
      expect(state.phase).toBe("idle");
      expect(state.queue).toHaveLength(3);
      expect(state.queue[0]).toBe(head + 1);
      for (const load of state.lanes)
        expect(load.length).toBeLessThanOrEqual(CAPACITY);
    }
  });

  it("rejects a full lane for capacity", () => {
    const full: State = {
      ...INITIAL,
      lanes: [[1, 2, 3, 4], [5], [6], [7], [8]],
    };
    expect(tick(full).verdicts[0]).toEqual({ ok: false, reason: "capacity" });
  });

  it("is deterministic, so server and client render the same board", () => {
    expect(nextAssignment(INITIAL)).toEqual(nextAssignment(INITIAL));
  });
});
