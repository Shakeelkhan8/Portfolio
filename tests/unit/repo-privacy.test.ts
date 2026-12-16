import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * This repository is public. docs/ holds the project's own documentation
 * only; planning notes live in a private folder outside the repo. A new
 * file here is a deliberate choice, so add it to this list on purpose.
 */
const projectDocs = ["ADMIN.md", "DESIGN.md", "GUIDE.md", "SECURITY.md"];

describe("public repository", () => {
  it("keeps docs/ to the project's own documentation", () => {
    expect(readdirSync("docs").sort()).toEqual(projectDocs);
  });
});
