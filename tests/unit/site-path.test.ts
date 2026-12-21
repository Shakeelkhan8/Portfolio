import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pathFromSegments } from "@/components/navigation/use-site-path";

describe("pathFromSegments", () => {
  it("builds the public path and drops route groups", () => {
    expect(pathFromSegments([])).toBe("/");
    expect(pathFromSegments(["projects"])).toBe("/projects");
    expect(pathFromSegments(["projects", "keystone"])).toBe("/projects/keystone");
    expect(pathFromSegments(["(site)", "writing", "a-post"])).toBe("/writing/a-post");
  });
});

// When Vercel regenerated the home page, usePathname() returned "/index" on the
// server, so the page's HTML carried the wrong nav and every visit threw React
// hydration error #418. The site nav reads the route tree
// (useSitePath) instead; this keeps it from drifting back to the URL.
describe("site navigation", () => {
  const files = [
    "src/components/layout/header.tsx",
    "src/components/navigation/mobile-tab-bar.tsx",
    "src/components/navigation/nav-link.tsx",
  ];

  it.each(files)("%s takes the active path from the route tree", (file) => {
    const source = readFileSync(file, "utf8");
    expect(source).not.toMatch(/usePathname/);
    expect(source).toMatch(/useSitePath\(\)/);
  });
});
