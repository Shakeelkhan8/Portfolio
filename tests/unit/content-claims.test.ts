import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
} from "@/lib/db/fallback/settings";
import { getSeedPayload } from "@/lib/seed/content-data";
import { impact } from "@/content/impact";
import { heroStats, homeAbout } from "@/content/home-about";

/**
 * Claims the 2026-10-29 git audit contradicts, or that were never verified.
 * Everything seeded or used as a fallback can reach the public site, so none
 * of these may appear in it. Update this list only with evidence.
 */
const unsupportedClaims: Array<[string, RegExp]> = [
  ["ZATCA work (0 of 48 commits)", /zatca/i],
  ["owning 80%+ of the backend", /80%\+/],
  ["sole or solo ownership of the platform", /\bsole\b|\balone\b/i],
  // The user chose "5+ years" for the hero on 2026-11-23, counting the
  // Jan 2021 internship (full-time since Oct 2022). Any other count is
  // still flagged.
  [
    "a year count other than the hero's '5+ years'",
    /(?<!\d)(?!5\+)\d+\+\s*years/i,
  ],
  [
    "the ISP system in current daily use",
    /used daily|daily use|use (it )?every day/i,
  ],
  [
    "unverified platform volume",
    /\d+\+? (shipments|captains)|\b5 companies\b/i,
  ],
  ["API response times (never measured)", /sub-second|under a second/i],
  // Internal Elityx git metrics about a current employer: banned in the brand
  // guide since 2026-11-03 and removed in the 2026-12-09 audit.
  [
    "commit or code shares at Elityx",
    /platform's commits|financial engine's code|share of (the )?commits/i,
  ],
  // The CV (2026-11-05) publishes no ISP count; the user confirmed none.
  [
    "a count of ISPs on the ISP system",
    /\b(\d+|two|three|four|five)\s+(local\s+|small\s+)?(isps|providers|internet service providers)\b/i,
  ],
  // Can't be backed, so the CV dropped it (CV review, 2026-11-04). Only
  // "100+ hours a month" is confirmed.
  [
    "the Hum Network report turnaround (3 days to 2 minutes)",
    /under (2|two) min|report turnaround|took (3|three) days|(3|three) days each cycle|(3|three)-day manual/i,
  ],
];

/**
 * GitHub repos a visitor can actually open. Checked with `gh repo view` on
 * 2026-12-16; vantage went private on 2026-11-03, so its link 404s. Keystone's
 * code stays private; only its case study is public.
 */
const publicRepos = [
  "ai-mentor-health",
  "fintech-reconciliation-platform",
  "keystone-case-study",
  "Portfolio",
];

const publicText = JSON.stringify({
  seed: getSeedPayload(),
  site: siteConfig,
  seo: [DEFAULT_SEO_TITLE, DEFAULT_SEO_DESCRIPTION],
  impact,
  heroStats,
  homeAbout,
});

describe("public content claims", () => {
  it.each(unsupportedClaims)("does not claim %s", (_claim, pattern) => {
    expect(publicText.match(pattern)?.[0] ?? null).toBeNull();
  });

  it("links only to public GitHub repos", () => {
    const repos = [
      ...publicText.matchAll(/github\.com\/Shakeelkhan8\/([\w.-]+)/gi),
    ].map((match) => match[1]);

    expect(repos.filter((repo) => !publicRepos.includes(repo))).toEqual([]);
  });

  // Confirmed by the user on 2026-11-05: it ran in production in 2023 and is
  // no longer in use. Past tense only, and no ISP count in any metric.
  describe("the ISP Management System case study", () => {
    const isp = getSeedPayload().projects.find(
      (project) => project.slug === "isp-management-system",
    );

    it("publishes no ISP count as a metric", () => {
      expect(isp).toBeDefined();
      expect(
        isp?.metrics.filter((metric) => /isp|provider/i.test(metric.label)),
      ).toEqual([]);
    });

    it("does not claim the system is still in use", () => {
      const text = JSON.stringify(isp);
      const pattern =
        /(?<!ran )in production|in use|\bstill\b|currently|\bdaily\b|\bruns? (their|its)\b/i;
      expect(text.match(pattern)?.[0] ?? null).toBeNull();
    });
  });

  // "Software Engineer | Full-Stack Developer" is the chosen professional
  // title, the same as the master CV (user's decision, 2026-12-21). Job titles in the timeline match the
  // master CV and LinkedIn: "Senior Backend Engineer" at Elityx (the official
  // title is Full Stack Developer; the user accepted that risk, and on
  // 2026-12-16 changed it from "Senior Full Stack Developer" on the CV, the
  // site and LinkedIn together) and "Backend Engineer" at Hum. No other title
  // may be inflated.
  it("uses the CV headline as the site title, the terminal and SEO", () => {
    expect(siteConfig.title).toBe("Software Engineer | Full-Stack Developer");
    expect(DEFAULT_SEO_TITLE).toBe(
      "Shakeel Khan | Software Engineer | Full-Stack Developer",
    );
  });

  it("keeps job titles the same as the CV and LinkedIn", () => {
    const experience = getSeedPayload().experience;
    const roleOf = (id: string) =>
      experience.find((entry) => entry.legacy_id === id)?.role;

    expect(roleOf("elityx")).toBe("Senior Backend Engineer");
    expect(roleOf("hum-network")).toBe("Backend Engineer");
    expect(
      experience
        .map((entry) => entry.role)
        .filter((role) => /architect|lead|principal|staff|head/i.test(role)),
    ).toEqual([]);
  });
});

/**
 * Client-facing copy says what clients get, not where I am (user's request,
 * 2026-11-03). The experience timeline and the resume keep their locations:
 * those are a factual record, not sales copy.
 */
describe("client-facing copy", () => {
  const seed = getSeedPayload();
  const copy = JSON.stringify({
    hero: seed.ctaSections,
    about: seed.aboutParagraphs,
    services: seed.services,
    description: seed.siteSettings.description,
    availability: seed.siteSettings.availability_message,
    responseTime: seed.siteSettings.response_time_text,
    seo: [DEFAULT_SEO_TITLE, DEFAULT_SEO_DESCRIPTION],
  });

  it("names no location, time zone or working-hours overlap", () => {
    const pattern =
      /pakistan|islamabad|karachi|rawalpindi|time ?zone|\bPKT\b|\bGMT\b|\bUTC\b|overlap/i;
    expect(copy.match(pattern)?.[0] ?? null).toBeNull();
  });
});

/**
 * Offers that can't be delivered or aren't cleared yet (company-profile.md,
 * section 2). Salla, Zid and EdfaPay may still appear as experience; they
 * must not be sold until the employment contract has been checked.
 */
const heldOffers: Array<[string, RegExp]> = [
  ["Saudi merchant work", /salla|zid|edfapay|zatca/i],
  ["a dedicated developer (from the first hire)", /dedicated developer/i],
];

describe("services on offer", () => {
  const offers = JSON.stringify(getSeedPayload().services);

  it.each(heldOffers)("do not sell %s", (_offer, pattern) => {
    expect(offers.match(pattern)?.[0] ?? null).toBeNull();
  });
});
