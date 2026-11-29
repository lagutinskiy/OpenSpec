import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { InitCommand } from '../../src/core/init.js';
import { resolveSharedSkillWriters } from '../../src/core/shared-skill-target.js';
import { AI_TOOLS } from '../../src/core/config.js';
import { CommandAdapterRegistry } from '../../src/core/command-generation/registry.js';
import { generateCommands } from '../../src/core/command-generation/generator.js';
import type { CommandContent } from '../../src/core/command-generation/types.js';

describe('Antigravity shared .agents root', () => {
  let root: string;

  beforeEach(async () => {
    root = await fs.mkdtemp(path.join(os.tmpdir(), 'openspec-antigravity-'));
    vi.stubEnv('XDG_CONFIG_HOME', path.join(root, 'config'));
    vi.stubEnv('HOME', path.join(root, 'home'));
    vi.stubEnv('USERPROFILE', path.join(root, 'home'));
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await fs.rm(root, { recursive: true, force: true });
  });

  it('keeps one shared skills tree and writes Antigravity workflows beside Codex', async () => {
    await new InitCommand({ tools: 'codex,antigravity', force: true }).execute(root);

    const skillsRoot = path.join(root, '.agents', 'skills');
    const workflowsRoot = path.join(root, '.agents', 'workflows');
    const marker = await fs.readFile(path.join(skillsRoot, '.openspec-target'), 'utf8');
    const skillNames = (await fs.readdir(skillsRoot)).filter((name) => name.startsWith('openspec-'));
    const workflowNames = (await fs.readdir(workflowsRoot)).filter((name) => name.startsWith('opsx-'));

    expect(marker.trim()).toBe('codex');
    expect(skillNames.length).toBeGreaterThan(0);
    expect(await fs.stat(path.join(skillsRoot, 'openspec-propose', 'SKILL.md'))).toBeDefined();
    expect(workflowNames).toContain('opsx-propose.md');
    expect(
      resolveSharedSkillWriters(
        root,
        AI_TOOLS.filter((tool) => tool.value === 'codex' || tool.value === 'antigravity')
      )
    ).toEqual(new Set(['codex']));
  });

  it('generates Antigravity workflow files under path.join(.agents, workflows, ...)', () => {
    const adapter = CommandAdapterRegistry.get('antigravity');
    expect(adapter).toBeDefined();

    const content: CommandContent = {
      id: 'propose',
      name: 'opsx-propose',
      description: 'Propose a change',
      category: 'openspec',
      tags: ['openspec'],
      body: 'Body text',
    };
    const [generated] = generateCommands([content], adapter!);

    expect(generated.path).toBe(path.join('.agents', 'workflows', 'opsx-propose.md'));
    expect(generated.fileContent).toContain('description: "Propose a change"');
    expect(generated.fileContent).toContain('Body text');
  });
});
