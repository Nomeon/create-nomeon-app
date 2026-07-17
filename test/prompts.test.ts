import { describe, expect, test } from "bun:test";
import { normalizeProjectName } from "../src/prompts";

describe("normalizeProjectName", () => {
  test("preserves the display name and generates a canonical slug", () => {
    expect(normalizeProjectName("  Nomeon   Template  ")).toEqual({
      displayName: "Nomeon Template",
      slug: "nomeon-template",
    });
  });

  test("normalizes spaces, hyphens, and underscores in slugs", () => {
    expect(normalizeProjectName("Nomeon__Template--2026")).toEqual({
      displayName: "Nomeon__Template--2026",
      slug: "nomeon-template-2026",
    });
  });

  test("rejects empty and unsupported names", () => {
    expect(() => normalizeProjectName("   ")).toThrow(
      "Project name is required",
    );
    expect(() => normalizeProjectName("Nomeon & Template")).toThrow(
      "Use only letters",
    );
  });
});
