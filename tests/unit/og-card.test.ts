import { describe, expect, it } from "vitest";
import { clamp } from "@/lib/og/og-card";

// The home preview read "payment systems and A…": clamp cut mid-word.
describe("clamp", () => {
  const title =
    "Full stack developer and software engineer building SaaS, payment systems and AI-powered applications.";

  it("ends on a whole word", () => {
    expect(clamp(title, 80)).toBe(
      "Full stack developer and software engineer building SaaS, payment systems and…",
    );
  });

  it("leaves short text alone", () => {
    expect(clamp("Shakeel Khan", 80)).toBe("Shakeel Khan");
  });

  it("drops a trailing comma before the ellipsis", () => {
    expect(clamp("one two three, four five six", 16)).toBe("one two three…");
  });
});
