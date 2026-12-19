import { describe, expect, it } from "vitest";
import { hexToRgb, normalizeColor, normalizeCssValue } from "@/lib/checker/color";

describe("normalizeColor", () => {
  it("makes every way of writing red the same", () => {
    const red = "rgb(255, 0, 0)";
    for (const value of ["red", "RED", "#f00", "#ff0000", "rgb(255,0,0)", "rgba(255, 0, 0, 1)"]) {
      expect(normalizeColor(value), value).toBe(red);
    }
  });

  it("keeps transparency", () => {
    expect(normalizeColor("#ff000080")).toBe("rgba(255, 0, 0, 0.502)");
    expect(normalizeColor("rgb(255 0 0 / 50%)")).toBe("rgba(255, 0, 0, 0.5)");
    expect(normalizeColor("transparent")).toBe("rgba(0, 0, 0, 0)");
  });

  it("leaves non-colours alone", () => {
    expect(normalizeColor("Bold")).toBe("bold");
  });
});

describe("hexToRgb", () => {
  it("rejects invalid hex", () => {
    expect(hexToRgb("#ggg")).toBeNull();
    expect(hexToRgb("#12345")).toBeNull();
  });
});

describe("normalizeCssValue", () => {
  it("normalises colours inside longer values", () => {
    expect(normalizeCssValue("2px  solid RED")).toBe(normalizeCssValue("2px solid #ff0000"));
  });

  it("keeps different values different", () => {
    expect(normalizeCssValue("blue")).not.toBe(normalizeCssValue("red"));
    expect(normalizeCssValue("16px")).not.toBe(normalizeCssValue("18px"));
  });
});
