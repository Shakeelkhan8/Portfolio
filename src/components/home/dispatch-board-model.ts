/**
 * The simulated auto-dispatch behind the hero's DispatchBoard: a pure
 * reducer with a seeded PRNG, so it renders the same on the server and the
 * client and can be tested without a DOM (tests/unit/dispatch-board.test.ts).
 *
 * Each cycle: idle → scan (one lane at a time) → check (the named rules) →
 * assign (the job lands on the least-loaded eligible lane) → idle, with one
 * delivery elsewhere so the board never fills up.
 */

export const LANES = [
  { id: "DRV-03", zone: "Z1" },
  { id: "DRV-07", zone: "Z2" },
  { id: "DRV-11", zone: "Z2" },
  { id: "DRV-14", zone: "Z3" },
  { id: "DRV-19", zone: "Z4" },
] as const;

export const CAPACITY = 4;
/** Four of the twelve rules, shown by name; the rest are counted. */
export const RULES = [
  "zone",
  "availability",
  "sla window",
  "cod limit",
] as const;
export const TOTAL_RULES = 12;

export type Phase = "idle" | "scan" | "check" | "assign";
export type Verdict = { ok: true } | { ok: false; reason: string };

export type State = {
  phase: Phase;
  queue: number[];
  lanes: number[][];
  /** Lanes revealed so far in the scan. */
  scanned: number;
  verdicts: Verdict[];
  target: number;
  rulesPassed: number;
  /** The block that just landed, shown in the accent until the next cycle. */
  fresh: { lane: number; job: number } | null;
  seed: number;
};

export const INITIAL: State = {
  phase: "idle",
  queue: [842, 843, 844],
  lanes: [[831, 836], [829, 841], [833, 835, 838], [827], [839, 840]],
  scanned: 0,
  verdicts: LANES.map(() => ({ ok: true })),
  target: 1,
  rulesPassed: RULES.length,
  fresh: { lane: 1, job: 841 },
  seed: 7,
};

/** mulberry32: a tiny deterministic PRNG, so the reducer stays pure. */
function random(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, seed + 1];
}

/** Decide, for the job at the head of the queue, which lanes may take it. */
function plan(state: State): Pick<State, "verdicts" | "target" | "seed"> {
  let seed = state.seed;
  const verdicts: Verdict[] = state.lanes.map((load) => {
    if (load.length >= CAPACITY) return { ok: false, reason: "capacity" };
    let roll: number;
    [roll, seed] = random(seed);
    if (roll < 0.25) return { ok: false, reason: "zone" };
    if (roll < 0.38) return { ok: false, reason: "sla" };
    return { ok: true };
  });

  // Always leave the job somewhere to go: the emptiest lane is eligible.
  if (!verdicts.some((verdict) => verdict.ok)) {
    const emptiest = state.lanes.reduce(
      (best, load, index) =>
        load.length < state.lanes[best]!.length ? index : best,
      0,
    );
    verdicts[emptiest] = { ok: true };
  }

  // Least-loaded eligible lane wins; ties go to the first.
  let target = -1;
  verdicts.forEach((verdict, index) => {
    if (!verdict.ok) return;
    if (
      target === -1 ||
      state.lanes[index]!.length < state.lanes[target]!.length
    ) {
      target = index;
    }
  });

  return { verdicts, target, seed };
}

export function tick(state: State): State {
  switch (state.phase) {
    case "idle":
      return {
        ...state,
        ...plan(state),
        phase: "scan",
        scanned: 0,
        rulesPassed: 0,
        fresh: null,
      };
    case "scan":
      return state.scanned < LANES.length
        ? { ...state, scanned: state.scanned + 1 }
        : { ...state, phase: "check" };
    case "check":
      if (state.rulesPassed < RULES.length) {
        return { ...state, rulesPassed: state.rulesPassed + 1 };
      }
      {
        const job = state.queue[0]!;
        const lanes = state.lanes.map((load, index) =>
          index === state.target ? [...load, job] : load,
        );
        return {
          ...state,
          phase: "assign",
          lanes,
          fresh: { lane: state.target, job },
        };
      }
    case "assign": {
      // One delivery elsewhere keeps the board from filling up.
      const [roll, seed] = random(state.seed);
      const candidates = state.lanes
        .map((load, index) => ({ load, index }))
        .filter(({ load, index }) => index !== state.target && load.length > 1);
      const delivered = candidates.length
        ? candidates[Math.floor(roll * candidates.length)]!.index
        : -1;
      const lanes = state.lanes.map((load, index) =>
        index === delivered ? load.slice(1) : load,
      );
      const queue = [
        ...state.queue.slice(1),
        state.queue[state.queue.length - 1]! + 1,
      ];
      return { ...state, phase: "idle", lanes, queue, scanned: 0, seed };
    }
  }
}

/** Milliseconds each step stays on screen. */
export function holdFor(state: State): number {
  switch (state.phase) {
    case "idle":
      return 1400;
    case "scan":
      return 210;
    case "check":
      return 230;
    case "assign":
      return 1500;
  }
}

export const jobLabel = (job: number) => `JOB-${String(job).padStart(4, "0")}`;
