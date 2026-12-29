import { describe, expect, it } from "vitest";
import {
  passwordResetRedirectUrl,
  readPasswordResetLink,
  validateNewPassword,
} from "./password-reset";

describe("password reset links", () => {
  it("returns to the reset view under the app base path", () => {
    expect(passwordResetRedirectUrl("https://bird-id.app", "/")).toBe(
      "https://bird-id.app/?view=reset-password",
    );
    expect(
      passwordResetRedirectUrl("https://example.github.io", "/bird-id/"),
    ).toBe("https://example.github.io/bird-id/?view=reset-password");
  });

  it("ignores ordinary pages, even with a token parameter", () => {
    expect(readPasswordResetLink("")).toBeNull();
    expect(readPasswordResetLink("?view=feedback&token=abc")).toBeNull();
  });

  it("reads the token added by Neon Auth", () => {
    expect(readPasswordResetLink("?view=reset-password&token=abc")).toEqual({
      kind: "ready",
      token: "abc",
    });
  });

  it("treats expired, missing, and rejected tokens as invalid", () => {
    for (const search of [
      "?view=reset-password",
      "?view=reset-password&token=",
      "?view=reset-password&error=INVALID_TOKEN",
      "?view=reset-password&token=abc&error=INVALID_TOKEN",
    ]) {
      expect(readPasswordResetLink(search)).toEqual({ kind: "invalid" });
    }
  });
});

describe("new password validation", () => {
  it("requires 8 to 128 characters and a matching confirmation", () => {
    expect(validateNewPassword("short", "short")).toMatch(/8/);
    expect(validateNewPassword("a".repeat(129), "a".repeat(129))).toMatch(/128/);
    expect(validateNewPassword("longenough", "different")).toMatch(/match/);
    expect(validateNewPassword("longenough", "longenough")).toBeNull();
  });
});
