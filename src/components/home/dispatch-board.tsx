"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useReducer, useRef, useState } from "react";
import {
  CAPACITY,
  INITIAL,
  LANES,
  RULES,
  TOTAL_RULES,
  holdFor,
  jobLabel,
  tick,
} from "@/components/home/dispatch-board-model";
import { cn } from "@/lib/utils";

/**
 * Hero visual: a small, simulated auto-dispatch board (docs/DESIGN.md).
 *
 * It replaces the particle star. Instead of decoration it shows the kind of
 * system the work is about: the next shipment in the queue is checked
 * against each driver's eligibility rules, rejected lanes say why, and the
 * job lands on the least-loaded eligible driver. The two facts in the
 * footer are real (CV / Elityx experience); the jobs and drivers are not,
 * and the header says "simulated".
 *
 * Motion: one allocation every few seconds, colour and opacity only. It
 * pauses while the hero is off screen or the tab is hidden, and with
 * reduced motion it never starts: the static board still shows the last
 * assignment. The simulation itself is pure (dispatch-board-model.ts).
 */

export function DispatchBoard({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [state, step] = useReducer(tick, INITIAL);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry?.isIntersecting ?? false),
      { threshold: 0.25 },
    );
    observer.observe(root);
    const syncVisibility = () =>
      setPageVisible(document.visibilityState === "visible");
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const running = onScreen && pageVisible && !reduceMotion;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(step, holdFor(state));
    return () => window.clearTimeout(timer);
  }, [running, state]);

  const active = state.phase !== "idle";
  const headJob = state.queue[0]!;
  const lastJob = state.fresh?.job ?? null;
  const lastLane = state.fresh ? LANES[state.fresh.lane]!.id : null;

  return (
    <figure
      ref={rootRef}
      className={cn(
        "w-full max-w-[24rem] font-mono text-[11px] leading-none",
        className,
      )}
    >
      <div
        role="img"
        aria-label="Simulated auto-dispatch board: the next shipment is checked against each driver's eligibility rules and assigned to the least-loaded eligible driver."
      >
        <div className="flex items-center justify-between border-b border-foreground/15 pb-3 tracking-[0.14em] uppercase">
          <span className="text-foreground/80">Auto-dispatch</span>
          <span className="flex items-center gap-2 text-foreground/40">
            <span
              className={cn(
                "size-1.5 rounded-full bg-signal transition-opacity duration-500",
                running ? "opacity-100" : "opacity-40",
              )}
            />
            Simulated
          </span>
        </div>

        <div className="flex items-center gap-3 border-b border-foreground/[0.07] py-3.5">
          <span className="w-14 shrink-0 tracking-[0.14em] text-foreground/40 uppercase">
            Queue
          </span>
          <ul className="flex gap-1.5">
            {state.queue.map((job, index) => (
              <li
                key={job}
                className={cn(
                  "dispatch-in rounded-[3px] border px-1.5 py-1 transition-colors duration-300",
                  index === 0 && active
                    ? "border-signal/70 text-signal"
                    : "border-foreground/12 text-foreground/45",
                )}
              >
                {jobLabel(job)}
              </li>
            ))}
          </ul>
        </div>

        <ul>
          {LANES.map((lane, index) => {
            const load = state.lanes[index]!;
            const verdict = state.verdicts[index]!;
            const revealed =
              state.phase === "scan" ? index < state.scanned : active;
            const scanning =
              state.phase === "scan" && index === state.scanned - 1;
            const chosen =
              (state.phase === "check" || state.phase === "assign") &&
              index === state.target;
            return (
              <li
                key={lane.id}
                className={cn(
                  "relative grid grid-cols-[3.75rem_1.5rem_1fr_4.5rem] items-center gap-2 border-b border-foreground/[0.07] py-2.5 transition-colors duration-300",
                  scanning && "bg-foreground/[0.035]",
                  chosen && "bg-signal/[0.06]",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-y-0 left-0 w-px bg-signal transition-opacity duration-300",
                    chosen ? "opacity-100" : "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "pl-2.5",
                    chosen ? "text-foreground" : "text-foreground/70",
                  )}
                >
                  {lane.id}
                </span>
                <span className="text-foreground/35">{lane.zone}</span>
                <span className="flex gap-1">
                  {Array.from({ length: CAPACITY }, (_, slot) => {
                    const job = load[slot];
                    const isFresh =
                      job !== undefined &&
                      state.fresh?.lane === index &&
                      state.fresh.job === job;
                    return (
                      <span
                        key={job ?? `empty-${slot}`}
                        className={cn(
                          "h-2 w-6 rounded-[2px] transition-colors duration-700",
                          job === undefined
                            ? "border border-foreground/10"
                            : isFresh
                              ? "dispatch-land bg-signal"
                              : "bg-foreground/25",
                        )}
                      />
                    );
                  })}
                </span>
                <span className="text-right">
                  {chosen ? (
                    <span className="text-signal">assign</span>
                  ) : revealed ? (
                    verdict.ok ? (
                      <span className="text-foreground/60">eligible</span>
                    ) : (
                      <span className="text-foreground/30">
                        × {verdict.reason}
                      </span>
                    )
                  ) : (
                    <span className="text-foreground/35">
                      {load.length}/{CAPACITY}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3.5">
          <span className="w-14 shrink-0 tracking-[0.14em] text-foreground/40 uppercase">
            Rules
          </span>
          {RULES.map((rule, index) => (
            <span
              key={rule}
              className={cn(
                "transition-colors duration-200",
                index < state.rulesPassed
                  ? "text-foreground/70"
                  : "text-foreground/25",
              )}
            >
              <span
                className={
                  index < state.rulesPassed ? "text-signal" : undefined
                }
              >
                {index < state.rulesPassed ? "✓" : "·"}
              </span>{" "}
              {rule}
            </span>
          ))}
          <span className="text-foreground/30">
            +{TOTAL_RULES - RULES.length}
          </span>
        </div>

        <div className="flex h-9 items-center justify-between border-y border-foreground/15 text-foreground/70">
          {state.phase === "idle" || state.phase === "assign" ? (
            lastJob !== null ? (
              <span key={lastJob} className="dispatch-in">
                {jobLabel(lastJob)} <span className="text-signal">→</span>{" "}
                {lastLane}
              </span>
            ) : (
              <span />
            )
          ) : (
            <span className="text-foreground/50">
              checking {jobLabel(headJob)}…
            </span>
          )}
          <span className="tracking-[0.14em] text-foreground/40 uppercase">
            {state.phase === "idle" || state.phase === "assign"
              ? "assigned"
              : "matching"}
          </span>
        </div>
      </div>
      <figcaption className="pt-3 font-sans text-xs leading-relaxed text-foreground/45">
        12 eligibility rules per driver. About half of all shipments now
        assigned with no dispatcher involved.
      </figcaption>
    </figure>
  );
}
