import test from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { rehypeCitations } from '../src/lib/rehype-citations.mjs';

async function render(md) {
  const file = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeCitations)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

test('links inline [1] and [1, 2] citations to <ol> references with unique IDs and backrefs', async () => {
  const md = `First claim [1] and combined [1, 2].

## 参考文献

1. Source One.
2. Source Two.
`;
  const html = await render(md);

  assert.match(
    html,
    /<sup class="cite-ref"><a id="citeref-1" href="#ref-1" aria-label="Reference 1">\[1\]<\/a><\/sup>/,
  );
  assert.match(
    html,
    /<sup class="cite-ref"><a id="citeref-1-2" href="#ref-1" aria-label="Reference 1">\[1\]<\/a><\/sup><sup class="cite-ref"><a id="citeref-2" href="#ref-2" aria-label="Reference 2">\[2\]<\/a><\/sup>/,
  );
  assert.match(
    html,
    /<li id="ref-1" class="cite-item">Source One\.\u00A0<a class="cite-backref" href="#citeref-1" aria-label="Back to citation 1">↩<\/a><\/li>/,
  );
  assert.match(
    html,
    /<li id="ref-2" class="cite-item">Source Two\.\u00A0<a class="cite-backref" href="#citeref-2" aria-label="Back to citation 2">↩<\/a><\/li>/,
  );
});

test('supports paragraph-style [1] reference entries', async () => {
  const md = `Forecast note [1].

## References

[1] Bates & Granger (1969).
`;
  const html = await render(md);

  assert.match(
    html,
    /<sup class="cite-ref"><a id="citeref-1" href="#ref-1" aria-label="Reference 1">\[1\]<\/a><\/sup>/,
  );
  assert.match(
    html,
    /<p id="ref-1" class="cite-item">\[1\] Bates &#x26; Granger \(1969\)\.\u00A0<a class="cite-backref" href="#citeref-1" aria-label="Back to citation 1">↩<\/a><\/p>/,
  );
});

test('skips code, links, and out-of-range markers', async () => {
  const md = `Use \`arr[1]\`, [label [1]](https://example.com), and unknown [99].

## References

1. Only Source.
`;
  const html = await render(md);

  assert.doesNotMatch(html, /class="cite-ref"/);
  assert.doesNotMatch(html, /class="cite-backref"/);
  assert.match(html, /<code>arr\[1\]<\/code>/);
  assert.match(html, /unknown \[99\]/);
});

test('ignores non-reference headings containing 参考', async () => {
  const md = `Text with [1].

## 4. 参考架构：从意图到恢复

1. Not a reference.
`;
  const html = await render(md);

  assert.doesNotMatch(html, /class="cite-ref"/);
  assert.doesNotMatch(html, /id="ref-1"/);
});
