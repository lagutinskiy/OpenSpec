# Proposal

## Why

Antigravity users cannot configure OpenSpec in this private fork: the CLI offers nine harnesses and omits Antigravity, even though legacy cleanup and shared-root comments already anticipate it. Upstream OpenSpec already supports Antigravity (skills under `.agents`, workflows under `.agents/workflows`, migration from `.agent`). Adding the same harness restores parity for Antigravity projects without expanding the fork beyond that one addition.

## What Changes

- Antigravity becomes a first-class configurable harness (`antigravity`) for init, update, skills install, and tool detection.
- Project setup installs OpenSpec skills under the shared `.agents/skills` root and Antigravity workflow commands under `.agents/workflows/` when delivery includes commands.
- Detection recognizes Antigravity via `.agent` or `.agents/workflows` (not bare `.agents`, which Codex also uses).
- Existing `.agent` OpenSpec artifacts continue to migrate into `.agents` after generation, matching today’s legacy paths.
- Supported-harness lists in docs, completions, and fork constraints expand from nine to ten to include `antigravity`.
- Antigravity is an implementing harness only; independent review still uses Codex, Claude Code, or Grok Build as configured.

## Capabilities

### New Capabilities

- `supported-harnesses`: Which AI harnesses this private CLI installs skills and commands for, how Antigravity is selected and detected, and how its skills share the `.agents` root with Codex.

### Modified Capabilities

- (none)

## Impact

- Antigravity users can run `openspec init --tools antigravity` (alone or with other harnesses) and refresh with `openspec update`.
- Projects that already use Codex keep a single `.agents/skills` tree; Antigravity still receives its own workflow command files beside that tree.
- Users must restart the Antigravity IDE after skill/command install so slash workflows reload.
- No breaking removal of existing harnesses; list length and `--tools all` count increase by one.
