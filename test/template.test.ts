import { describe, expect, test } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createEnvironmentFile,
  generateBetterAuthSecret,
} from "../src/template";

describe("generateBetterAuthSecret", () => {
  test("returns a 32-character URL-safe secret", () => {
    const secret = generateBetterAuthSecret();

    expect(secret).toHaveLength(32);
    expect(secret).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe("createEnvironmentFile", () => {
  test("creates .env with a generated Better Auth secret", async () => {
    const directory = await mkdtemp(join(tmpdir(), "create-nomeon-app-"));

    try {
      await writeFile(
        join(directory, ".env.example"),
        'BETTER_AUTH_SECRET="generate-secret-key-here"\nDATABASE_URL="local"\n',
      );

      await createEnvironmentFile(directory);

      await expect(readFile(join(directory, ".env"), "utf8")).resolves.toMatch(
        /^BETTER_AUTH_SECRET="[A-Za-z0-9_-]{32}"\nDATABASE_URL="local"\n$/,
      );
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  });

  test("rejects an environment example without the secret placeholder", async () => {
    const directory = await mkdtemp(join(tmpdir(), "create-nomeon-app-"));

    try {
      await writeFile(join(directory, ".env.example"), "DATABASE_URL=local\n");

      await expect(createEnvironmentFile(directory)).rejects.toThrow(
        "missing the Better Auth secret placeholder",
      );
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  });
});
