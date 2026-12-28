import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  auditEditorial,
  compareStructure,
  findCjkInDiagramsAndMath,
  findDimensionalWallHints,
  measureProseLength,
} from '../scripts/audit-editorial.mjs';

test('findCjkInDiagramsAndMath flags CJK in mermaid and math while ignoring escaped currency', () => {
  const body = [
    '价格约 \\$307.60（含税）与 \\$208.37（运费）。',
    '',
    '```mermaid',
    'flowchart LR',
    '  A["中文节点"] --> B["English"]',
    '```',
    '',
    '$$',
    'CES = 点赞 \\times 1 + 评论 \\times 4',
    '$$',
    '',
    'Inline `$E=mc^2$` and `$x + y$` are fine; $价格 = a$ is flagged.',
  ].join('\n');

  const findings = findCjkInDiagramsAndMath(body);
  const kinds = findings.map((item) => item.kind);
  assert.ok(kinds.includes('cjk-mermaid'), JSON.stringify(findings));
  assert.equal(kinds.filter((kind) => kind === 'cjk-math').length, 2, JSON.stringify(findings));
  assert.ok(!findings.some((item) => item.detail.includes('307.60')));
});

test('compareStructure ignores headings inside code fences and reports mismatches', () => {
  const zh = [
    '## 一、背景',
    '```bash',
    '# not a markdown heading',
    'echo hi',
    '```',
    '```mermaid',
    'graph TD; A-->B;',
    '```',
  ].join('\n');
  const enMatch = [
    '## 1. Context',
    '```bash',
    'echo hi',
    '```',
    '```mermaid',
    'graph TD; A-->B;',
    '```',
  ].join('\n');
  const enDiff = '## 1. Context\n### 1.1 Extra\n```bash\necho hi\n```';

  assert.deepEqual(compareStructure(zh, enMatch), []);
  const diffs = compareStructure(zh, enDiff);
  assert.ok(diffs.some((diff) => diff.kind === 'structure-headings'));
  assert.ok(diffs.some((diff) => diff.kind === 'structure-mermaid'));
});

test('findDimensionalWallHints ignores blockquotes and inline code', () => {
  const body = [
    '> 虚构但常见的情形（引用块忽略）',
    '行内代码 `作为一个 AI` 也应忽略。',
    '为了说明道理而构造了一个场景。',
    '作为一个 AI，我建议你这样做。',
  ].join('\n');

  const hints = findDimensionalWallHints(body);
  assert.equal(hints.length, 2, JSON.stringify(hints));
  assert.equal(hints[0].line, 3);
  assert.equal(hints[1].line, 4);
});

test('auditEditorial enforces length floor on published writing/research and supports --slug filter', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'liyuk-editorial-'));
  const shortEssayDir = path.join(root, 'writing/2026/12/short-essay');
  const otherDir = path.join(root, 'writing/2026/12/other-essay');
  await mkdir(shortEssayDir, { recursive: true });
  await mkdir(otherDir, { recursive: true });

  await writeFile(
    path.join(shortEssayDir, 'zh.md'),
    '---\ntitle: 短文\ndescription: 描述\ncreatedAt: 2026-12-01\ndraft: false\ntype: essay\ntags: [technology]\n---\n\n太短的正文。\n',
  );
  await writeFile(
    path.join(otherDir, 'zh.md'),
    '---\ntitle: 另一篇\ndescription: 描述\ncreatedAt: 2026-12-01\ndraft: true\ntype: essay\ntags: [technology]\n---\n\n草稿不提醒。\n',
  );

  assert.equal(measureProseLength('你好 world `code` https://example.com'), 3);
  const filtered = await auditEditorial({ contentRoot: root, slug: 'short-essay' });
  assert.equal(filtered.counts['length-floor'], 1);

  const all = await auditEditorial({ contentRoot: root });
  assert.equal(all.counts['length-floor'], 1);
});

test('auditEditorial flags long-form writing/research >= 4000 chars lacking takeaways', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'liyuk-editorial-long-'));
  const longBody = '这是一段用于测试长文长度阈值的中文句子。'.repeat(230); // ~4600 chars
  for (const [sub, fm] of [
    ['writing/2026/12/long-missing', 'type: essay'],
    ['writing/2026/12/long-with', 'type: essay\ntakeaways:\n  - "第一条结论"\n  - "第二条结论"'],
    ['writing/2026/12/long-note', 'type: note'],
  ]) {
    const dir = path.join(root, sub);
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, 'zh.md'),
      `---\ntitle: 长文\ndescription: 描述\ncreatedAt: 2026-12-01\ndraft: false\n${fm}\ntags: [technology]\n---\n\n${longBody}\n`,
    );
  }

  const result = await auditEditorial({ contentRoot: root });
  assert.equal(result.counts['longform-no-takeaways'], 1, JSON.stringify(result.findings));
  assert.equal(result.findings[0].file, 'writing/2026/12/long-missing/zh.md');
});
