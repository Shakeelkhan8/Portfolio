"use client";

import { m, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  EDGES,
  FLOWS,
  FLOW_MS,
  MAP_SIZE,
  NODES,
  TRACE_SHARE,
  TRAVEL_SHARE,
  ZONES,
  type NodeId,
  arrivalTimes,
  edgeKey,
  edgesOf,
  nextFlow,
  nodeById,
  segmentsOf,
} from "@/components/home/system-map-model";
import { cn } from "@/lib/utils";

/** Delay and duration for a CSS animation, from shares of the flow. */
function timing(start: number, length: number): CSSProperties {
  return {
    animationDelay: `${Math.round(start * FLOW_MS)}ms`,
    animationDuration: `${Math.max(120, Math.round(length * FLOW_MS))}ms`,
  };
}

/**
 * Hero visual: a small map of the parts most products are made of, in three
 * zones (clients, backend, data and services), each card naming the tools I
 * build it with. Everyday flows run in turn: a signal crosses the path, each
 * part lights as it arrives, and a trace underneath draws the steps the way
 * a tracing tool would, including the practice each step stands for
 * (idempotency on a webhook, a retry after a timeout, a spend limit before a
 * model call). Hovering, focusing or tapping a part pauses the flows, lights
 * its lines and lists its tools.
 *
 * General on purpose: it replaced a dispatch board tied to one product. It
 * says "Illustrative" and shows no timings; the tools and practices are real
 * (each is in the Tech stack, checked by tests/unit/system-map.test.ts).
 *
 * Motion pauses off screen, in hidden tabs and while a part is selected,
 * and never starts with reduced motion: the map then rests on the first
 * flow, fully drawn, and the parts still work.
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
  const idle = selected === null;
  const segments = idle ? segmentsOf(flow) : [];
  const arrivals = arrivalTimes(flow);
  const arrivalOf = new Map(
    flow.path.map((id, index) => [id, arrivals[index]!]),
  );
  const selectedEdges = selected === null ? null : edgesOf(selected);
  const selectedNode = selected === null ? null : nodeById(selected);
  const points = flow.path.map((id) => nodeById(id));
  const practices = flow.spans.flatMap((span) =>
    span.practice ? [span.practice] : [],
  );
  const recovered = flow.spans.some((span) => span.failed);
  const segmentShare = TRAVEL_SHARE / Math.max(1, segments.length);
  const travelSeconds = (FLOW_MS * TRAVEL_SHARE) / 1000;

  return (
    <figure
      ref={rootRef}
      aria-label="Illustrative system map: web and mobile clients, an API and a queue, and data, AI and integrations, with everyday flows and the tools for each part."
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
              running ? "map-beacon opacity-100" : "opacity-40",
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
          <defs>
            <radialGradient id="map-packet-glow">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.55" />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {ZONES.map((zone) => (
            <g key={zone.label}>
              <rect
                x={zone.x}
                y={6}
                width={zone.width}
                height={MAP_SIZE.height - 12}
                rx={8}
                className="fill-foreground/[0.018] stroke-foreground/[0.08]"
                strokeDasharray="2 4"
              />
              <text
                x={zone.x + zone.width / 2}
                y={MAP_SIZE.height - 14}
                textAnchor="middle"
                className="fill-foreground/30 font-mono uppercase"
                style={{ fontSize: 8, letterSpacing: "0.16em" }}
              >
                {zone.label}
              </text>
            </g>
          ))}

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
                  lit ? "stroke-signal/60" : "stroke-foreground/12",
                )}
                strokeWidth={1}
              />
            );
          })}

          {segments.map(([a, b], index) => {
            const from = nodeById(a);
            const to = nodeById(b);
            return (
              <line
                // Keyed by flow so the line redraws with each new flow.
                key={`${flowIndex}-${a}-${b}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                pathLength={1}
                strokeDasharray="1"
                className={cn("stroke-signal", running && "map-draw")}
                style={
                  running
                    ? timing(index * segmentShare, segmentShare)
                    : undefined
                }
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            );
          })}

          {running
            ? [
                { r: 11, fill: "url(#map-packet-glow)" },
                { r: 2.75, fill: "var(--signal)" },
              ].map((dot) => (
                <m.circle
                  key={`packet-${flowIndex}-${dot.r}`}
                  r={dot.r}
                  fill={dot.fill}
                  initial={{ cx: points[0]!.x, cy: points[0]!.y, opacity: 0 }}
                  animate={{
                    cx: points.map((point) => point.x),
                    cy: points.map((point) => point.y),
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: travelSeconds + 0.35,
                    ease: "easeInOut",
                    opacity: {
                      duration: travelSeconds + 0.35,
                      times: [0, 0.08, 0.85, 1],
                    },
                  }}
                />
              ))
            : null}
        </svg>

        {NODES.map((node) => {
          const arrival = idle ? arrivalOf.get(node.id) : undefined;
          const inFlow = arrival !== undefined;
          const isSelected = selected === node.id;
          const linked =
            selected !== null &&
            (selectedEdges?.has(edgeKey(selected, node.id)) ?? false);
          const dimmed = selected !== null && !isSelected && !linked;
          return (
            <button
              // A stable key: re-keying would remount the button and drop
              // keyboard focus. The per-flow "hit" lives on the overlay.
              key={node.id}
              type="button"
              aria-pressed={isSelected}
              aria-controls="system-map-detail"
              aria-label={`${node.label}: ${node.tools.join(", ")}`}
              onClick={() => setSelected(node.id)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setSelected(node.id);
              }}
              onFocus={() => setSelected(node.id)}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-[5px] border bg-background px-2.5 py-1.5 whitespace-nowrap transition-[color,border-color,opacity,box-shadow] duration-300",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                isSelected
                  ? "border-signal shadow-[0_0_0_4px_color-mix(in_oklch,var(--signal)_14%,transparent)]"
                  : inFlow && !running
                    ? "border-signal/60"
                    : linked
                      ? "border-foreground/35"
                      : "border-foreground/15",
                dimmed && "opacity-35",
              )}
              style={{
                left: `${(node.x / MAP_SIZE.width) * 100}%`,
                top: `${(node.y / MAP_SIZE.height) * 100}%`,
              }}
            >
              {inFlow && running ? (
                <span
                  key={flowIndex}
                  aria-hidden="true"
                  className="map-hit pointer-events-none absolute -inset-px rounded-[5px] border"
                  style={timing(arrival, 0.2)}
                />
              ) : null}
              <span
                className={cn(
                  "text-[10.5px] tracking-[0.1em] uppercase",
                  isSelected || inFlow
                    ? "text-foreground"
                    : "text-foreground/70",
                )}
              >
                {node.label}
              </span>
              <span className="text-[9px] tracking-normal text-foreground/40">
                {node.stack}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-foreground/15">
        {selectedNode ? (
          <div
            id="system-map-detail"
            aria-live="polite"
            className="flex h-[8.75rem] flex-col gap-3 pt-3.5"
          >
            <div className="flex items-center justify-between tracking-[0.14em] uppercase">
              <span className="text-foreground/85">{selectedNode.label}</span>
              <span className="text-foreground/40">Tools</span>
            </div>
            <p className="font-sans text-xs leading-relaxed text-foreground/60">
              {selectedNode.role}.
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {selectedNode.tools.map((tool) => (
                <li
                  key={tool}
                  className="rounded-[3px] border border-foreground/15 px-1.5 py-1 text-[10px] text-foreground/75"
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div
            key={flowIndex}
            id="system-map-detail"
            aria-hidden="true"
            className="flex h-[8.75rem] flex-col pt-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="truncate">
                <span className="tracking-[0.14em] text-foreground/40 uppercase">
                  Trace
                </span>
                <span className="text-foreground/25"> · </span>
                <span className="text-foreground/85">{flow.label}</span>
              </span>
              <span
                className={cn(
                  "shrink-0 tracking-[0.1em] uppercase",
                  recovered ? "text-signal" : "text-success/80",
                  running && "map-fade",
                )}
                style={running ? timing(TRACE_SHARE, 0.1) : undefined}
              >
                {flow.result}
              </span>
            </div>

            <ul className="mt-3 space-y-[7px]">
              {flow.spans.map((span, index) => (
                <li
                  key={span.name}
                  className="grid grid-cols-[8.25rem_1fr] items-center gap-3"
                >
                  <span
                    className={cn(
                      "truncate text-[10px]",
                      index === 0
                        ? "text-foreground/70"
                        : span.failed
                          ? "text-destructive/80"
                          : "text-foreground/50",
                    )}
                  >
                    {index === 0 ? span.name : `└ ${span.name}`}
                  </span>
                  <span className="relative h-[5px] rounded-full bg-foreground/[0.05]">
                    <span
                      className={cn(
                        "absolute inset-y-0 rounded-full",
                        index === 0
                          ? "bg-foreground/20"
                          : span.failed
                            ? "bg-destructive/70"
                            : span.practice
                              ? "bg-signal"
                              : "bg-foreground/45",
                        running && "map-bar",
                      )}
                      style={{
                        left: `${span.start * 100}%`,
                        width: `${(span.end - span.start) * 100}%`,
                        ...(running
                          ? timing(
                              span.start * TRACE_SHARE,
                              (span.end - span.start) * TRACE_SHARE,
                            )
                          : {}),
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-auto truncate pb-0.5 text-[10px] text-foreground/40">
              {practices.length > 0 ? (
                <>
                  <span className="text-signal">■</span> In practice:{" "}
                  <span className="text-foreground/65">
                    {practices.join(" · ")}
                  </span>
                </>
              ) : recovered ? (
                <>
                  <span className="text-destructive/80">■</span> Fails once,
                  retried with back-off
                </>
              ) : (
                "Runs on a schedule, in batches"
              )}
            </p>
          </div>
        )}
      </div>

      <figcaption className="border-t border-foreground/15 pt-3 font-sans text-xs leading-relaxed text-foreground/45">
        Illustrative flows, real tools. Hover or tap a part to see its stack.
      </figcaption>
    </figure>
  );
}
