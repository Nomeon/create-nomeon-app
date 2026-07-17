# create-nomeon-app

Create an opinionated Nomeon Next.js application.

## Usage

```bash
bunx create-nomeon-app "Nomeon Template"
```

Omit the project name to be prompted for it. The CLI then asks for the final
project directory, whether to initialize Git, and whether to run `bun install`.
It creates a local `.env` from the template's `.env.example` with a generated
Better Auth secret; `.env` remains ignored by Git.

An empty selected directory can be used directly. For a non-empty selected
directory, the CLI offers to create the project in a new `<directory>/<slug>`
subdirectory instead.

Project names keep their casing for display while generating a lowercase slug:

```bash
"Nomeon Template" # display name
nomeon-template   # slug and default directory name
```

Names may contain letters, numbers, spaces, hyphens, and underscores. Spaces,
hyphens, and underscores are normalized to hyphens in the slug.

## Development

```bash
bun install
bun run dev
bun run check
bun test
```
