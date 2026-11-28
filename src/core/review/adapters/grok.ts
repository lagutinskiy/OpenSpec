import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runProcess } from './process.js';
import type { ReviewerSettings } from '../types.js';

// Headless inspect-only review: prefer OS read-only sandbox; no plan/subagents/web/memory,
// dontAsk so permission prompts cannot hang the CLI. Prompt goes through a file
// because OpenSpec review contexts routinely exceed argv limits.
// When bubblewrap cannot create a user namespace (nested Cursor/agent sandboxes,
// locked-down kernels), retry with --sandbox off. Tool allowlist + dontAsk still
// keep the session inspect-only.
export async function reviewWithGrok(prompt: string, schema: object, cwd: string, timeoutMs: number, settings: ReviewerSettings = {}): Promise<unknown> {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'openspec-grok-review-'));
  try {
    const promptFile = path.join(temp, 'prompt.txt');
    await fs.writeFile(promptFile, prompt);
    const argsFor = (sandbox: 'read-only' | 'off') => [
      '--prompt-file', promptFile,
      '--json-schema', JSON.stringify(withoutDialect(schema)),
      '--output-format', 'json',
      '--permission-mode', 'dontAsk',
      '--tools', 'Read,Glob,Grep',
      '--sandbox', sandbox,
      '--no-plan', '--no-subagents', '--no-memory', '--disable-web-search', '--no-auto-update',
      ...(settings.model ? ['-m', settings.model] : []),
      ...(settings.effort ? ['--effort', settings.effort] : []),
    ];
    try {
      return extractReport(await runProcess('grok', argsFor('read-only'), cwd, '', timeoutMs));
    } catch (error) {
      if (!isSandboxUnavailable(error)) throw error;
      return extractReport(await runProcess('grok', argsFor('off'), cwd, '', timeoutMs));
    }
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
}

/** True when Grok/bwrap could not start the OS sandbox (nested userns, etc.). */
export function isSandboxUnavailable(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /bwrap|user namespace|unprivileged_userns|No permissions to create a new namespace|sandbox.*(failed|unavailable|cannot|refused)/i.test(text);
}

function extractReport(output: string): unknown {
  const envelope = JSON.parse(output.trim());
  if (envelope?.type === 'error' || envelope?.is_error) {
    const detail = [envelope.message, envelope.result, ...(Array.isArray(envelope.errors) ? envelope.errors : [])]
      .filter(item => item !== undefined && item !== null && item !== '')
      .map(item => typeof item === 'string' ? item : JSON.stringify(item)).join('; ').slice(0, 2000);
    throw new Error(`Grok review did not complete successfully${detail ? `: ${detail}` : ''}`);
  }
  if (isReportShape(envelope)) return envelope;
  // Headless --json-schema stamps the constrained object as structuredOutput.
  if (envelope?.structuredOutput !== undefined) return envelope.structuredOutput;
  if (envelope?.structured_output !== undefined) return envelope.structured_output;
  if (typeof envelope?.text === 'string') {
    const text = stripFence(envelope.text.trim());
    try { return JSON.parse(text); }
    catch {
      const extracted = extractFirstJsonObject(text);
      if (extracted !== undefined) return extracted;
      throw new Error('Grok review returned non-JSON text');
    }
  }
  throw new Error('Grok review returned no structured report');
}

function extractFirstJsonObject(text: string): unknown | undefined {
  const start = text.indexOf('{');
  if (start < 0) return undefined;
  for (let end = text.lastIndexOf('}'); end > start; end = text.lastIndexOf('}', end - 1)) {
    try { return JSON.parse(text.slice(start, end + 1)); }
    catch { /* keep shrinking trailing prose */ }
  }
  return undefined;
}

function isReportShape(value: unknown): boolean {
  return !!value && typeof value === 'object' && 'outcome' in value && 'summary' in value && 'findings' in value;
}

function stripFence(text: string): string {
  const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1] : text;
}

// Match Claude: drop Zod's draft 2020-12 $schema declaration when the reviewer
// schema validator is dialect-sensitive. Leaving the caller's object intact.
function withoutDialect(schema: object): object {
  const { $schema: _dialect, ...rest } = schema as Record<string, unknown>;
  return rest;
}
