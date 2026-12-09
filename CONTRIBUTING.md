# Contributing

## Pull requests

- Every change lands through a pull request into `main`. The owner reviews and squash-merges it.
- Name branches `<type>/<topic>` and title PRs `<type>(<scope>): <summary>`, with Conventional Commits types (`feat`, `fix`, `docs`, `chore`). The PR title becomes the squash commit message.
- Every PR bumps `version` in `package.json` by one MINOR step. The format is `YEAR.TERM.MINOR`: YEAR in full (`2026`), TERM one of `WI`, `SP`, `SU`, `FA`, and MINOR counting up from `0` within a term (`2026.FA.0`, then `2026.FA.1`). The first PR for a new term moves TERM forward and resets MINOR to `0`. Edit it by hand, since `npm version` rejects the format, then run `npm install --package-lock-only` so `package-lock.json` matches.
- Run `npm run build` before opening a PR: it type-checks and fails on broken internal links.
- Fill in the PR template, with `Closes #<n>` for the issue it resolves.
- In prose, use colons, semicolons or separate sentences where a dash would go.

## Issues

- Every issue carries exactly one `area:*` label (the part of the course) and exactly one `type:*` label (the kind of work). The [labels page](https://github.com/adulbrich/cs312/labels) describes each one.
- `from:student` marks a student report; `accessibility` marks a barrier for people with disabilities.
- Triage state labels are defined in [`docs/agents/triage-labels.md`](docs/agents/triage-labels.md).
- [Milestones](https://github.com/adulbrich/cs312/milestones): `Next Iteration` and `Backlog`. The owner sets one when scheduling an issue; new issues start without a milestone.
