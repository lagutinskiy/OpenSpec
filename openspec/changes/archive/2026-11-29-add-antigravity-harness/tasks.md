# Tasks

## 1. Catalog and command surface

- [x] 1.1 Add Antigravity to `AI_TOOLS` in `src/core/config.ts` with `.agents` skillsDir, `.agent` legacySkillsDirs, detectionPaths `.agent` and `.agents/workflows`, and `requiresIdeRestart: true`; verify `test/core/fork-tools.test.ts` expectations are updated and pass for the ten-harness list
- [x] 1.2 Add `antigravityAdapter` under `src/core/command-generation/adapters/` (path.join for `.agents/workflows/opsx-<id>.md`, description frontmatter), export and register it; verify registry tests assert Antigravity is registered and `getFilePath` uses `path.join` segments
- [x] 1.3 Map Antigravity in `GLOBAL_SKILL_DIRECTORY` to `path.join(home, '.agents', 'skills')`; verify global-skills tests that enumerate harnesses include `antigravity` and still reject unknown harnesses

## 2. Closed-list surfaces and docs

- [x] 2.1 Update AGENTS.md, README.md, `docs/installation.md` (count and harness list), and completion values in `src/core/completions/command-registry.ts` to include `antigravity`; verify docs name all ten IDs and `--tools all` wording matches
- [x] 2.2 Update remaining harness-list assertions (`fork-install`, e2e skills, vocabulary sweep if applicable) so the suite expects ten harnesses including Antigravity; verify `pnpm exec vitest run test/core/fork-tools.test.ts test/core/fork-install.test.ts test/core/global-skills.test.ts` passes

## 3. Behavior coverage

- [x] 3.1 Add or extend tests for Antigravity detection (`.agent` / `.agents/workflows` detect; bare `.agents` does not) and for command generation writing workflow files under `path.join('.agents', 'workflows', ...)`; verify those tests pass on path.join expectations
- [x] 3.2 Add coverage that configuring Codex then Antigravity keeps a single shared skills tree and still writes Antigravity workflows when commands delivery is enabled; verify with a focused vitest case
- [x] 3.3 Run `npm run check` and confirm build, lint, and tests pass with Antigravity included

## Workflow follow-up

- Archive the change after requirements review, implementation, verification, and code review are satisfied.
- Sync the new `supported-harnesses` capability into main specs on archive.
