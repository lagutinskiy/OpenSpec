# supported-harnesses Specification

## Purpose
Defines which AI harnesses this private OpenSpec CLI installs skills and commands for, including how Antigravity is offered, detected, and how its project files share the `.agents` root with Codex.

## Requirements

### Requirement: Supported harness catalog includes Antigravity

The CLI SHALL offer exactly these configurable harness identifiers: `codex`, `claude`, `pi`, `cursor`, `devin`, `opencode`, `warp`, `dsh`, `grok`, and `antigravity`. Interactive tool selection, non-interactive `--tools`, completions, and `--tools all` SHALL treat Antigravity as a peer of the other nine.

#### Scenario: Non-interactive init accepts antigravity

- **WHEN** a user runs project configuration with `--tools antigravity`
- **THEN** the CLI accepts the identifier and configures Antigravity without reporting an unknown-tool error

#### Scenario: Tools all includes antigravity

- **WHEN** a user runs configuration or skills install with `--tools all`
- **THEN** Antigravity is among the selected harnesses along with the other nine

### Requirement: Antigravity project skills use the shared agents root

When Antigravity is configured and skill delivery is enabled, the CLI SHALL install OpenSpec skills under the project's `.agents/skills` directory using platform-native path joining. When Codex is also configured for the same project, both harnesses SHALL share that single skills tree rather than writing duplicate skill copies for Antigravity alone.

#### Scenario: Antigravity-only project receives skills

- **WHEN** a project is configured with only Antigravity and skills delivery is enabled
- **THEN** OpenSpec skill directories appear under the project's `.agents/skills` path

#### Scenario: Codex already owns shared skills

- **WHEN** a project already has Codex-managed OpenSpec skills under `.agents/skills` and the user also configures Antigravity with skills and commands delivery
- **THEN** the shared skills tree remains under the existing owner and Antigravity still receives its workflow command files under `.agents/workflows`

#### Scenario: Windows path layout for Antigravity skills

- **WHEN** Antigravity skills are written on Windows
- **THEN** skill file paths use the platform path separator under `.agents\skills` equivalently to `.agents/skills` on Unix

### Requirement: Antigravity workflow commands install under agents workflows

When Antigravity is configured and command delivery is enabled, the CLI SHALL write OpenSpec workflow command files under the project's `.agents/workflows` directory as `opsx-<workflow-id>.md` files with YAML frontmatter that includes a description. Paths SHALL be formed with platform-native joining.

#### Scenario: Commands delivery writes Antigravity workflows

- **WHEN** a project is configured with Antigravity and delivery includes commands
- **THEN** each enabled OpenSpec workflow has a corresponding `opsx-<workflow-id>.md` file under `.agents/workflows`

#### Scenario: Skills-only delivery skips Antigravity workflows

- **WHEN** a project is configured with Antigravity and delivery is skills-only
- **THEN** the CLI does not create new Antigravity workflow command files under `.agents/workflows`

### Requirement: Antigravity detection uses Antigravity-specific paths

Auto-detection for Antigravity SHALL treat the presence of `.agent` or `.agents/workflows` in the project as a detection signal. The bare `.agents` directory alone SHALL NOT count as Antigravity detection, because that root is shared with Codex.

#### Scenario: Legacy agent root detects Antigravity

- **WHEN** a project contains an `.agent` directory and tool detection runs
- **THEN** Antigravity is reported as detected

#### Scenario: Workflows directory detects Antigravity

- **WHEN** a project contains `.agents/workflows` and tool detection runs
- **THEN** Antigravity is reported as detected

#### Scenario: Bare agents root does not imply Antigravity

- **WHEN** a project contains `.agents` (for example for Codex skills) but neither `.agent` nor `.agents/workflows`
- **THEN** Antigravity is not reported as detected solely for that reason

### Requirement: Legacy Antigravity agent root migrates after generation

When Antigravity is configured and OpenSpec artifacts still exist under the legacy `.agent` root, the CLI SHALL move those managed OpenSpec artifacts into the current `.agents` layout after generation, without requiring extra user consent for that migration.

#### Scenario: Legacy skills move into agents

- **WHEN** Antigravity is configured and OpenSpec skills still exist under `.agent/skills`
- **THEN** after generation those managed skills are present under `.agents/skills` according to the shared-root ownership rules

### Requirement: Antigravity install hints IDE restart

After Antigravity skills or workflow commands are installed or refreshed in a project, the CLI SHALL include Antigravity in any IDE-restart guidance it shows for harnesses that load slash workflows inside an editor process.

#### Scenario: Restart hint follows shared IDE guidance

- **WHEN** project setup or update finishes after writing Antigravity artifacts
- **THEN** the success output includes the shared IDE restart guidance so workflows reload

### Requirement: Antigravity is an implementing harness for review

Antigravity SHALL be accepted as `--main-harness antigravity` for independent review commands. Antigravity SHALL NOT be offered as an independent reviewer; review still uses the project's configured Codex, Claude Code, or Grok Build reviewer.

#### Scenario: Review accepts Antigravity as main harness

- **WHEN** a user runs a review command with `--main-harness antigravity` and a configured reviewer
- **THEN** the CLI accepts Antigravity as the implementing harness and proceeds with the configured reviewer
