import { describe, expect, it } from "vitest";
import { googleSignInOptions } from "./google-auth";

describe("googleSignInOptions", () => {
  it("returns Google returning users and first-time signups to the app base path", () => {
    expect(
      googleSignInOptions(
        { origin: "https://example.github.io" },
        "/bird-id/",
      ),
    ).toEqual({
      provider: "google",
      callbackURL: "https://example.github.io/bird-id/",
      newUserCallbackURL: "https://example.github.io/bird-id/",
      errorCallbackURL: "https://example.github.io/bird-id/",
    });
  });

  it("does not use the GitHub origin root as a return URL", () => {
    const options = googleSignInOptions(
      { origin: "https://example.github.io" },
      "/bird-id/",
    );
    expect(options.callbackURL).not.toBe("https://example.github.io/");
    expect(options.newUserCallbackURL).not.toBe("https://example.github.io/");
  });

  it("returns feedback sign-ins to the feedback view", () => {
    expect(
      googleSignInOptions(
        {
          origin: "https://example.github.io",
          search: "?view=feedback",
        },
        "/bird-id/",
      ),
    ).toEqual({
      provider: "google",
      callbackURL: "https://example.github.io/bird-id/?view=feedback",
      newUserCallbackURL:
        "https://example.github.io/bird-id/?view=feedback",
      errorCallbackURL: "https://example.github.io/bird-id/?view=feedback",
    });
  });

  it("does not propagate unknown views into auth callbacks", () => {
    expect(
      googleSignInOptions(
        {
          origin: "https://example.github.io",
          search: "?view=admin",
        },
        "/bird-id/",
      ).callbackURL,
    ).toBe("https://example.github.io/bird-id/");
  });
});
