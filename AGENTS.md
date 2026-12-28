# CS 312 System Administration

- `README.md`: what the site is, the repository layout, and the commands.
- `CONTRIBUTING.md`: branch, pull request and issue conventions, including labels and milestones. Follow it for every branch, PR and issue you create.
- `.claude/skills/cs312-*`: the house style for each content type. Before editing a file under `src/content/docs/`, load the skill whose description covers that folder.

Commits, branches, PRs and issues credit only the human author and carry no tool attribution.

Technical decisions live in `README.md` or in the code they govern. Skills that offer to create `CONTEXT.md` or `docs/adr/` skip that step here.

## Package manager

Use bun, never npm, npx, yarn or pnpm.
Install: `bun install`. Add: `bun add <pkg>`. Scripts: `bun run <script>`. One-off binaries: `bunx <pkg>`.
Checks: `bun run typecheck` (types only), `bun run build` (types, build, internal links) and `bunx biome ci .`. There is no test suite, so do not run `bun test`.
Production is a static site that Vercel builds on Node. Do not use `Bun.*` or `bun:` imports in `astro.config.mjs`, `src/` or `scripts/`.

## Agent skills

### Issue tracker

GitHub Issues on `adulbrich/cs312`, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, strings unchanged. See `docs/agents/triage-labels.md`.
