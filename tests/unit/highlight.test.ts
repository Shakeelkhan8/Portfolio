import { describe, expect, it } from "vitest";
import { parseHighlight, plainHighlight } from "@/lib/highlight";

describe("experience highlight labels", () => {
  it("splits a leading **Label.** from the sentence", () => {
    expect(parseHighlight("**Auto-dispatch.** About half of shipments.")).toEqual({
      label: "Auto-dispatch.",
      body: "About half of shipments.",
    });
  });

  it("leaves a highlight without the marker untouched", () => {
    expect(parseHighlight("Built a billing system: plans and a portal.")).toEqual({
      label: null,
      body: "Built a billing system: plans and a portal.",
    });
  });

  it("only treats the marker at the very start as a label", () => {
    expect(parseHighlight("Uses **bold** mid-sentence.").label).toBeNull();
  });

  it("gives plain text for places that cannot show bold", () => {
    expect(plainHighlight("**Releases.** A gate runs the tests.")).toBe(
      "Releases. A gate runs the tests.",
    );
  });
});
