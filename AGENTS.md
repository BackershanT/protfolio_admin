<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:project-documentation-rules -->

## Project Documentation & File Creation Rules

Before creating new files or implementing new features in `protfolio_admin`:

1. **Read the living project docs first:**
   - [`project-structure.md`](./project-structure.md) — follow the directory layout, file placement conventions, Next.js 16 notes, and `@/*` import alias rules.
   - [`design.md`](./design.md) — follow the typography, Tailwind v4 CSS tokens, Server-First rendering, accessibility, and UI component conventions.
   - [`security.md`](./security.md) — follow all secret handling, authentication/authorization, server-side validation, RSC serialization, and security header rules.
2. **Keep the docs synchronized on every change:**
   - Whenever you create, rename, move, or delete files (or add new dependencies, routes, env vars, design tokens, or auth/security mechanisms), update the relevant sections and Change Log in `project-structure.md`, `design.md`, and `security.md` in the same task.
3. **Only create explicitly requested files:**
   - Do not create unrequested code files, helper modules, or placeholder files (such as `.gitkeep`); only create files that the user explicitly prompts you to create (besides keeping the living documentation files synchronized).

<!-- END:project-documentation-rules -->
