import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

async function walkMarkdown(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(dir, entry.name);
      return entry.isDirectory() ? walkMarkdown(target) : target.endsWith('.md') ? [target] : [];
    }),
  );
  return nested.flat();
}

test('documented concrete repo paths in AGENTS, CONTRIBUTING, agent/, and SKILL.md exist', async () => {
  const root = process.cwd();
  const docs = [
    path.join(root, 'AGENTS.md'),
    path.join(root, 'CONTRIBUTING.md'),
    ...(await walkMarkdown(path.join(root, 'agent'))),
    ...(await walkMarkdown(path.join(root, '.claude/skills'))).filter((file) =>
      file.endsWith('SKILL.md'),
    ),
  ];

  const pathRe =
    /`((?:\.claude\/skills|agent|scripts|src\/lib|src\/data|\.github\/workflows)\/[A-Za-z0-9._/-]+)`/g;
  const missing = [];

  for (const doc of docs) {
    const content = await readFile(doc, 'utf8');
    for (const match of content.matchAll(pathRe)) {
      const ref = match[1];
      if (ref.includes('*') || ref.includes('<') || ref.endsWith('/')) continue;
      if (!existsSync(path.join(root, ref))) {
        missing.push(`${path.relative(root, doc)} -> ${ref}`);
      }
    }
  }

  assert.deepEqual(missing, [], `Broken documentation path references:\n${missing.join('\n')}`);
});

test('every skill under .claude/skills/ is referenced in AGENTS.md, agent/README.md, or agent/editorial-rules.md', async () => {
  const root = process.cwd();
  const skillsDir = path.join(root, '.claude/skills');
  const entries = await readdir(skillsDir, { withFileTypes: true });
  const skillNames = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (existsSync(path.join(skillsDir, entry.name, 'SKILL.md'))) {
      skillNames.push(entry.name);
    }
  }

  const indexText = (
    await Promise.all([
      readFile(path.join(root, 'AGENTS.md'), 'utf8'),
      readFile(path.join(root, 'agent/README.md'), 'utf8'),
      readFile(path.join(root, 'agent/editorial-rules.md'), 'utf8'),
    ])
  ).join('\n');

  const unreferenced = skillNames.filter((name) => !indexText.includes(name));
  assert.deepEqual(
    unreferenced,
    [],
    `Unreferenced skills missing from AGENTS.md / agent/README.md / agent/editorial-rules.md: ${unreferenced.join(', ')}`,
  );
});
