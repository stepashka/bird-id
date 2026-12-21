import { describe, expect, it, vi } from "vitest";
import { createSchemaEnsurer } from "./schema";

describe("createSchemaEnsurer", () => {
  it("runs only once after succeeding", async () => {
    const run = vi.fn(async () => undefined);
    const ensure = createSchemaEnsurer(run);

    await Promise.all([ensure(), ensure()]);
    await ensure();

    expect(run).toHaveBeenCalledTimes(1);
  });

  it("retries after a failed initialization instead of poisoning the isolate", async () => {
    const run = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("concurrent DDL error"))
      .mockResolvedValueOnce(undefined);
    const ensure = createSchemaEnsurer(run);

    await expect(ensure()).rejects.toThrow("concurrent DDL error");
    await expect(ensure()).resolves.toBeUndefined();
    await expect(ensure()).resolves.toBeUndefined();

    expect(run).toHaveBeenCalledTimes(2);
  });
});
