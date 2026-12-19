import { describe, expect, it } from "vitest";
import { authErrorKey, safeNextPath, SignUpSchema, toFieldErrors } from "@/lib/auth/schemas";

describe("safeNextPath (open redirect protection)", () => {
  const fallback = "/en/dashboard";

  it("allows paths on this site", () => {
    expect(safeNextPath("/ka/learn/css-01-colors", fallback)).toBe("/ka/learn/css-01-colors");
  });

  it("blocks anything that could leave the site", () => {
    for (const evil of [
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "javascript:alert(1)",
      "evil.com",
      "/en\r\nSet-Cookie: x=1",
    ]) {
      expect(safeNextPath(evil, fallback), evil).toBe(fallback);
    }
  });

  it("uses the fallback when nothing was given", () => {
    expect(safeNextPath(null, fallback)).toBe(fallback);
    expect(safeNextPath(undefined, fallback)).toBe(fallback);
  });
});

describe("SignUpSchema", () => {
  const valid = {
    displayName: "  Nino  ",
    email: "nino@example.com",
    password: "longenough",
    locale: "ka",
    timezone: "Asia/Tbilisi",
  };

  it("accepts valid input and trims the name", () => {
    expect(SignUpSchema.parse(valid).displayName).toBe("Nino");
  });

  it("returns translation keys for each invalid field", () => {
    const result = SignUpSchema.safeParse({
      ...valid,
      displayName: " ",
      email: "not-an-email",
      password: "short",
    });
    expect(result.success).toBe(false);
    expect(toFieldErrors(result.error!)).toEqual({
      displayName: "nameRequired",
      email: "emailInvalid",
      password: "passwordTooShort",
    });
  });

  it("rejects passwords longer than bcrypt can handle (72 bytes)", () => {
    const result = SignUpSchema.safeParse({ ...valid, password: "x".repeat(73) });
    expect(toFieldErrors(result.error!)).toEqual({ password: "passwordTooLong" });
  });

  it("only accepts supported languages", () => {
    expect(SignUpSchema.safeParse({ ...valid, locale: "fr" }).success).toBe(false);
  });
});

describe("authErrorKey", () => {
  it("maps Supabase error codes to friendly messages", () => {
    expect(authErrorKey("invalid_credentials")).toBe("invalidCredentials");
    expect(authErrorKey("user_already_exists")).toBe("emailTaken");
    expect(authErrorKey("over_request_rate_limit")).toBe("rateLimit");
    expect(authErrorKey("something_new")).toBe("generic");
    expect(authErrorKey(undefined)).toBe("generic");
  });
});
