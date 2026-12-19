import { describe, expect, it } from "vitest";
import { siteConfig } from "@/lib/site";

// Proves the test setup works, including the "@/..." import alias.
describe("test setup", () => {
  it("can import app code through the @ alias", () => {
    expect(siteConfig.name).toBe("CodeStreak");
  });
});
