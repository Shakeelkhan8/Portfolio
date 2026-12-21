import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profilePhoto } from "@/config/profile-photo";
import { getFallbackSiteConfig } from "@/lib/db/fallback";
import { buildLlmsTxt } from "@/lib/llms";
import type { ExperienceEntry, Project } from "@/types";

/** Width and height from a baseline or progressive JPEG's SOF marker. */
function jpegSize(bytes: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1]!;
    const length = bytes.readUInt16BE(offset + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      return {
        height: bytes.readUInt16BE(offset + 5),
        width: bytes.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + length;
  }
  throw new Error("no SOF marker");
}

describe("profile photo", () => {
  it("exists in public/ at the size the config declares", () => {
    const bytes = readFileSync(join(process.cwd(), "public", profilePhoto.src));
    expect(jpegSize(bytes)).toEqual({
      width: profilePhoto.width,
      height: profilePhoto.height,
    });
  });

  // The link preview reads the photo at runtime; without the trace entry the
  // card silently drops it on Vercel.
  it("is traced into the link-preview route", () => {
    const config = readFileSync(join(process.cwd(), "next.config.ts"), "utf8");
    expect(config).toContain(`"./public${profilePhoto.src}"`);
  });

  it("names the person in its alt text", () => {
    expect(profilePhoto.alt).toBe(
      "Shakeel Khan, full stack developer and software engineer",
    );
  });
});

describe("llms.txt", () => {
  const site = getFallbackSiteConfig();
  const currentRole: ExperienceEntry = {
    id: "elityx",
    role: "Senior Backend Engineer",
    company: "Elityx",
    location: "Islamabad, Pakistan",
    startDate: "2025-11",
    endDate: null,
    highlights: [],
  };
  const project = {
    slug: "keystone",
    title: "Keystone",
    summary: "Subscriber automation for small ISPs.",
  } as Project;
  const text = buildLlmsTxt({ site, currentRole, projects: [project] });

  it("opens with the name and states the current role", () => {
    expect(text.split("\n")[0]).toBe("# Shakeel Khan");
    expect(text).toContain("Current role: Senior Backend Engineer at Elityx.");
  });

  it("links the case studies and profiles", () => {
    expect(text).toContain(
      `- [Keystone](${site.url}/projects/keystone): Subscriber automation for small ISPs.`,
    );
    expect(text).toContain("- [GitHub](https://github.com/Shakeelkhan8)");
    expect(text).toContain("- [LinkedIn](https://www.linkedin.com/in/shakeelkhan8)");
  });

  // Location, phone and legal name stay out, like the rest of the public copy.
  it("leaves out location, phone and legal name", () => {
    expect(text).not.toMatch(/islamabad|pakistan/i);
    for (const value of [site.phone, site.legalName]) {
      if (value) expect(text).not.toContain(value);
    }
  });
});
