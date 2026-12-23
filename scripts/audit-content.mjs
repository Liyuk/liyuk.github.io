// Cross-entry content audit. Astro validates each file against its schema; this
// script validates repository-wide agreements that a single entry cannot see:
// locale file conventions, translation pairs, shared metadata, taxonomy, and
// obvious public-content safety signals.
//
// Run: npm run audit:content
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tags as tagRegistry } from '../src/lib/taxonomy.ts';
import { translationStatusForLocale } from '../src/lib/content-model.ts';
import { TITLE_WIDTH_BUDGET, visualWidth } from '../src/lib/seo.ts';

export const TRANSLATION_POLICY = {
  writing: 'required',
  consulting: 'required',
  projects: 'required',
  galleries: 'required',
  // Research English routes deliberately use the documented zh-CN fallback while
  // a translation is pending. Each exception remains visible as a warning.
  research: 'fallback-allowed',
};

const CONTENT_COLLECTIONS = Object.keys(TRANSLATION_POLICY);
const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---(?:\n|$)/;
const URL_FIELDS = ['repositoryUrl', 'websiteUrl', 'paperUrl', 'workUrl'];
const SENSITIVE_PATTERNS = [
  /(?:api[_-]?key|access[_-]?token|secret)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{16,}/i,
  /\bsk-[A-Za-z0-9]{16,}\b/,
  /\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}\b/,
];

function normalizePath(value) {
  return value.split(path.sep).join('/');
}

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(target) : [target];
    }),
  );
  return nested.flat();
}

function frontmatterOf(raw) {
  return raw.match(FRONTMATTER_RE)?.[1] ?? null;
}

function valueOf(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
  return match?.[1]?.trim() ?? null;
}

function unquote(value) {
  if (value == null) return value;
  const match = value.match(/^(['"])(.*)\1$/);
  if (!match) return value;
  // Double-quoted YAML escapes `\"` and `\\`; single-quoted doubles `''`.
  return match[1] === '"' ? match[2].replace(/\\(["\\])/g, '$1') : match[2].replace(/''/g, "'");
}

function boolOf(frontmatter, key, fallback = false) {
  const value = valueOf(frontmatter, key);
  if (value == null) return fallback;
  return value === 'true';
}

function yamlListOf(frontmatter, key) {
  const inline = valueOf(frontmatter, key);
  if (inline && inline.startsWith('[') && inline.endsWith(']')) {
    return inline
      .slice(1, -1)
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/u)
      .map((item) => unquote(item.trim()))
      .filter(Boolean)
      .sort();
  }
  const block = frontmatter.match(
    new RegExp(`^${key}:[ \\t]*(?:#[^\\n]*)?\\n((?:[ \\t]+-[ \\t]+[^\\n]*\\n?)+)`, 'm'),
  );
  if (block) {
    return block[1]
      .split('\n')
      .map((line) => line.replace(/^[ \t]+-[ \t]+/, '').trim())
      .filter(Boolean)
      .map((item) => unquote(item))
      .filter(Boolean)
      .sort();
  }
  return [];
}

function tagsOf(frontmatter) {
  return yamlListOf(frontmatter, 'tags');
}

function columnOf(frontmatter) {
  return (valueOf(frontmatter, 'column') ?? '').replace(/\s+/g, '');
}

function entryDescriptor(contentRoot, file) {
  const rel = normalizePath(path.relative(contentRoot, file));
  const segments = rel.split('/');
  const [collection] = segments;
  if (!CONTENT_COLLECTIONS.includes(collection)) return null;

  const filename = segments.at(-1);
  if (!filename || filename.startsWith('_') || !/\.(md|mdx)$/.test(filename)) return null;

  if (collection === 'galleries') {
    const slug = filename.replace(/\.en\.(md|mdx)$/, '').replace(/\.(md|mdx)$/, '');
    return {
      collection,
      key: slug,
      localeFromName: filename.includes('.en.') ? 'en' : 'zh-CN',
      relativePath: rel,
    };
  }

  if (segments.length !== 5 || !['zh.md', 'zh.mdx', 'en.md', 'en.mdx'].includes(filename)) {
    return { collection, key: null, localeFromName: null, relativePath: rel };
  }
  return {
    collection,
    key: segments.slice(1, 4).join('/'),
    localeFromName: filename.startsWith('en.') ? 'en' : 'zh-CN',
    relativePath: rel,
  };
}

// The search-result title is `seoTitle` when present, otherwise `title`. It
// must fit the width budget (CJK counts double) so Google does not truncate or
// rewrite it; the full `title` still renders as the page h1. See the
// "Search titles" rule in agent/editorial-rules.md.
function validateSearchTitle(entry, errors) {
  const title = unquote(valueOf(entry.frontmatter, 'title')) ?? '';
  const seoTitle = unquote(valueOf(entry.frontmatter, 'seoTitle'));
  if (seoTitle != null) {
    if (visualWidth(seoTitle) > TITLE_WIDTH_BUDGET)
      errors.push(
        `${entry.relativePath}: seoTitle 宽度 ${visualWidth(seoTitle)} 超过 ${TITLE_WIDTH_BUDGET}（中文按 2 计）。`,
      );
    if (seoTitle === title)
      errors.push(`${entry.relativePath}: seoTitle 与 title 相同；标题已够短时删除 seoTitle。`);
    return;
  }
  if (visualWidth(title) > TITLE_WIDTH_BUDGET)
    errors.push(
      `${entry.relativePath}: title 宽度 ${visualWidth(title)} 超过 ${TITLE_WIDTH_BUDGET}（中文按 2 计），请补一个关键词前置的 seoTitle。`,
    );
}

function reportSafetySignals(raw, relativePath, warnings) {
  if (/https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\b/i.test(raw)) {
    warnings.push(
      `${relativePath}: 包含 localhost/127.0.0.1 示例；确认它是面向读者的示例而非私有地址。`,
    );
  }
  if (/(?:^|[\s"'])\/(?:Users|home)\//m.test(raw)) {
    warnings.push(`${relativePath}: 包含本机绝对路径；发布前确认不泄露个人目录信息。`);
  }
  if (SENSITIVE_PATTERNS.some((pattern) => pattern.test(raw))) {
    warnings.push(`${relativePath}: 命中疑似密钥/令牌模式；发布前必须人工复核。`);
  }
}

const SHARED_SCALAR_KEYS = [
  'createdAt',
  'publishedAt',
  'updatedAt',
  'status',
  'version',
  'repositoryUrl',
  'websiteUrl',
  'paperUrl',
  'workUrl',
  'searchIntent',
  'episode',
  'parentProject',
];

function compareSharedMetadata(source, translation, errors) {
  for (const key of SHARED_SCALAR_KEYS) {
    const left = unquote(valueOf(source.frontmatter, key)) ?? '';
    const right = unquote(valueOf(translation.frontmatter, key)) ?? '';
    if (left !== right) {
      errors.push(
        `${translation.relativePath}: ${key} 必须与中文源文件 ${source.relativePath} 一致。`,
      );
    }
  }

  for (const key of ['draft', 'featured']) {
    if (boolOf(source.frontmatter, key) !== boolOf(translation.frontmatter, key)) {
      errors.push(
        `${translation.relativePath}: ${key} 必须与中文源文件 ${source.relativePath} 一致。`,
      );
    }
  }

  if (source.collection === 'writing') {
    const leftType = unquote(valueOf(source.frontmatter, 'type')) ?? 'essay';
    const rightType = unquote(valueOf(translation.frontmatter, 'type')) ?? 'essay';
    if (leftType !== rightType) {
      errors.push(
        `${translation.relativePath}: type 必须与中文源文件 ${source.relativePath} 一致。`,
      );
    }
  }

  if (source.collection === 'consulting') {
    const leftFormat = unquote(valueOf(source.frontmatter, 'format')) ?? 'career-case';
    const rightFormat = unquote(valueOf(translation.frontmatter, 'format')) ?? 'career-case';
    if (leftFormat !== rightFormat) {
      errors.push(
        `${translation.relativePath}: format 必须与中文源文件 ${source.relativePath} 一致。`,
      );
    }
  }

  for (const key of ['tags', 'citationUrls']) {
    if (
      yamlListOf(source.frontmatter, key).join('|') !==
      yamlListOf(translation.frontmatter, key).join('|')
    ) {
      errors.push(
        `${translation.relativePath}: ${key} 必须与中文源文件 ${source.relativePath} 一致。`,
      );
    }
  }

  const leftTakeaways = yamlListOf(source.frontmatter, 'takeaways');
  const rightTakeaways = yamlListOf(translation.frontmatter, 'takeaways');
  if (leftTakeaways.length !== rightTakeaways.length) {
    errors.push(
      `${translation.relativePath}: takeaways 条目数量（${rightTakeaways.length}）必须与中文源文件 ${source.relativePath}（${leftTakeaways.length}）一致。`,
    );
  }

  if (columnOf(source.frontmatter) !== columnOf(translation.frontmatter)) {
    errors.push(
      `${translation.relativePath}: column 必须与中文源文件 ${source.relativePath} 一致。`,
    );
  }
}

function validateUrls(entry, errors) {
  for (const field of URL_FIELDS) {
    const raw = valueOf(entry.frontmatter, field);
    if (raw && !/^https:\/\//.test(unquote(raw))) {
      errors.push(`${entry.relativePath}: ${field} 必须使用 https URL。`);
    }
  }
}

export async function auditContent({ contentRoot = path.join(process.cwd(), 'src/content') } = {}) {
  const errors = [];
  const warnings = [];
  const entriesByArticle = new Map();

  for (const collection of CONTENT_COLLECTIONS) {
    const files = await walk(path.join(contentRoot, collection));
    for (const file of files.filter((candidate) => /\.(md|mdx)$/.test(candidate))) {
      const raw = await readFile(file, 'utf8');
      const descriptor = entryDescriptor(contentRoot, file);
      if (!descriptor) continue;
      if (!descriptor.key || !descriptor.localeFromName) {
        errors.push(
          `${descriptor.relativePath}: 文件名必须遵循 zh.md/en.md（图集为 <slug>.md/<slug>.en.md）约定。`,
        );
        continue;
      }

      const frontmatter = frontmatterOf(raw);
      if (!frontmatter) {
        errors.push(`${descriptor.relativePath}: 缺少 YAML frontmatter。`);
        continue;
      }

      const entry = { ...descriptor, frontmatter, raw };
      const declaredLocale = unquote(valueOf(frontmatter, 'locale')) ?? 'zh-CN';
      if (declaredLocale !== descriptor.localeFromName) {
        errors.push(
          `${descriptor.relativePath}: 文件名对应 locale ${descriptor.localeFromName}，实际为 ${declaredLocale}。`,
        );
      }

      const expectedTranslationKey = descriptor.key;
      const translationKey = unquote(valueOf(frontmatter, 'translationKey'));
      if (translationKey && translationKey !== expectedTranslationKey) {
        errors.push(
          `${descriptor.relativePath}: translationKey 应为 "${expectedTranslationKey}"，实际为 "${translationKey}"。`,
        );
      }
      const status = unquote(valueOf(frontmatter, 'translationStatus')) ?? 'original';
      const isDraft = boolOf(frontmatter, 'draft');
      if (descriptor.localeFromName === 'zh-CN') {
        if (status !== 'original') {
          errors.push(`${descriptor.relativePath}: 中文源文件 translationStatus 必须为 original。`);
        }
      } else {
        if (!translationKey)
          errors.push(`${descriptor.relativePath}: 英文文件必须声明 translationKey。`);
        if (!['draft', 'reviewed'].includes(status)) {
          errors.push(
            `${descriptor.relativePath}: 英文文件 translationStatus 必须为 draft 或 reviewed。`,
          );
        }
      }
      if (!isDraft && status !== translationStatusForLocale(declaredLocale)) {
        errors.push(
          `${descriptor.relativePath}: 已发布的 ${declaredLocale} 内容 translationStatus 必须为 ${translationStatusForLocale(declaredLocale)}。`,
        );
      }

      for (const tag of tagsOf(frontmatter)) {
        if (!(tag in tagRegistry)) errors.push(`${descriptor.relativePath}: 未注册标签 "${tag}"。`);
      }
      if (!isDraft) validateSearchTitle(entry, errors);
      validateUrls(entry, errors);
      reportSafetySignals(raw, descriptor.relativePath, warnings);

      const articleId = `${descriptor.collection}/${descriptor.key}`;
      const variants = entriesByArticle.get(articleId) ?? {};
      if (variants[descriptor.localeFromName]) {
        errors.push(
          `${descriptor.relativePath}: 与 ${variants[descriptor.localeFromName].relativePath} 产生重复的 ${descriptor.localeFromName} 内容变体。`,
        );
      }
      variants[descriptor.localeFromName] = entry;
      entriesByArticle.set(articleId, variants);
    }
  }

  for (const [articleId, variants] of entriesByArticle) {
    const source = variants['zh-CN'];
    const translation = variants.en;
    if (!source && translation) {
      errors.push(`${translation.relativePath}: 英文文件缺少对应中文源文件（${articleId}）。`);
      continue;
    }
    if (!source) continue;

    const sourceIsPublic = !boolOf(source.frontmatter, 'draft');
    const policy = TRANSLATION_POLICY[source.collection];
    if (sourceIsPublic && !translation) {
      const message = `${source.relativePath}: 已发布中文内容缺少英文 sibling；策略为 ${policy}。`;
      (policy === 'required' ? errors : warnings).push(message);
      continue;
    }
    if (translation) {
      compareSharedMetadata(source, translation, errors);
    }
  }

  return { errors, warnings };
}

async function main() {
  const { errors, warnings } = await auditContent();
  for (const warning of warnings) console.warn(`  ⚠ ${warning}`);
  for (const error of errors) console.error(`  ✘ ${error}`);

  if (errors.length) {
    console.error(`\n内容审计未通过：${errors.length} 个错误，${warnings.length} 个警告。`);
    process.exitCode = 1;
  } else {
    console.log(`内容审计通过：${warnings.length} 个需要人工复核的警告。`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
