import { randomBytes } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { downloadTemplate as download } from "giget";

const TEMPLATE = "gh:Nomeon/nomeon-template#main";
const BETTER_AUTH_SECRET_PLACEHOLDER = "generate-secret-key-here";

export async function downloadTemplate(directory: string): Promise<void> {
  await download(TEMPLATE, { dir: directory });
}

export async function replaceVariables(
  directory: string,
  replacements: Record<string, string>,
): Promise<void> {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") {
      continue;
    }

    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      await replaceVariables(path, replacements);
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const buffer = await readFile(path);

    // Binary files commonly contain NUL bytes.
    if (buffer.includes(0)) {
      continue;
    }

    const original = buffer.toString("utf8");
    const updated = Object.entries(replacements).reduce(
      (contents, [placeholder, replacement]) =>
        contents.replaceAll(placeholder, replacement),
      original,
    );

    if (updated !== original) {
      await writeFile(path, updated, "utf8");
    }
  }
}

export function generateBetterAuthSecret(): string {
  return randomBytes(24).toString("base64url");
}

export async function createEnvironmentFile(directory: string): Promise<void> {
  const examplePath = join(directory, ".env.example");
  const example = await readFile(examplePath, "utf8");

  if (!example.includes(BETTER_AUTH_SECRET_PLACEHOLDER)) {
    throw new Error(
      "The template .env.example is missing the Better Auth secret placeholder.",
    );
  }

  const environment = example.replaceAll(
    BETTER_AUTH_SECRET_PLACEHOLDER,
    generateBetterAuthSecret(),
  );

  await writeFile(join(directory, ".env"), environment, "utf8");
}
