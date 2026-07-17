#!/usr/bin/env bun

import * as p from "@clack/prompts";
import { relative } from "node:path";
import { runCommand } from "./commands";
import { printLogo } from "./logo";
import {
  confirm,
  confirmDirectoryIsEmpty,
  normalizeProjectName,
  promptDirectory,
  promptProjectName,
} from "./prompts";
import {
  createEnvironmentFile,
  downloadTemplate,
  replaceVariables,
} from "./template";

async function main() {
  p.intro(printLogo());
  p.intro("Create your app in seconds.");

  const project = await getProjectName();
  const targetDirectory = await promptDirectory(project.slug);
  const shouldInitializeGit = await confirm(
    "Should we initialize a Git repository?",
  );
  const shouldInstallDependencies = await confirm("Should we run bun install?");
  const spinner = p.spinner();

  try {
    await confirmDirectoryIsEmpty(targetDirectory);

    spinner.start("Downloading template");
    await downloadTemplate(targetDirectory);
    spinner.stop("Template downloaded");

    spinner.start("Replacing placeholders");
    await replaceVariables(targetDirectory, {
      "{{PROJECT_NAME}}": project.displayName,
      "{{PROJECT_SLUG}}": project.slug,
    });
    spinner.stop("Placeholders replaced");

    spinner.start("Creating local environment file");
    await createEnvironmentFile(targetDirectory);
    spinner.stop("Local environment file created");

    if (shouldInstallDependencies) {
      spinner.start("Installing dependencies");
      await runCommand(["bun", "install"], targetDirectory);
      spinner.stop("Dependencies installed");
    }

    if (shouldInitializeGit) {
      spinner.start("Initializing Git repository");
      await runCommand(["git", "init"], targetDirectory);
      await runCommand(["git", "add", "-A"], targetDirectory);
      spinner.stop("Git repository initialized");
    }

    p.outro(nextSteps(targetDirectory, shouldInstallDependencies));
  } catch (error) {
    spinner.stop("Creation failed");
    p.cancel(
      error instanceof Error ? error.message : "An unknown error occurred.",
    );
    process.exit(1);
  }
}

async function getProjectName() {
  const [projectName, ...extraArguments] = Bun.argv.slice(2);

  if (extraArguments.length > 0 || projectName?.startsWith("-")) {
    p.cancel("Usage: bunx create-nomeon-app [project-name]");
    process.exit(1);
  }

  if (!projectName) {
    return await promptProjectName();
  }

  try {
    return normalizeProjectName(projectName);
  } catch (error) {
    p.cancel(error instanceof Error ? error.message : "Invalid project name.");
    process.exit(1);
  }
}

function nextSteps(directory: string, dependenciesInstalled: boolean): string {
  const projectDirectory = relative(process.cwd(), directory) || ".";
  const installStep = dependenciesInstalled ? [] : ["  bun install"];

  return [
    "Project created!",
    "",
    "Next steps:",
    `  cd ${quoteForShell(projectDirectory)}`,
    ...installStep,
    "  docker compose up -d",
    "  bun run db:generate",
    "  bun run db:migrate",
    "  bun run dev",
  ].join("\n");
}

function quoteForShell(value: string): string {
  return `'${value.replaceAll("'", "'\"'\"'")}'`;
}

await main();
