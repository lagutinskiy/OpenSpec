# Design

## Context

See proposal.md for motivation. This fork keeps a closed harness list in `AI_TOOLS` and AGENTS.md. Migration (`LEGACY_SKILL_MIGRATIONS.antigravity`) and legacy cleanup (`.agent/workflows/openspec-*.md`) already exist; `update.ts` already documents shared-root behavior for Antigravity workflows beside Codex-owned skills. Upstream `@fission-ai/openspec` ships the missing pieces: `AI_TOOLS` entry, command adapter writing `.agents/workflows/opsx-*.md`, and registry registration.

Shared skill ownership already prefers skills-native writers (Codex) over adapter-backed tools on `.agents`. Adding Antigravity as adapter-backed therefore reuses existing arbitration without new ownership rules.

## Goals / Non-Goals

**Goals:**

- Mirror upstream Antigravity product behavior inside the fork’s closed list.
- Reuse shared-skill writers, migration timing (`after-generation`), and path helpers.
- Keep docs, completions, and fork tests aligned with the expanded catalog.

**Non-Goals:**

- Adding other upstream harnesses (Amp, Gemini, Copilot, universal `agents`, etc.).
- Making Antigravity a reviewer CLI.
- Changing Codex’s dual-syntax skill rendering or ownership markers.
- Altering Antigravity’s IDE product; only OpenSpec-generated project artifacts.

## Decisions

### 1. Add `antigravity` to `AI_TOOLS` with upstream fields

- **Choice:** `{ value: 'antigravity', skillsDir: '.agents', legacySkillsDirs: ['.agent'], detectionPaths: ['.agent', '.agents/workflows'], requiresIdeRestart: true }`, placed alphabetically by display name before Claude Code in `AI_TOOLS` (same relative placement as upstream).
- **Rationale:** Matches upstream detection and restart semantics; bare `.agents` stays non-detecting for Antigravity.
- **Alternatives:** Dedicated `.antigravity` root — rejected; Antigravity itself moved to `.agents` in v1.20.5.

### 2. New command adapter, same shape as Claude/Cursor

- **Choice:** `antigravityAdapter` with `path.join('.agents', 'workflows', \`opsx-${commandId}.md\`)` and description-only YAML frontmatter via `escapeYamlValue`.
- **Rationale:** Identical to upstream; workflows are Antigravity’s command surface, separate from shared skills.
- **Alternatives:** Reuse Codex skills-only delivery — rejected; users need slash workflows.

### 3. Shared skills: no special-case writer for Antigravity

- **Choice:** Rely on `resolveSharedSkillWriters` / `resolveCommandSurfaceCapability` so Codex (skills-invocable) owns `.agents/skills` when both are selected; Antigravity still gets workflows when command delivery is on.
- **Rationale:** Fork already implements this branch for Antigravity in comments; upstream confirms the product rule.
- **Alternatives:** Force Antigravity to own skills when selected alone or with Codex — alone it already owns via single-tool group; with Codex, dual ownership would clobber syntax.

### 4. Global skills map to `~/.agents/skills`

- **Choice:** Add `antigravity: (home) => path.join(home, '.agents', 'skills')` beside other shared-home harnesses.
- **Rationale:** Project skills use `.agents`; global install for this fork already consolidates several harnesses under `~/.agents/skills`.
- **Alternatives:** Skip global install for Antigravity — would make `--tools antigravity` fail on `openspec skills`; rejected.

### 5. Update closed-list surfaces only

- **Choice:** Touch AGENTS.md, installation docs, completion values, and fork harness tests that assert the exact ID list; leave review reviewer set unchanged.
- **Rationale:** Product contract is the closed list; drift in one surface fails vocabulary/fork tests.

## Risks / Trade-offs

- [Codex + Antigravity both selected] → Skills stay single-owner; Antigravity users still get workflows. Document in installation notes that sharing is intentional.
- [False Antigravity detection via `.agents/workflows` created by OpenSpec] → After first install, detection stays true; same as upstream. Acceptable.
- [Legacy `.agent` cleanup vs migration order] → Keep existing `after-generation` migration and cleanup pattern; do not invent new timing.

## Migration Plan

1. Ship CLI with Antigravity in the catalog.
2. Users run `openspec init --tools antigravity` or `openspec update` in projects that already list tools / need Antigravity added.
3. Restart Antigravity IDE after install.
4. Rollback: omit `antigravity` from `--tools` and remove generated `.agents/workflows/opsx-*.md` if undesired; shared skills remain for Codex.

## Open Questions

None. Upstream behavior is the accepted reference for detection, paths, and shared-root rules.
