# AGENTS.md

Coding agents read this file before changing the repository. It is plain Markdown: no frontmatter, no config block. Edit any section, and delete any section you do not need.

The copy at the repository root applies to the whole project. An `AGENTS.md` inside a subdirectory applies only while an agent is working in that directory or below it. If two files disagree, the closer one wins. A message in chat overrides both.

## Project

TODO: One sentence on what this project is, who it is for, and the stack it uses.

## Commands

Run these from the repository root. Agents will try to execute whatever you write here, so replace each `TODO` with a command that works as written.

- Install: `TODO`
- Develop: `TODO`
- Test: `TODO`
- Lint: `TODO`

## Code style

- TODO: Name the formatter and linter. Treat them as the source of truth.
- TODO: Add one or two conventions an agent would not infer from the code.

## Testing

- A change is done when `TODO` passes.
- TODO: Say where tests live, and how to run a single test.

## Boundaries

- Always: TODO
- Ask first: adding or removing dependencies, changing CI, and TODO
- Never: commit secrets, weaken a check to get a green build, or edit generated files

## Git

- TODO: Branch from `main` as `type/short-name`.
- TODO: Commit subjects are imperative and describe the change.
- Before a pull request, run the test and lint commands above.
