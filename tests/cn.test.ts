import { describe, expect, it } from "vitest";
import { cn } from "@/lib/cn";

describe("cn", () => {
  it("joins classes and skips falsy values", () => {
    expect(cn("flex", false, null, undefined, "gap-2")).toBe("flex gap-2");
  });

  it("lets a later class override an earlier one that sets the same thing", () => {
    expect(cn("bg-white p-6", "bg-leaf-light p-3")).toBe("bg-leaf-light p-3");
    expect(cn("animate-pop", "animate-wiggle")).toBe("animate-wiggle");
  });

  it("keeps a text size and a text colour from our palette together", () => {
    expect(cn("text-sm", "text-sun-700")).toBe("text-sm text-sun-700");
  });
});
