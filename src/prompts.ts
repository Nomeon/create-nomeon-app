import * as p from "@clack/prompts";
import { readdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";

export function normalizeProjectName(value: string) {
  const displayName = value.trim().replace(/\s+/g, " ");

  if (!displayName) {
    throw new Error("Project name is required.");
  }

  if (!/^[A-Za-z0-9\s_-]+$/.test(displayName)) {
    throw new Error(
      "Use only letters, numbers, spaces, hyphens, and underscores.",
    );
  }

  const slug = displayName
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error("Project name must include at least one letter or number.");
  }

  return { displayName, slug };
}

export async function promptProjectName() {
  const result = await p.text({
    message: "What will your project be called?",
    placeholder: "Nomeon App",
    validate(value) {
      try {
        normalizeProjectName(value ?? "");
      } catch (error) {
        return error instanceof Error ? error.message : "Invalid project name.";
      }
    },
  });

  if (p.isCancel(result)) {
    cancel();
  }

  return normalizeProjectName(result);
}

export async function promptDirectory(projectSlug: string): Promise<string> {
  let initialValue = process.cwd();

  while (true) {
    const result = await p.path({
      message: "Where should the project be created?",
      root: process.cwd(),
      initialValue,
      directory: true,
    });

    if (p.isCancel(result)) {
      cancel();
    }

    const directory = resolve(result);

    try {
      if (await isEmptyOrMissingDirectory(directory)) {
        return directory;
      }

      const projectDirectory = join(directory, projectSlug);

      if (!(await isEmptyOrMissingDirectory(projectDirectory))) {
        throw new Error(`The directory "${projectDirectory}" must be empty.`);
      }

      const confirmed = await p.confirm({
        message: `"${directory}" is not empty. Create the project in "${projectDirectory}"?`,
        initialValue: true,
      });

      if (p.isCancel(confirmed)) {
        cancel();
      }

      if (confirmed) {
        return projectDirectory;
      }
    } catch (error) {
      p.log.error(
        error instanceof Error
          ? error.message
          : "Unable to use that directory.",
      );
    }

    initialValue = directory;
  }
}

export async function confirm(message: string): Promise<boolean> {
  const result = await p.confirm({ message, initialValue: true });

  if (p.isCancel(result)) {
    cancel();
  }

  return result;
}

export async function confirmDirectoryIsEmpty(
  directory: string,
): Promise<void> {
  if (!(await isEmptyOrMissingDirectory(directory))) {
    throw new Error(`The directory "${directory}" must be empty.`);
  }
}

async function isEmptyOrMissingDirectory(directory: string): Promise<boolean> {
  try {
    const target = await stat(directory);

    if (!target.isDirectory()) {
      throw new Error(`The target path "${directory}" must be a directory.`);
    }

    return (await readdir(directory)).length === 0;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return true;
    }

    throw error;
  }
}

function cancel(): never {
  p.cancel("Project creation cancelled.");
  process.exit(0);
}
