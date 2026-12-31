import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { auditContent } from '../scripts/audit-content.mjs';
import { buildEnglishFrontmatter, describeChineseSource } from '../scripts/new-en.mjs';

test('new-en scaffolds strict writing frontmatter with quoted human fields and passes auditContent', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'liyuk-new-en-'));
  const zhPath = path.join(root, 'writing/2026/12/sample-essay/zh.md');
  const enPath = path.join(root, 'writing/2026/12/sample-essay/en.md');
  const zhRaw = [
    '---',
    'title: "为什么系统会退化: 从局部便利到债务"',
    'description: "一次关于边界与演化的记录: 含 #hashtag"',
    'createdAt: 2026-12-01',
    'publishedAt: 2026-12-02',
    'draft: true',
    'type: case-study',
    'tags: [technology]',
    'column: { slug: technical-systems, order: 9 }',
    'extraUnknownKey: should-be-dropped',
    'primaryQuery: 系统架构为什么退化',
    'searchIntent: essay',
    'relatedQueries: [架构债务, 演进边界]',
    'citationUrls:',
    '  - https://example.com/source',
    '---',
    '',
    '## 一、背景',
    '',
    '正文内容。',
    '',
  ].join('\n');

  await mkdir(path.dirname(zhPath), { recursive: true });
  await writeFile(zhPath, zhRaw);

  const info = describeChineseSource(zhPath, root);
  assert.equal(info.collection, 'writing');
  assert.equal(info.translationKey, '2026/12/sample-essay');

  const { content, isDraft, fieldsToTranslate } = buildEnglishFrontmatter(zhRaw, info);
  assert.equal(isDraft, true);
  assert.ok(fieldsToTranslate.includes('title'));
  assert.ok(fieldsToTranslate.includes('primaryQuery'));
  assert.ok(fieldsToTranslate.includes('relatedQueries'));
  assert.match(content, /^locale: en$/m);
  assert.match(content, /^translationStatus: draft$/m);
  assert.match(content, /^translationKey: 2026\/12\/sample-essay$/m);
  assert.match(content, /^title: "为什么系统会退化: 从局部便利到债务"$/m);
  assert.match(content, /^description: "一次关于边界与演化的记录: 含 #hashtag"$/m);
  assert.match(content, /^type: case-study$/m);
  assert.doesNotMatch(content, /extraUnknownKey/);
  assert.doesNotMatch(content, /:\s+[^\n"]+#\s+TODO/);

  await writeFile(enPath, content);
  const audit = await auditContent({ contentRoot: root });
  assert.deepEqual(audit.errors, []);
});

test('new-en handles consulting strict schema with episode, guest, and format', () => {
  const raw = [
    '---',
    'title: 一次转岗咨询',
    'description: 关于转岗判断的整理记录。',
    'createdAt: 2026-12-03',
    'publishedAt: 2026-12-03',
    'draft: true',
    'episode: 5',
    'guest: 某业务线后端负责人',
    'format: interview',
    'tags: [career]',
    'legacyField: drop-me',
    '---',
    '',
    '正文。',
  ].join('\n');

  const { content } = buildEnglishFrontmatter(raw, {
    collection: 'consulting',
    translationKey: '2026/12/transfer',
  });
  assert.match(content, /^episode: 5$/m);
  assert.match(content, /^guest: "某业务线后端负责人"$/m);
  assert.match(content, /^format: interview$/m);
  assert.doesNotMatch(content, /legacyField/);
});

test('new-en quotes nested hero/work fields and keeps URLs and media paths verbatim for projects', () => {
  const raw = [
    '---',
    'title: 示例项目',
    'description: 项目说明。',
    'createdAt: 2026-12-04',
    'draft: true',
    'status: active',
    'repositoryUrl: https://github.com/Liyuk/example',
    'workUrl: https://example.com/work',
    'hero:',
    '  src: /images/projects/example/hero.webp',
    '  alt: 首页截图: 概览',
    '  caption: 概念插图',
    'work:',
    '  penName: 盗火的魔法师',
    '  platform: 起点中文网',
    '  status: 连载中',
    '  cover: /images/projects/example/cover.webp',
    'tags: [technology]',
    '---',
    '',
    '正文。',
  ].join('\n');

  const { content, fieldsToTranslate } = buildEnglishFrontmatter(raw, {
    collection: 'project',
    translationKey: '2026/12/example',
  });
  assert.match(content, /^  src: \/images\/projects\/example\/hero\.webp$/m);
  assert.match(content, /^  alt: "首页截图: 概览"$/m);
  assert.match(content, /^  caption: "概念插图"$/m);
  assert.match(content, /^  penName: "盗火的魔法师"$/m);
  assert.match(content, /^  platform: "起点中文网"$/m);
  assert.match(content, /^  status: "连载中"$/m);
  assert.match(content, /^  cover: \/images\/projects\/example\/cover\.webp$/m);
  assert.ok(fieldsToTranslate.includes('hero.alt'));
  assert.ok(fieldsToTranslate.includes('work.penName'));
});

test('new-en preserves gallery ids/dimensions and quotes alt/caption', () => {
  const raw = [
    '---',
    'title: 猫猫图集',
    'description: 日常记录。',
    'slug: demo-gallery',
    'createdAt: 2026-12-05',
    'draft: true',
    'cover: cat-1',
    'images:',
    '  - id: cat-1',
    '    src: /images/galleries/demo-gallery/cat-1.webp',
    '    alt: 窗边晒太阳的猫',
    '    caption: 午后: 懒洋洋',
    '    width: 1600',
    '    height: 1200',
    '---',
    '',
    '图集备注。',
  ].join('\n');

  const info = describeChineseSource(
    '/repo/src/content/galleries/demo-gallery.md',
    '/repo/src/content',
  );
  assert.equal(info.collection, 'gallery');
  assert.equal(info.translationKey, 'demo-gallery');
  assert.ok(info.defaultTarget.endsWith('galleries/demo-gallery.en.md'));

  const { content } = buildEnglishFrontmatter(raw, info);
  assert.match(content, /    id: cat-1|  - id: cat-1/);
  assert.match(content, /src: \/images\/galleries\/demo-gallery\/cat-1\.webp/);
  assert.match(content, /alt: "窗边晒太阳的猫"/);
  assert.match(content, /caption: "午后: 懒洋洋"/);
  assert.match(content, /width: 1600/);
  assert.match(content, /height: 1200/);
});

test('new-en CLI refuses writing formal sibling for published Chinese source without --out', async () => {
  const tmp = await realpath(await mkdtemp(path.join(os.tmpdir(), 'liyuk-new-en-cli-')));
  const zhFile = path.join(tmp, 'src/content/writing/2026/12/published/zh.md');
  const staged = path.join(tmp, 'staged/published.en.md');
  await mkdir(path.dirname(zhFile), { recursive: true });
  await writeFile(
    zhFile,
    '---\ntitle: 已发布\ndescription: 描述\ncreatedAt: 2026-12-01\ndraft: false\ntags: [technology]\n---\n\n正文\n',
  );

  const blocked = spawnSync(process.execPath, [path.resolve('scripts/new-en.mjs'), zhFile], {
    cwd: tmp,
    encoding: 'utf8',
  });
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /拒绝写入正式英文文件/);

  const ok = spawnSync(
    process.execPath,
    [path.resolve('scripts/new-en.mjs'), zhFile, '--out', staged],
    { cwd: tmp, encoding: 'utf8' },
  );
  assert.equal(ok.status, 0, ok.stderr);
  const written = await readFile(staged, 'utf8');
  assert.match(written, /^translationStatus: draft$/m);
});

test('new-en formats takeaways as multiline quoted YAML and passes auditContent', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'liyuk-new-en-takeaways-'));
  const zhPath = path.join(root, 'writing/2026/12/with-takeaways/zh.md');
  const enPath = path.join(root, 'writing/2026/12/with-takeaways/en.md');
  const zhRaw = [
    '---',
    'title: 带结论先看的长文',
    'description: 测试 takeaways 脚手架。',
    'createdAt: 2026-12-10',
    'publishedAt: 2026-12-10',
    'draft: true',
    'tags: [technology]',
    'takeaways:',
    '  - "结论一: 边界先于速度。"',
    '  - "结论二: 状态落盘。"',
    '---',
    '',
    '正文。',
  ].join('\n');

  await mkdir(path.dirname(zhPath), { recursive: true });
  await writeFile(zhPath, zhRaw);
  const info = describeChineseSource(zhPath, root);
  const { content, fieldsToTranslate } = buildEnglishFrontmatter(zhRaw, info);
  assert.ok(fieldsToTranslate.includes('takeaways'));
  assert.match(content, /^takeaways:\n  - "结论一: 边界先于速度。"\n  - "结论二: 状态落盘。"$/m);
  await writeFile(enPath, content);
  const audit = await auditContent({ contentRoot: root });
  assert.deepEqual(audit.errors, []);
});
