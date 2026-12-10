import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResumeView } from "@/components/resume/resume-view";
import { getFallbackSiteConfig } from "@/lib/db/fallback";

/**
 * Regression (2026-12-09 audit): the web resume header printed the raw phone
 * number, although the site keeps the phone private and offers only a
 * WhatsApp link. The downloadable PDF still carries it.
 */
describe("ResumeView header", () => {
  const site = getFallbackSiteConfig();
  const html = renderToStaticMarkup(
    createElement(ResumeView, {
      site,
      resumeSummary: "",
      skillGroups: [],
      experience: [],
      education: {
        degree: "BS Software Engineering",
        institution: "SZABIST",
        location: "Islamabad",
        startDate: "2019-11-01",
        endDate: "2024-02-01",
      } as never,
      accomplishments: [],
    }),
  );

  it("does not show the phone number", () => {
    expect(site.phone).not.toBe("");
    expect(html.includes(site.phone)).toBe(false);
  });

  it("still shows the email and location", () => {
    expect(html).toContain(site.email);
    expect(html).toContain(site.location);
  });
});
