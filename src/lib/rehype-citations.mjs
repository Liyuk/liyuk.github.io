// Automatically link inline numeric citations like `[1]` or `[1, 2]` in article
// bodies to the matching entry in the trailing References section (`#ref-1`),
// and append a `↩` backref link (`#citeref-1`) to each cited entry.
//
// Runs idempotently on Astro's Markdown rehype AST:
// - Recognizes `<ol><li>` lists (starting from `ol.properties.start || 1`) and
//   `[1] ...` paragraphs under a trailing References `<h2>`.
// - Skips code blocks, links, SVGs, scripts, styles, existing `<sup>` elements,
//   and math/mermaid containers.
// - Gives repeated citations unique IDs (`citeref-1`, `citeref-1-2`, ...) so
//   document IDs stay strictly unique for accessibility.
import { visit } from 'unist-util-visit';

const REF_HEADING_RE =
  /^(?:(?:public\s+)?references(?:\b|$)|参考文献|参考与出处|引用与出处|参考资料|参考链接|参考$)/i;
const INLINE_CITE_RE = /\[(\d+(?:\s*[,，]\s*\d+)*)\]/g;
const PARAGRAPH_REF_RE = /^\s*\[(\d+)\]\s*/;

const SKIP_TAGS = new Set(['code', 'pre', 'a', 'svg', 'script', 'style', 'sup']);

function plainText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';
  if (Array.isArray(node.children)) {
    return node.children.map(plainText).join('');
  }
  return '';
}

function classList(node) {
  const cls = node?.properties?.className;
  if (Array.isArray(cls)) return cls.map(String);
  if (typeof cls === 'string') return cls.split(/\s+/).filter(Boolean);
  return [];
}

function addClass(node, name) {
  node.properties = node.properties ?? {};
  const list = classList(node);
  if (!list.includes(name)) list.push(name);
  node.properties.className = list;
}

function shouldSkipElement(node) {
  if (node?.type !== 'element') return false;
  if (SKIP_TAGS.has(node.tagName)) return true;
  const classes = classList(node);
  return classes.some((c) => c.includes('katex') || c.includes('mermaid'));
}

function hasBackref(node) {
  let found = false;
  visit(node, 'element', (el) => {
    if (el.tagName === 'a' && classList(el).includes('cite-backref')) {
      found = true;
    }
  });
  return found;
}

export function rehypeCitations() {
  return (tree) => {
    if (!Array.isArray(tree?.children)) return;

    const refHeadingIdx = tree.children.findIndex(
      (node) =>
        node?.type === 'element' &&
        node.tagName === 'h2' &&
        REF_HEADING_RE.test(plainText(node).trim()),
    );
    if (refHeadingIdx === -1) return;

    const refNodes = new Map();
    for (let i = refHeadingIdx + 1; i < tree.children.length; i++) {
      const sibling = tree.children[i];
      if (sibling?.type !== 'element') continue;
      if (sibling.tagName === 'h2') break;

      if (sibling.tagName === 'ol') {
        let num = Number(sibling.properties?.start) || 1;
        for (const child of sibling.children ?? []) {
          if (child?.type !== 'element' || child.tagName !== 'li') continue;
          child.properties = child.properties ?? {};
          if (!child.properties.id) child.properties.id = `ref-${num}`;
          addClass(child, 'cite-item');
          refNodes.set(num, child);
          num++;
        }
      } else if (sibling.tagName === 'p') {
        const match = plainText(sibling).match(PARAGRAPH_REF_RE);
        if (!match) continue;
        const num = Number(match[1]);
        sibling.properties = sibling.properties ?? {};
        if (!sibling.properties.id) sibling.properties.id = `ref-${num}`;
        addClass(sibling, 'cite-item');
        refNodes.set(num, sibling);
      }
    }

    if (refNodes.size === 0) return;

    const counts = new Map();
    const firstCiteref = new Map();

    const transformSubtree = (node) => {
      if (shouldSkipElement(node) || !Array.isArray(node?.children)) return;

      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child?.type === 'element') {
          transformSubtree(child);
          continue;
        }
        if (child?.type !== 'text' || !child.value.includes('[')) continue;

        INLINE_CITE_RE.lastIndex = 0;
        const value = child.value;
        const replacement = [];
        let lastIndex = 0;
        let changed = false;
        let match;

        while ((match = INLINE_CITE_RE.exec(value)) !== null) {
          const nums = match[1]
            .split(/\s*[,，]\s*/)
            .map((part) => Number(part.trim()));

          if (!nums.every((n) => Number.isInteger(n) && refNodes.has(n))) {
            continue;
          }

          if (match.index > lastIndex) {
            replacement.push({ type: 'text', value: value.slice(lastIndex, match.index) });
          }

          for (const n of nums) {
            const count = (counts.get(n) ?? 0) + 1;
            counts.set(n, count);
            const citeId = count === 1 ? `citeref-${n}` : `citeref-${n}-${count}`;
            if (count === 1) firstCiteref.set(n, citeId);

            replacement.push({
              type: 'element',
              tagName: 'sup',
              properties: { className: ['cite-ref'] },
              children: [
                {
                  type: 'element',
                  tagName: 'a',
                  properties: {
                    id: citeId,
                    href: `#ref-${n}`,
                    ariaLabel: `Reference ${n}`,
                  },
                  children: [{ type: 'text', value: `[${n}]` }],
                },
              ],
            });
          }

          lastIndex = match.index + match[0].length;
          changed = true;
        }

        if (!changed) continue;
        if (lastIndex < value.length) {
          replacement.push({ type: 'text', value: value.slice(lastIndex) });
        }

        node.children.splice(i, 1, ...replacement);
        i += replacement.length - 1;
      }
    };

    for (let i = 0; i < refHeadingIdx; i++) {
      transformSubtree(tree.children[i]);
    }

    for (const [n, refNode] of refNodes.entries()) {
      const targetId = firstCiteref.get(n);
      if (!targetId || hasBackref(refNode)) continue;

      let insertTarget = refNode;
      if (refNode.tagName === 'li' && Array.isArray(refNode.children)) {
        for (let j = refNode.children.length - 1; j >= 0; j--) {
          const el = refNode.children[j];
          if (el?.type === 'element') {
            if (el.tagName === 'p') insertTarget = el;
            break;
          }
        }
      }

      insertTarget.children = insertTarget.children ?? [];
      insertTarget.children.push(
        { type: 'text', value: '\u00A0' },
        {
          type: 'element',
          tagName: 'a',
          properties: {
            className: ['cite-backref'],
            href: `#${targetId}`,
            ariaLabel: `Back to citation ${n}`,
          },
          children: [{ type: 'text', value: '↩' }],
        },
      );
    }
  };
}
