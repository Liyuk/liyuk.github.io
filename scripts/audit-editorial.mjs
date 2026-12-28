// Advisory editorial pre-review diagnostics (non-blocking by default).
// Checks: Mermaid/KaTeX English-only labels, bilingual structural parity,
// minimum length floors (zh-CN), and high-precision dimensional-wall leaks.
//
// Run:
//   npm run audit:editorial
//   npm run audit:editorial -- --slug <slug>
//   npm run audit:editorial -- --file <path>
//   npm run audit:editorial -- --strict
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/;
const CJK_RE = /[\u4e00-\u9fff]/;
const DIMENSIONAL_WALL_PATTERNS = [
  { label: 'constructed-example disclaimer', re: /为了说明道理而构造/u },
  { label: 'fictional-scenario disclaimer', re: /虚构但常见的情形/u },
  { label: 'AI persona leak', re: /作为一个\s*AI/iu },
  { label: 'AI-authored disclosure', re: /本文由\s*AI/iu },
  { label: 'prompt-response residue', re: /以下是按要求/u },
];
const ARCHIVE_CUES_RE = /只整理了?段落|仅整理|archive-preservation|原貌保留|历史存档/u;
const COLLECTIONS = ['writing', 'research', 'consulting', 'projects', 'galleries'];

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

function splitDoc(raw) {
  const match = raw.match(FRONTMATTER_RE);
  if (!match) return { frontmatter: '', body: raw };
  return { frontmatter: match[1], body: match[2] ?? '' };
}

function fmValue(frontmatter, key) {
  const raw = frontmatter.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim();
  if (!raw) return null;
  return raw.replace(/^(['"])(.*)\1$/, '$2');
}

function parseBody(body) {
  const lines = body.split('\n');
  let inFence = false;
  let fenceChar = '';
  let fenceLength = 0;
  let fenceLang = '';
  let fenceStartLine = 0;
  let currentBlock = [];

  const headings = [];
  let codeFenceCount = 0;
  const mermaidBlocks = [];
  const proseLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    const fenceMatch = line.match(/^(`{3,}|~{3,})(.*)$/);
    if (!inFence && fenceMatch) {
      inFence = true;
      fenceChar = fenceMatch[1][0];
      fenceLength = fenceMatch[1].length;
      fenceLang = fenceMatch[2].trim().split(/\s+/)[0]?.toLowerCase() ?? '';
      fenceStartLine = lineNo;
      currentBlock = [];
      codeFenceCount++;
      continue;
    }
    if (inFence) {
      const closeRe = new RegExp(`^\\s*${fenceChar}{${fenceLength},}\\s*$`);
      if (closeRe.test(line)) {
        if (fenceLang === 'mermaid') {
          mermaidBlocks.push({ line: fenceStartLine, content: currentBlock.join('\n') });
        }
        inFence = false;
        fenceLang = '';
        currentBlock = [];
      } else {
        currentBlock.push(line);
      }
      continue;
    }
    proseLines.push({ line: lineNo, text: line });
    const headingMatch = line.match(/^(#{1,6})\s+/);
    if (headingMatch) headings.push(headingMatch[1].length);
  }

  return { headings, codeFenceCount, mermaidBlocks, proseLines };
}

export function findCjkInDiagramsAndMath(body) {
  const parsed = parseBody(body);
  const findings = [];

  for (const block of parsed.mermaidBlocks) {
    if (CJK_RE.test(block.content)) {
      const snippet =
        block.content
          .split('\n')
          .find((line) => CJK_RE.test(line))
          ?.trim()
          .slice(0, 72) ?? '';
      findings.push({ kind: 'cjk-mermaid', line: block.line, detail: snippet });
    }
  }

  // Strip inline code and escaped currency dollars before scanning math spans.
  const lineMasked = parsed.proseLines.map(({ line, text }) => ({
    line,
    text: text.replace(/`[^`]*`/g, (match) => ' '.repeat(match.length)).replace(/\\\$/g, '  '),
  }));
  const joined = lineMasked.map((item) => item.text).join('\n');
  const offsets = [];
  let cursor = 0;
  for (const item of lineMasked) {
    offsets.push({ start: cursor, line: item.line });
    cursor += item.text.length + 1;
  }
  const lineAt = (index) => {
    let found = 1;
    for (const item of offsets) {
      if (item.start <= index) found = item.line;
      else break;
    }
    return found;
  };

  for (const match of joined.matchAll(/\$\$[\s\S]*?\$\$|\$(?!\s)([^$\n]+?)(?<!\s)\$/g)) {
    if (CJK_RE.test(match[0])) {
      findings.push({
        kind: 'cjk-math',
        line: lineAt(match.index ?? 0),
        detail: match[0].replace(/\s+/g, ' ').trim().slice(0, 72),
      });
    }
  }

  return findings;
}

export function compareStructure(zhBody, enBody) {
  const zh = parseBody(zhBody);
  const en = parseBody(enBody);
  const diffs = [];

  if (zh.headings.join(',') !== en.headings.join(',')) {
    diffs.push({
      kind: 'structure-headings',
      detail: `headings zh=[${zh.headings.join(',')}] vs en=[${en.headings.join(',')}]`,
    });
  }
  if (zh.codeFenceCount !== en.codeFenceCount) {
    diffs.push({
      kind: 'structure-code-fences',
      detail: `code fences zh=${zh.codeFenceCount} vs en=${en.codeFenceCount}`,
    });
  }
  if (zh.mermaidBlocks.length !== en.mermaidBlocks.length) {
    diffs.push({
      kind: 'structure-mermaid',
      detail: `mermaid blocks zh=${zh.mermaidBlocks.length} vs en=${en.mermaidBlocks.length}`,
    });
  }
  return diffs;
}

export function measureProseLength(body) {
  const parsed = parseBody(body);
  const prose = parsed.proseLines
    .map(({ text }) => text)
    .join('\n')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/`[^`]*`/g, ' ');
  const cjkChars = (prose.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = (prose.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  return cjkChars + latinWords;
}

export function findDimensionalWallHints(body) {
  const parsed = parseBody(body);
  const hints = [];
  for (const { line, text } of parsed.proseLines) {
    if (/^\s*>/.test(text)) continue;
    const scrubbed = text.replace(/`[^`]*`/g, '');
    for (const pattern of DIMENSIONAL_WALL_PATTERNS) {
      if (pattern.re.test(scrubbed)) {
        hints.push({
          kind: 'dimensional-wall',
          line,
          detail: `${pattern.label}: ${text.trim().slice(0, 72)}`,
        });
      }
    }
  }
  return hints;
}

function describeEntry(contentRoot, file) {
  const rel = normalizePath(path.relative(contentRoot, file));
  const segs = rel.split('/');
  const collection = segs[0];
  if (!COLLECTIONS.includes(collection)) return null;
  const filename = segs.at(-1);
  if (!filename || filename.startsWith('_') || !/\.(md|mdx)$/.test(filename)) return null;
  if (collection === 'galleries') {
    const slug = filename.replace(/\.en\.(md|mdx)$/, '').replace(/\.(md|mdx)$/, '');
    return {
      collection,
      key: `galleries/${slug}`,
      slug,
      locale: filename.includes('.en.') ? 'en' : 'zh-CN',
      relativePath: rel,
      file,
    };
  }
  if (segs.length !== 5 || !['zh.md', 'zh.mdx', 'en.md', 'en.mdx'].includes(filename)) return null;
  return {
    collection,
    key: segs.slice(0, 4).join('/'),
    slug: segs[3],
    locale: filename.startsWith('en.') ? 'en' : 'zh-CN',
    relativePath: rel,
    file,
  };
}

export async function auditEditorial({
  contentRoot = path.join(process.cwd(), 'src/content'),
  slug = null,
  file = null,
} = {}) {
  const targetAbs = file ? path.resolve(file) : null;
  const pairs = new Map();

  for (const collection of COLLECTIONS) {
    const files = await walk(path.join(contentRoot, collection));
    for (const candidate of files.filter((item) => /\.(md|mdx)$/.test(item))) {
      const desc = describeEntry(contentRoot, candidate);
      if (!desc) continue;
      const entry = pairs.get(desc.key) ?? { collection: desc.collection, slug: desc.slug };
      entry[desc.locale] = desc;
      pairs.set(desc.key, entry);
    }
  }

  const findings = [];
  for (const [key, pair] of pairs) {
    if (slug && pair.slug !== slug) continue;
    if (targetAbs && pair['zh-CN']?.file !== targetAbs && pair.en?.file !== targetAbs) continue;

    let zhDoc = null;
    let enDoc = null;
    if (pair['zh-CN']) {
      zhDoc = splitDoc(await readFile(pair['zh-CN'].file, 'utf8'));
      for (const item of findCjkInDiagramsAndMath(zhDoc.body)) {
        findings.push({
          category: item.kind,
          file: pair['zh-CN'].relativePath,
          line: item.line,
          detail: item.detail,
        });
      }
      for (const item of findDimensionalWallHints(zhDoc.body)) {
        findings.push({
          category: item.kind,
          file: pair['zh-CN'].relativePath,
          line: item.line,
          detail: item.detail,
        });
      }

      const isDraft = fmValue(zhDoc.frontmatter, 'draft') === 'true';
      const isArchive = ARCHIVE_CUES_RE.test(zhDoc.body.slice(0, 600));
      if (
        !isDraft &&
        !isArchive &&
        (pair.collection === 'writing' || pair.collection === 'research')
      ) {
        const len = measureProseLength(zhDoc.body);
        const type = fmValue(zhDoc.frontmatter, 'type') ?? 'essay';
        const floor = pair.collection === 'research' ? 5000 : type === 'note' ? 500 : 1500;
        if (len < floor) {
          findings.push({
            category: 'length-floor',
            file: pair['zh-CN'].relativePath,
            line: null,
            detail: `${pair.collection}/${pair.collection === 'writing' ? type : 'paper'} length ${len} < ${floor}`,
          });
        }
        const hasTakeaways =
          /^takeaways:\s*$/m.test(zhDoc.frontmatter) || /^takeaways:\s*\[/m.test(zhDoc.frontmatter);
        if (len >= 4000 && !(pair.collection === 'writing' && type === 'note') && !hasTakeaways) {
          findings.push({
            category: 'longform-no-takeaways',
            file: pair['zh-CN'].relativePath,
            line: null,
            detail: `long-form (${len} chars) has no takeaways`,
          });
        }
      }
    }

    if (pair.en) {
      enDoc = splitDoc(await readFile(pair.en.file, 'utf8'));
      for (const item of findCjkInDiagramsAndMath(enDoc.body)) {
        findings.push({
          category: item.kind,
          file: pair.en.relativePath,
          line: item.line,
          detail: item.detail,
        });
      }
      for (const item of findDimensionalWallHints(enDoc.body)) {
        findings.push({
          category: item.kind,
          file: pair.en.relativePath,
          line: item.line,
          detail: item.detail,
        });
      }
    }

    if (zhDoc && enDoc) {
      for (const diff of compareStructure(zhDoc.body, enDoc.body)) {
        findings.push({ category: diff.kind, file: key, line: null, detail: diff.detail });
      }
    }
  }

  const counts = {};
  for (const item of findings) counts[item.category] = (counts[item.category] ?? 0) + 1;
  return { findings, counts };
}

function parseCliArgs(argv) {
  let slug = null;
  let file = null;
  let strict = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--slug') slug = argv[++i] ?? null;
    else if (arg === '--file') file = argv[++i] ?? null;
    else if (arg === '--strict') strict = true;
  }
  return { slug, file, strict };
}

async function main() {
  const { slug, file, strict } = parseCliArgs(process.argv.slice(2));
  const { findings, counts } = await auditEditorial({ slug, file });
  if (findings.length === 0) {
    console.log('编辑预检通过：未发现提示项。');
    return;
  }
  console.log(`编辑预检（建议性诊断，共 ${findings.length} 项）：`);
  for (const [category, count] of Object.entries(counts).sort()) {
    console.log(`  - ${category}: ${count}`);
  }
  console.log('');
  for (const item of findings) {
    const loc = item.line ? `${item.file}:${item.line}` : item.file;
    console.log(`  [${item.category}] ${loc} — ${item.detail}`);
  }
  if (strict) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
