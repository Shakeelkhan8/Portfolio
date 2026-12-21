"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  EDGES,
  FLOWS,
  FLOW_MS,
  MAP_SIZE,
  NODES,
  type NodeId,
  describePath,
  edgeKey,
  edgesOf,
  nextFlow,
  nodeById,
  segmentsOf,
} from "@/components/home/system-map-model";
import { cn } from "@/lib/utils";

/**
 * Hero visual: a small map of the parts most products are made of (web,
 * mobile, API, queue, data, AI, integrations), with everyday flows lighting
 * up in turn: a page request, a webhook, a queued job. Hovering or tapping a
 * part pauses the flows, lights its lines and shows what I build it with.
 *
 * It replaces the dispatch board, which was tied to one product. The map is
 * general on purpose and says "Illustrative"; the tools are real (each one
 * is in the Tech stack, checked by tests/unit/system-map.test.ts).
 *
 * Motion: one flow every few seconds, a dashed signal moving along its
 * lines. It pauses off screen, in hidden tabs and while a part is selected,
 * and never starts with reduced motion: the map then shows the first flow
 * at rest and the parts still work.
 */
export function SystemMap({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [flowIndex, setFlowIndex] = useState(0);
  const [selected, setSelected] = useState<NodeId | null>(null);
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

  const running = onScreen && pageVisible && !reduceMotion && selected === null;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setFlowIndex(nextFlow), FLOW_MS);
    return () => window.clearTimeout(timer);
  }, [running, flowIndex]);

  const flow = FLOWS[flowIndex]!;
  const segments = selected === null ? segmentsOf(flow) : [];
  const flowNodes = new Set<NodeId>(selected === null ? flow.path : []);
  const selectedEdges = selected === null ? null : edgesOf(selected);
  const selectedNode = selected === null ? null : nodeById(selected);

  return (
    <figure
      ref={rootRef}
      className={cn(
        "w-full max-w-[24rem] font-mono text-[11px] leading-none",
        className,
      )}
      // Mouse leaves, focus leaves (a tap elsewhere on touch) or Escape:
      // the flows resume. A click only ever selects, because a tap also
      // fires the hover and focus handlers first.
      onMouseLeave={() => setSelected(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setSelected(null);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setSelected(null);
      }}
    >
      <div className="flex items-center justify-between border-b border-foreground/15 pb-3 tracking-[0.14em] uppercase">
        <span className="text-foreground/80">System map</span>
        <span className="flex items-center gap-2 text-foreground/40">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full bg-signal transition-opacity duration-500",
              running ? "opacity-100" : "opacity-40",
            )}
          />
          Illustrative
        </span>
      </div>

      <div
        className="relative mt-4"
        style={{ aspectRatio: `${MAP_SIZE.width} / ${MAP_SIZE.height}` }}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`}
          className="absolute inset-0 size-full overflow-visible"
        >
          {EDGES.map(([a, b]) => {
            const from = nodeById(a);
            const to = nodeById(b);
            const lit = selectedEdges?.has(edgeKey(a, b)) ?? false;
            return (
              <line
                key={edgeKey(a, b)}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                className={cn(
                  "transition-[stroke] duration-300",
                  lit ? "stroke-foreground/45" : "stroke-foreground/12",
                )}
                strokeWidth={1}
              />
            );
          })}
          {segments.map(([a, b]) => {
            const from = nodeById(a);
            const to = nodeById(b);
            return (
              <line
                // Keyed by flow so the dash restarts with each new flow.
                key={`${flowIndex}-${a}-${b}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                className={cn("stroke-signal", !reduceMotion && "map-flow")}
                strokeWidth={1.25}
                strokeDasharray="4 6"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {NODES.map((node) => {
          const inFlow = flowNodes.has(node.id);
          const isSelected = selected === node.id;
          const dimmed =
            selected !== null &&
            !isSelected &&
            !(selectedEdges?.has(edgeKey(selected, node.id)) ?? false);
          return (
            <button
              key={node.id}
              type="button"
              aria-pressed={isSelected}
              aria-controls="system-map-detail"
              onClick={() => setSelected(node.id)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setSelected(node.id);
              }}
              onFocus={() => setSelected(node.id)}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-[4px] border bg-background px-2 py-1.5 tracking-[0.08em] uppercase transition-[color,border-color,opacity] duration-300",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                isSelected
                  ? "border-signal text-foreground"
                  : inFlow
                    ? "border-signal/60 text-foreground/90"
                    : "border-foreground/15 text-foreground/55 hover:text-foreground/80",
                dimmed && "opacity-40",
              )}
              style={{
                left: `${(node.x / MAP_SIZE.width) * 100}%`,
                top: `${(node.y / MAP_SIZE.height) * 100}%`,
              }}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex h-9 items-center justify-between gap-3 border-y border-foreground/15 text-foreground/70">
        {selectedNode ? (
          <span className="truncate text-foreground/80">
            {selectedNode.role}
          </span>
        ) : (
          <span key={flowIndex} className="map-in truncate">
            {flow.label} <span className="text-foreground/40">·</span>{" "}
            <span className="text-foreground/50">{describePath(flow)}</span>
          </span>
        )}
        <span className="shrink-0 tracking-[0.14em] text-foreground/40 uppercase">
          {selectedNode ? selectedNode.label : flow.result}
        </span>
      </div>

      <figcaption
        id="system-map-detail"
        aria-live="polite"
        className="min-h-[2.5rem] pt-3 font-sans text-xs leading-relaxed text-foreground/45"
      >
        {selectedNode
          ? selectedNode.tools.join(" · ")
          : "The parts most products are built from. Hover or tap one to see what I build it with."}
      </figcaption>
    </figure>
  );
}
