"use client";

import { ArrowRight, Download } from "lucide-react";
import {
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/layout/container";
import { SystemMap } from "@/components/home/system-map";
import { HERO } from "@/components/motion/hero-timeline";
import { TextReveal } from "@/components/motion/text-reveal";
import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { CtaSection, PublicSiteConfig } from "@/types/cms";

/** One proof point under the hero actions: a short figure and what it means. */
export type HeroStat = {
  value: string;
  label: string;
};

type HomeHeroProps = {
  site: PublicSiteConfig;
  /** CMS-managed intro and CTAs (`cta_sections.home_hero`). */
  cta?: CtaSection | null;
  /** Proof points along the bottom of the first screen. */
  stats?: HeroStat[];
  /** Active resume PDF from the CMS; without one the action opens /resume. */
  resumeUrl?: string | null;
};

/**
 * Opacity-only entrance for the hero's supporting lines. CSS (`.enter-fade`),
 * so it runs from first paint and doesn't wait for hydration. Phones get the
 * shorter duration and reduced motion gets no animation, both in globals.css.
 */
function HeroFade({
  children,
  delay,
  className,
}: {
  children: ReactNode;
  delay: number;
  className?: string;
}) {
  return (
    <div
      className={cn("enter-fade", className)}
      style={{ "--enter-delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/**
 * Splits the name into the two display lines: the first word, then the rest.
 * A one-word name stays on one line.
 */
function nameLines(name: string): [string, string | null] {
  const [first, ...rest] = name.trim().split(/\s+/);
  return [first ?? name, rest.length > 0 ? rest.join(" ") : null];
}

/**
 * Home hero (docs/DESIGN.md).
 *
 * Name-first editorial composition: the name set as the display line, the
 * role and areas of expertise under it, the intro, the actions with
 * availability, then the proof points as a ruled line along the bottom of
 * the first screen. The header hides its wordmark at the top of this page
 * (see Header), so the name still appears once. From xl up a small system
 * map sits to the right as the visual: the parts most products are built
 * from, with everyday flows lighting up and the tools for each part on
 * hover. It is general on purpose; it replaced a dispatch board that was
 * tied to one product.
 * Below xl there's no room beside the name, so the hero is type only.
 */
export function HomeHero({ site, cta, stats = [], resumeUrl }: HomeHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const primaryLabel = cta?.primaryLabel?.trim() || null;
  const primaryHref = cta?.primaryHref?.trim() || routes.projects;
  const intro = cta?.description?.trim() || site.description;
  const available = site.availability.status === "available";
  const [firstName, restOfName] = nameLines(site.name);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: mobile ? 90 : 70,
    damping: mobile ? 30 : 28,
    mass: 0.4,
  });

  const contentOpacity = useTransform(smooth, [0, 0.55], [1, 0]);

  return (
    <div
      ref={sectionRef}
      className="relative flex min-h-[calc(100svh-var(--header-height)-var(--mobile-tab-bar-height))] w-full max-w-full flex-col overflow-x-clip md:min-h-[calc(100svh-var(--header-height))]"
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent,var(--background))]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] mix-blend-overlay site-noise"
        />
      </div>

      <Container className="relative z-10 flex flex-1 flex-col">
        <div className="flex flex-1 items-center gap-14">
          <m.div
            className="flex min-w-0 flex-1 flex-col justify-center pt-8 pb-8 sm:pt-10 md:pb-10"
            style={
              prefersReducedMotion
                ? undefined
                : // Opacity only: translateY on this text tree softens glyphs on mobile GPUs.
                  { opacity: contentOpacity }
            }
          >
            {/*
            The name is the h1, set as a wordmark: the first name in a firm
            weight, the rest light and quieter, offset under it. Each line is
            its own reveal; the h1 carries the full name as its accessible
            name so it reads once, not word by word.
          */}
            <h1
              aria-label={site.name}
              className="font-heading text-hero-name font-semibold font-stretch-semi-expanded text-foreground"
            >
              <span aria-hidden="true" className="block">
                <TextReveal as="span" text={firstName} delay={HERO.type.name} />
              </span>
              {restOfName ? (
                <span
                  aria-hidden="true"
                  className="block pl-[0.6em] font-light text-foreground/55 sm:pl-[1.1em]"
                >
                  <TextReveal
                    as="span"
                    text={restOfName}
                    delay={HERO.type.name + 0.12}
                  />
                </span>
              ) : null}
            </h1>

            <HeroFade delay={HERO.type.title} className="mt-6 sm:mt-7">
              <p className="font-heading text-lg font-semibold tracking-[0.08em] text-foreground uppercase sm:text-xl">
                {/*
                  Each "|"-separated part stays on one line, so a narrow
                  screen wraps between the parts, never at "Full-|Stack".
                */}
                {site.title.split(" | ").map((part, index) => (
                  <span key={part}>
                    {index > 0 ? " | " : null}
                    <span className="whitespace-nowrap">{part}</span>
                  </span>
                ))}
              </p>
              {site.expertise.length > 0 ? (
                <ul
                  aria-label="Areas of expertise"
                  className="mt-3 flex max-w-[44rem] flex-wrap gap-x-3 gap-y-1.5"
                >
                  {site.expertise.map((area, index) => (
                    <li
                      key={area}
                      className="label-mono flex items-center gap-3 text-foreground/60"
                    >
                      {index > 0 ? (
                        <span aria-hidden="true" className="text-signal">
                          •
                        </span>
                      ) : null}
                      {area}
                    </li>
                  ))}
                </ul>
              ) : null}
            </HeroFade>

            {intro ? (
              <HeroFade delay={HERO.type.description} className="mt-5 sm:mt-6">
                <p className="max-w-[36rem] text-lead text-pretty text-foreground/75">
                  {intro}
                </p>
              </HeroFade>
            ) : null}

            <HeroFade delay={HERO.type.actions} className="mt-7 sm:mt-8">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                {primaryLabel ? (
                  <ButtonLink
                    href={primaryHref}
                    size="lg"
                    className="group min-h-12 px-6 transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                  >
                    {primaryLabel}
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                      data-icon="inline-end"
                    />
                  </ButtonLink>
                ) : null}
                {resumeUrl ? (
                  <a
                    href={resumeUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "min-h-12 px-6",
                    )}
                  >
                    <Download className="size-4" data-icon="inline-start" />
                    Download resume
                  </a>
                ) : (
                  <ButtonLink
                    href={routes.resume}
                    variant="outline"
                    size="lg"
                    className="min-h-12 px-6"
                  >
                    View resume
                  </ButtonLink>
                )}
              </div>
            </HeroFade>

            {/* Availability sits under the actions it qualifies. */}
            <HeroFade delay={HERO.type.actions + 0.08} className="mt-5">
              <p className="label-mono inline-flex items-center gap-2.5 text-foreground/60">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    available
                      ? "bg-success shadow-[0_0_0_3px_color-mix(in_oklch,var(--success)_22%,transparent)]"
                      : "bg-muted-foreground",
                  )}
                />
                {available ? "Available for work" : "Not taking new work"}
              </p>
            </HeroFade>
          </m.div>

          <HeroFade
            delay={HERO.type.actions + 0.2}
            className="hidden shrink-0 xl:block"
          >
            <m.div
              style={
                prefersReducedMotion ? undefined : { opacity: contentOpacity }
              }
            >
              <SystemMap className="w-[24rem]" />
            </m.div>
          </HeroFade>
        </div>

        {stats.length > 0 ? (
          <HeroFade delay={HERO.type.actions + 0.15} className="pb-6 sm:pb-8">
            {/*
              Proof points in one ruled line along the bottom of the first
              screen (src/content/home-about.ts). The measured results have
              their own Impact section below, with context.
            */}
            <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-foreground/10 pt-5 sm:grid-cols-3 sm:pt-6">
              {stats.map((stat) => (
                <div
                  key={stat.value}
                  className="flex items-baseline gap-3 sm:flex-col sm:items-start sm:gap-1.5"
                >
                  {/* Label first in the DOM so it's read as the term; shown under the figure. */}
                  <dt className="label-mono order-2 text-foreground/60">
                    {stat.label}
                  </dt>
                  <dd className="order-1 font-heading text-figure font-semibold text-foreground">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </HeroFade>
        ) : null}
      </Container>
    </div>
  );
}
