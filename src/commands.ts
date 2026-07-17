export async function runCommand(
  command: string[],
  cwd: string,
): Promise<void> {
  const process = Bun.spawn(command, {
    cwd,
    stdin: "inherit",
    stdout: "ignore",
    stderr: "pipe",
  });

  const stderr = await new Response(process.stderr).text();
  const exitCode = await process.exited;

  if (exitCode !== 0) {
    throw new Error(stderr.trim() || `Command failed: ${command.join(" ")}`);
  }
}
