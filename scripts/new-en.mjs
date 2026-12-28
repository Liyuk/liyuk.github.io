// Scaffold an English (en.md / <slug>.en.md) translation stub from a Chinese source
// according to agent/translation-spec.md. Uses Node built-ins only.
//
// Run:
//   npm run new:en -- <slug-or-zh-file> [--out <target-path>] [--force]
import { glob, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTENT_ROOT = path.join(process.cwd(), 'src/content');
const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/;

const STRICT_ALLOWED_KEYS = {
  writing: new Set([
    'title',
    'description',
    'locale',
    'translationStatus',
    'createdAt',
    'publishedAt',
    'updatedAt',
    'type',
    'featured',
    'draft',
    'tags',
    'citationUrls',
    'column',
    'translationKey',
    'takeaways',
    'seoTitle',
    'primaryQuery',
    'searchIntent',
    'relatedQueries',
  ]),
  consulting: new Set([
    'title',
    'description',
    'locale',
    'translationStatus',
    'createdAt',
    'publishedAt',
    'updatedAt',
    'episode',
    'guest',
    'format',
    'featured',
    'draft',
    'tags',
    'citationUrls',
    'column',
    'translationKey',
    'takeaways',
    'seoTitle',
    'primaryQuery',
    'searchIntent',
    'relatedQueries',
  ]),
};

const QUOTED_SCALAR_KEYS = new Set([
  'title',
  'seoTitle',
  'description',
  'highlight',
  'guest',
  'primaryQuery',
]);
const QUOTED_LIST_KEYS = new Set(['relatedQueries']);
const BLOCK_QUOTED_LIST_KEYS = new Set(['takeaways']);
const NESTED_QUOTED_KEYS = {
  hero: new Set(['alt', 'caption']),
  work: new Set(['penName', 'platform', 'status']),
  images: new Set(['alt', 'caption']),
};
const BODY_TODO =
  '<!-- TODO(en): translate body below; preserve headings, code blocks, Mermaid, and math -->';

function normalizePath(value) {
  return value.split(path.sep).join('/');
}

function unquoteYaml(raw) {
  const value = String(raw ?? '').trim();
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1).replace(/\\(["\\])/g, '$1');
    }
  }
  if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

function splitInlineItems(inner) {
  return inner
    .split(/,(?=(?:[^"]*"[^"]*")*(?:[^']*'[^']*')*[^"']*$)/u)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseFrontmatterBlocks(frontmatter) {
  const lines = frontmatter.split('\n');
  const entries = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim() || /^\s*#/.test(line)) {
      index++;
      continue;
    }
    const match = line.match(/^([A-Za-z][A-Za-z0-9]*):(?:[ \t]*(.*))?$/);
    if (!match) {
      index++;
      continue;
    }
    const [, key, rest = ''] = match;
    const rawValue = rest.trim();
    const blockLines = [];
    index++;
    while (index < lines.length) {
      const next = lines[index];
      if (next.trim() === '' || /^[ \t]+/.test(next)) {
        blockLines.push(next);
        index++;
        continue;
      }
      break;
    }
    while (blockLines.length > 0 && blockLines.at(-1).trim() === '') blockLines.pop();
    entries.push({ key, rawValue, blockLines });
  }
  return entries;
}

function parseObjectArray(blockLines) {
  const items = [];
  let current = null;
  for (const line of blockLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const itemStart = line.match(/^[ \t]+-[ \t]+([A-Za-z][A-Za-z0-9]*):[ \t]*(.*)$/);
    if (itemStart) {
      if (current) items.push(current);
      current = [{ key: itemStart[1], rawValue: itemStart[2].trim() }];
      continue;
    }
    const field = line.match(/^[ \t]+([A-Za-z][A-Za-z0-9]*):[ \t]*(.*)$/);
    if (field && current) current.push({ key: field[1], rawValue: field[2].trim() });
  }
  if (current) items.push(current);
  return items;
}

function formatObjectFields(key, fields, fieldsToTranslate, prefix) {
  const quoted = NESTED_QUOTED_KEYS[key] ?? new Set();
  const out = [];
  for (const field of fields) {
    if (quoted.has(field.key)) {
      const val = unquoteYaml(field.rawValue);
      out.push(`${field.key}: ${JSON.stringify(val)}`);
      fieldsToTranslate.add(`${prefix}.${field.key}`);
    } else {
      out.push(`${field.key}: ${field.rawValue}`);
    }
  }
  return out;
}

function isDraftTrue(entries) {
  const draft = entries.find((entry) => entry.key === 'draft');
  if (!draft) return false;
  return unquoteYaml(draft.rawValue) === 'true';
}

export function describeChineseSource(file, contentRoot = CONTENT_ROOT) {
  const rel = normalizePath(path.relative(contentRoot, file));
  const segs = rel.split('/');
  if (segs[0] === 'galleries' && segs.length === 2) {
    const slug = segs[1].replace(/\.(md|mdx)$/, '');
    if (segs[1].includes('.en.')) return null;
    return {
      file,
      collection: 'gallery',
      dirCollection: 'galleries',
      slug,
      translationKey: slug,
      defaultTarget: path.join(path.dirname(file), `${slug}.en.md`),
    };
  }
  if (segs.length === 5 && ['zh.md', 'zh.mdx'].includes(segs[4])) {
    const dirCollection = segs[0];
    const collection = dirCollection === 'projects' ? 'project' : dirCollection;
    const ext = path.extname(segs[4]);
    return {
      file,
      collection,
      dirCollection,
      slug: segs[3],
      translationKey: segs.slice(1, 4).join('/'),
      defaultTarget: path.join(path.dirname(file), `en${ext}`),
    };
  }
  return null;
}

export async function findChineseSources(query, contentRoot = CONTENT_ROOT) {
  const candidate = path.resolve(query);
  try {
    if ((await stat(candidate)).isFile()) {
      const described = describeChineseSource(candidate, contentRoot);
      if (!described) {
        throw new Error(`不是可识别的中文源文件：${query}`);
      }
      return [described];
    }
  } catch (error) {
    if (error.message?.startsWith('不是可识别的中文源文件')) throw error;
  }

  const patterns = [
    `${contentRoot}/writing/*/*/${query}/zh.md`,
    `${contentRoot}/writing/*/*/${query}/zh.mdx`,
    `${contentRoot}/consulting/*/*/${query}/zh.md`,
    `${contentRoot}/consulting/*/*/${query}/zh.mdx`,
    `${contentRoot}/research/*/*/${query}/zh.md`,
    `${contentRoot}/research/*/*/${query}/zh.mdx`,
    `${contentRoot}/projects/*/*/${query}/zh.md`,
    `${contentRoot}/projects/*/*/${query}/zh.mdx`,
    `${contentRoot}/galleries/${query}.md`,
    `${contentRoot}/galleries/${query}.mdx`,
  ];
  const matches = [];
  for (const pattern of patterns) {
    for await (const file of glob(pattern)) {
      const described = describeChineseSource(file, contentRoot);
      if (described) matches.push(described);
    }
  }
  return matches;
}

export function buildEnglishFrontmatter(sourceRaw, { collection, translationKey }) {
  const match = sourceRaw.match(FRONTMATTER_RE);
  if (!match) throw new Error('中文源文件缺少 YAML frontmatter。');
  const [, frontmatter, body = ''] = match;
  const entries = parseFrontmatterBlocks(frontmatter);
  const allowlist = STRICT_ALLOWED_KEYS[collection] ?? null;
  const fieldsToTranslate = new Set();
  const outputLines = [];
  const emitted = new Set();

  const pushLocaleFields = () => {
    if (!emitted.has('locale')) {
      outputLines.push('locale: en');
      emitted.add('locale');
    }
    if (!emitted.has('translationStatus')) {
      outputLines.push('translationStatus: draft');
      emitted.add('translationStatus');
    }
    if (!emitted.has('translationKey')) {
      outputLines.push(`translationKey: ${translationKey}`);
      emitted.add('translationKey');
    }
  };

  for (const entry of entries) {
    const { key, rawValue, blockLines } = entry;
    if (allowlist && !allowlist.has(key)) continue;
    if (key === 'locale' || key === 'translationStatus' || key === 'translationKey') {
      if (!emitted.has('locale')) pushLocaleFields();
      continue;
    }

    if (QUOTED_SCALAR_KEYS.has(key)) {
      outputLines.push(`${key}: ${JSON.stringify(unquoteYaml(rawValue))}`);
      fieldsToTranslate.add(key);
      if (key === 'description') pushLocaleFields();
      continue;
    }

    if (QUOTED_LIST_KEYS.has(key)) {
      let items = [];
      if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
        items = splitInlineItems(rawValue.slice(1, -1)).map((item) => unquoteYaml(item));
      } else if (blockLines.length > 0) {
        items = blockLines
          .map((line) => line.replace(/^[ \t]+-[ \t]+/, '').trim())
          .filter((line) => line && !line.startsWith('#'))
          .map((item) => unquoteYaml(item));
      }
      if (items.length > 0) {
        outputLines.push(`${key}: [${items.map((item) => JSON.stringify(item)).join(', ')}]`);
        fieldsToTranslate.add(key);
      }
      continue;
    }

    if (BLOCK_QUOTED_LIST_KEYS.has(key)) {
      let items = [];
      if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
        items = splitInlineItems(rawValue.slice(1, -1)).map((item) => unquoteYaml(item));
      } else if (blockLines.length > 0) {
        items = blockLines
          .map((line) => line.replace(/^[ \t]+-[ \t]+/, '').trim())
          .filter((line) => line && !line.startsWith('#'))
          .map((item) => unquoteYaml(item));
      }
      if (items.length > 0) {
        outputLines.push(`${key}:`);
        for (const item of items) outputLines.push(`  - ${JSON.stringify(item)}`);
        fieldsToTranslate.add(key);
      }
      continue;
    }

    if (key === 'images' && blockLines.length > 0) {
      const objects = parseObjectArray(blockLines);
      outputLines.push('images:');
      for (const obj of objects) {
        const rendered = formatObjectFields('images', obj, fieldsToTranslate, 'images[]');
        if (rendered.length > 0) {
          outputLines.push(`  - ${rendered[0]}`);
          for (const extra of rendered.slice(1)) outputLines.push(`    ${extra}`);
        }
      }
      continue;
    }

    if ((key === 'hero' || key === 'work') && blockLines.length > 0) {
      const fields = blockLines
        .map((line) => line.match(/^[ \t]+([A-Za-z][A-Za-z0-9]*):[ \t]*(.*)$/))
        .filter(Boolean)
        .map(([, k, v]) => ({ key: k, rawValue: v.trim() }));
      outputLines.push(`${key}:`);
      for (const rendered of formatObjectFields(key, fields, fieldsToTranslate, key)) {
        outputLines.push(`  ${rendered}`);
      }
      continue;
    }

    if (blockLines.length > 0) {
      outputLines.push(`${key}:${rawValue ? ` ${rawValue}` : ''}`);
      for (const line of blockLines) outputLines.push(line);
      continue;
    }

    outputLines.push(`${key}:${rawValue ? ` ${rawValue}` : ''}`);
    if (key === 'description') pushLocaleFields();
  }

  pushLocaleFields();

  return {
    content: `---\n${outputLines.join('\n')}\n---\n\n${BODY_TODO}\n\n${body.trimStart()}`,
    isDraft: isDraftTrue(entries),
    fieldsToTranslate: [...fieldsToTranslate],
  };
}

function parseCliArgs(argv) {
  let target = null;
  let outPath = null;
  let force = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') {
      outPath = argv[++i] ?? null;
    } else if (arg === '--force') {
      force = true;
    } else if (!arg.startsWith('-') && !target) {
      target = arg;
    }
  }
  return { target, outPath, force };
}

async function main() {
  const { target, outPath, force } = parseCliArgs(process.argv.slice(2));
  if (!target) {
    console.error('用法：npm run new:en -- <slug-or-zh-file> [--out <target-path>] [--force]');
    process.exit(2);
  }

  let sources;
  try {
    sources = await findChineseSources(target);
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }

  if (sources.length === 0) {
    console.error(`未找到中文源文件「${target}」。`);
    process.exit(1);
  }
  if (sources.length > 1) {
    console.error(`找到多个匹配项，请传入具体文件路径：`);
    for (const s of sources) console.error(`  - ${path.relative(process.cwd(), s.file)}`);
    process.exit(2);
  }

  const source = sources[0];
  const raw = await readFile(source.file, 'utf8');
  const { content, isDraft, fieldsToTranslate } = buildEnglishFrontmatter(raw, source);

  if (!isDraft && !outPath) {
    console.error(
      `拒绝写入正式英文文件：${path.relative(process.cwd(), source.file)} 已发布（draft: false）。`,
    );
    console.error(
      `按 agent/translation-spec.md 规定，请先暂存到忽略目录：npm run new:en -- ${source.slug} --out artifacts/translations/${source.slug}.en.md`,
    );
    process.exit(2);
  }

  const destination = outPath ? path.resolve(outPath) : source.defaultTarget;
  if (existsSync(destination) && !force) {
    console.error(
      `目标文件已存在：${path.relative(process.cwd(), destination)}（如需覆盖请加 --force）。`,
    );
    process.exit(1);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, content, 'utf8');
  console.log(`✔ 已生成英文骨架：${path.relative(process.cwd(), destination)}`);
  console.log(`  translationKey: ${source.translationKey}`);
  console.log(`  translationStatus: draft`);
  console.log(`  待翻译 frontmatter 字段：${fieldsToTranslate.join(', ') || '无'}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
