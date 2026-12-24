import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { hasValidPublishedTranslationStatus, isPreviewable, notDraft, previewable, publishedIn, columnVisibleIn, translationStatusForLocale } from '../src/lib/content-model.ts';
import { site } from '../src/data/site.mjs';
import { i18n } from '../src/i18n/index.mjs';
import { groupByYear, groupByYearMonth, getChronologicalNeighbors, sortByCreatedAt, sortByLastUpdatedAt } from '../src/lib/timeline.ts';
import { columnEntryUrl, columnUrl, consultingUrl, contentUrl, entryUrl, galleryUrl, projectUrl, researchUrl, tagUrl, writingUrl } from '../src/lib/content-paths.ts';
import { parseColumnField } from '../scripts/audit-columns.mjs';
import { parseContentDate } from '../src/lib/content-date.ts';
import { getColumn, getColumnEntries, getIndexableTags, getRelatedEntries, getTag } from '../src/lib/taxonomy.ts';
import { getContentFeatures } from '../src/lib/content-features.ts';
import { createContentDiscoveryDocument } from '../src/lib/content-discovery.ts';
import { getGalleryCover } from '../src/lib/gallery.ts';

test('previewable exposes real drafts only in development', () => {
  const draft = { id: '2026/08/example/zh', data: { draft: true, locale: 'zh-CN' } };
  const published = { id: '2026/08/example/zh', data: { draft: false, locale: 'zh-CN' } };
  const template = { id: '_template', data: { draft: true, locale: 'zh-CN' } };

  assert.equal(isPreviewable(draft, true), true);
  assert.equal(isPreviewable(draft, false), false);
  assert.equal(isPreviewable(published, false), true);
  assert.equal(previewable(draft), false);
  assert.equal(isPreviewable(template, true), false);
});

test('the published predicates select non-draft content for the right locale', () => {
  assert.equal(notDraft({ data: { draft: false, locale: 'zh-CN' } }), true);
  assert.equal(notDraft({ data: { draft: true, locale: 'zh-CN' } }), false);
  assert.equal(publishedIn('zh-CN')({ data: { draft: false, locale: 'zh-CN' } }), true);
  assert.equal(publishedIn('zh-CN')({ data: { draft: false, locale: 'en' } }), false);
  assert.equal(publishedIn('en')({ data: { draft: false, locale: 'en' } }), true);
});

test('column archives preview real drafts only in development', () => {
  const draft = { id: '2026/10/example/zh', data: { draft: true, locale: 'zh-CN' } };
  const published = { id: '2026/10/live/zh', data: { draft: false, locale: 'zh-CN' } };
  const otherLocale = { id: '2026/10/example/en', data: { draft: false, locale: 'en' } };
  const template = { id: '_template', data: { draft: true, locale: 'zh-CN' } };

  assert.equal(columnVisibleIn('zh-CN', true)(draft), true);
  assert.equal(columnVisibleIn('zh-CN', false)(draft), false);
  assert.equal(columnVisibleIn('zh-CN', false)(published), true);
  assert.equal(columnVisibleIn('zh-CN', true)(otherLocale), false);
  assert.equal(columnVisibleIn('zh-CN', true)(template), false);
});

test('published translation status matches the page locale', () => {
  assert.equal(translationStatusForLocale('zh-CN'), 'original');
  assert.equal(translationStatusForLocale('en'), 'reviewed');
  assert.equal(hasValidPublishedTranslationStatus({ data: { draft: false, locale: 'en', translationStatus: 'reviewed' } }), true);
  assert.equal(hasValidPublishedTranslationStatus({ data: { draft: false, locale: 'en', translationStatus: 'draft' } }), false);
  assert.equal(hasValidPublishedTranslationStatus({ data: { draft: true, locale: 'en', translationStatus: 'draft' } }), true);
});
test('shared public copy lives in one site configuration', () => {
  assert.equal(site.locale, 'zh-CN');
  assert.equal(site.name, 'Liyuk');
  assert.equal(site.title, '沉默土豆的烹饪指南 — Liyuk');
  assert.equal(site.navigation[0].href, '/columns/');
  assert.equal(site.translation.mode, 'manual-review');
});

test('system copy is available in Chinese and English', () => {
  assert.equal(i18n('zh-CN').brand, '沉默土豆的烹饪指南');
  assert.equal(i18n('en').brand, 'Silent Potato’s Cookbook');
  assert.equal(i18n('zh-CN').navigation.writing, '写作');
  assert.equal(i18n('en').navigation.writing, 'Writing');
  assert.equal(i18n('en').theme.toDark, 'Switch to dark mode');
  assert.equal(i18n('zh-CN').chat.launcher, '站内 AI 助手');
  assert.equal(i18n('zh-CN').chat.title, '问问本站内容');
  assert.equal(i18n('zh-CN').page.search.aiAction, '让 AI 根据本站文章回答');
  assert.equal(i18n('en').chat.launcher, 'Site AI assistant');
  assert.equal(i18n('en').page.search.aiAction, 'Ask AI using site articles');
  assert.match(i18n('en').chat.privacy, /Google Gemini/);
});

test('public page copy is centrally managed for both languages', () => {
  assert.deepEqual(i18n('zh-CN').page.home.title, ['沉默土豆的', '烹饪指南。']);
  assert.equal(i18n('zh-CN').page.writing.metaDescription, '关于技术、工作与日常的写作。');
  assert.equal(i18n('en').page.home.byline, 'Liyuk · Field Notes on Technology, Leadership & Life');
});

test('chronological neighbors follow publication order and omit missing sides', () => {
  const newest = { id: 'newest', data: { createdAt: new Date('2020-01-01'), publishedAt: new Date('2026-08-20') } };
  const middle = { id: 'middle', data: { createdAt: new Date('2020-01-02'), publishedAt: new Date('2026-08-19') } };
  const oldest = { id: 'oldest', data: { createdAt: new Date('2020-01-03'), publishedAt: new Date('2026-08-18') } };
  assert.deepEqual(getChronologicalNeighbors([oldest, newest, middle], newest), { previous: undefined, next: middle });
  assert.deepEqual(getChronologicalNeighbors([oldest, newest, middle], middle), { previous: newest, next: oldest });
  assert.deepEqual(getChronologicalNeighbors([oldest, newest, middle], oldest), { previous: middle, next: undefined });
  assert.deepEqual(getChronologicalNeighbors([newest], newest), { previous: undefined, next: undefined });
});

test('detail URL helpers map collection keys to public routes', () => {
  assert.equal(projectUrl('2026/08/example/zh'), '/projects/2026/08/example/');
  assert.equal(projectUrl('2026/08/example/en', 'en'), '/en/projects/2026/08/example/');
  assert.equal(researchUrl('2026/08/example/zh'), '/research/2026/08/example/');
  assert.equal(researchUrl('2026/08/example/en', 'en'), '/en/research/2026/08/example/');
});


test('writing is ordered by publication date', () => {
  const olderPublishedLater = { data: { createdAt: new Date('2012-06-01'), publishedAt: new Date('2026-08-14') } };
  const newer = { data: { createdAt: new Date('2018-04-02'), publishedAt: new Date('2018-04-02') } };
  // sortByCreatedAt now keys on publishedAt: 2026-08-14 sorts before 2018-04-02.
  assert.deepEqual(sortByCreatedAt([newer, olderPublishedLater]), [olderPublishedLater, newer]);
});

test('writing can be ordered by its most recent public change', () => {
  const createdEarlierUpdatedLater = { data: { createdAt: new Date('2012-06-01'), publishedAt: new Date('2018-04-01'), updatedAt: new Date('2026-08-14') } };
  const createdLater = { data: { createdAt: new Date('2023-08-01'), publishedAt: new Date('2026-08-13') } };
  assert.deepEqual(sortByLastUpdatedAt([createdLater, createdEarlierUpdatedLater]), [createdEarlierUpdatedLater, createdLater]);
});

test('localized writing routes keep the year and month while hiding language filenames', () => {
  assert.equal(writingUrl('2026/08/example/zh', 'zh-CN'), '/writing/2026/08/example/');
  assert.equal(writingUrl('2026/08/example/en', 'en'), '/en/writing/2026/08/example/');
});

test('consulting entries use their own localized content route', () => {
  assert.equal(consultingUrl('2026/08/example/zh'), '/consulting/2026/08/example/');
  assert.equal(consultingUrl('2026/08/example/en', 'en'), '/en/consulting/2026/08/example/');
});

test('all public content uses dated, language-file-free URLs', () => {
  assert.equal(contentUrl('projects', '2026/08/example/zh'), '/projects/2026/08/example/');
  assert.equal(contentUrl('research', '2026/08/example/zh'), '/research/2026/08/example/');
});

test('galleries have a stable top-level photo URL and an explicit cover image', () => {
  const gallery = {
    data: {
      slug: 'tokyo-rain',
      cover: 'crossing',
      images: [
        { id: 'arrival', src: '/images/galleries/tokyo-rain/arrival.webp', alt: '雨中的站台', width: 1600, height: 1067 },
        { id: 'crossing', src: '/images/galleries/tokyo-rain/crossing.webp', alt: '雨中的人行横道', width: 1600, height: 2400 },
      ],
    },
  };
  assert.equal(galleryUrl(gallery.data.slug), '/photos/tokyo-rain/');
  assert.deepEqual(getGalleryCover(gallery), gallery.data.images[1]);
});

test('column members resolve to writing or gallery URLs in the current locale', () => {
  const essay = { id: '2026/08/example/zh', collection: 'writing', data: { locale: 'zh-CN' } };
  const consultation = { id: '2026/08/example/zh', collection: 'consulting', data: { locale: 'zh-CN' } };
  const gallery = { id: 'maomao', collection: 'gallery', data: { slug: 'maomao', locale: 'zh-CN' } };
  assert.equal(entryUrl(essay), '/writing/2026/08/example/');
  assert.equal(entryUrl(consultation), '/consulting/2026/08/example/');
  assert.equal(entryUrl(gallery), '/photos/maomao/');
  assert.equal(entryUrl(essay, 'en'), '/en/writing/2026/08/example/');
  assert.equal(entryUrl(gallery, 'en'), '/en/photos/maomao/');
});

test('column chapter URLs preserve an explicit reading context', () => {
  const essay = { id: '2026/08/example/zh', collection: 'writing', data: { locale: 'zh-CN' } };
  const gallery = { id: 'maomao', collection: 'gallery', data: { slug: 'maomao', locale: 'zh-CN' } };
  assert.equal(columnEntryUrl(essay), '/writing/2026/08/example/?context=column');
  assert.equal(columnEntryUrl(essay, 'en'), '/en/writing/2026/08/example/?context=column');
  assert.equal(columnEntryUrl(gallery, 'en'), '/en/photos/maomao/?context=column');
  assert.equal(entryUrl(essay, 'en'), '/en/writing/2026/08/example/');
});
test('dated content can be grouped into year and month archives', () => {
  const august = { data: { createdAt: new Date('2026-08-13') } };
  const earlierAugust = { data: { createdAt: new Date('2026-08-03') } };
  const july = { data: { createdAt: new Date('2026-07-31') } };
  assert.deepEqual(groupByYear([august, july]), [{ year: 2026, entries: [august, july] }]);
  assert.deepEqual(groupByYearMonth([august, earlierAugust, july]), [
    { year: 2026, month: 8, entries: [august, earlierAugust] },
    { year: 2026, month: 7, entries: [july] },
  ]);
});

test('date-only frontmatter keeps its stated calendar day in local archives', () => {
  const date = parseContentDate('2012-01-01');
  assert.equal(date.getFullYear(), 2012);
  assert.equal(date.getMonth(), 0);
  assert.equal(date.getDate(), 1);
});

test('tags keep stable slugs separate from localized labels and only index recurring content', () => {
  assert.equal(getTag('technology', 'zh-CN').label, '技术');
  assert.equal(getTag('technology', 'en').label, 'Technology');
  assert.equal(getTag('product', 'zh-CN').label, '产品');
  assert.equal(getTag('career', 'zh-CN').label, '职业成长');
  assert.equal(getTag('career', 'en').label, 'Career Growth');
  assert.equal(tagUrl('career'), '/tags/career/');
  assert.deepEqual(
    getIndexableTags([
      { data: { tags: ['career', 'engineering'] } },
      { data: { tags: ['career'] } },
      { data: { tags: ['career'] } },
    ]).map(({ slug, count }) => [slug, count]),
    [['career', 3]],
  );
});

test('columns have localized editorial copy, stable URLs, and preserve their declared reading order', () => {
  assert.equal(getColumn('data-metrics-guide', 'zh-CN').label, '数据度量工作指南');
  assert.equal(getColumn('thinking-training', 'en').label, 'Thinking Practice');
  assert.equal(columnUrl('data-metrics-guide'), '/columns/data-metrics-guide/');
  const laterChapter = { id: 'later', data: { column: { slug: 'data-metrics-guide', order: 2 } } };
  const firstChapter = { id: 'first', data: { column: { slug: 'data-metrics-guide', order: 1 } } };
  const unrelated = { id: 'other', data: { column: { slug: 'thinking-training', order: 1 } } };
  assert.deepEqual(getColumnEntries([laterChapter, unrelated, firstChapter], 'data-metrics-guide'), [firstChapter, laterChapter]);
});

test('consulting columns have localized copy and support ordered entries', () => {
  assert.equal(getColumn('career-management-growth', 'zh-CN').label, '职业路径与管理成长');
  assert.equal(getColumn('career-management-growth', 'en').label, 'Career Paths & Management Growth');
  const later = { id: 'later', collection: 'consulting', data: { column: { slug: 'career-management-growth', order: 2 } } };
  const first = { id: 'first', collection: 'consulting', data: { column: { slug: 'career-management-growth', order: 1 } } };
  assert.deepEqual(getColumnEntries([later, first], 'career-management-growth'), [first, later]);
});

test('templates are excluded from production selection, not just from preview', () => {
  const template = { id: 'writing/_template', data: { draft: false, locale: 'zh-CN' } };
  const real = { id: 'writing/2026/08/a-post/zh', data: { draft: false, locale: 'zh-CN' } };

  // A template that lost its `draft: true` must still stay out of lists,
  // archives, tags, columns, RSS, the sitemap, and getStaticPaths.
  assert.equal(notDraft(template), false);
  assert.equal(publishedIn('zh-CN')(template), false);
  assert.equal(notDraft(real), true);
  assert.equal(publishedIn('zh-CN')(real), true);
});

test('the shipped writing template carries no live column assignment', async () => {
  // `audit:columns` skips `_template.md` by filename, so a template that shipped
  // a real `column:` would carry an unregistered slug past the whole gate.
  const raw = await readFile(new URL('../src/content/writing/_template.md', import.meta.url), 'utf8');
  const frontmatter = raw.match(/^---\n([\s\S]*?)\n---/)[1];
  assert.equal(parseColumnField(frontmatter), null);
});

test('column pages replace the legacy albums model', async () => {
  const columnIndex = await readFile(new URL('../src/pages/columns/index.astro', import.meta.url), 'utf8');
  const writingPage = await readFile(new URL('../src/pages/writing/[...slug].astro', import.meta.url), 'utf8');
  const uiCopy = await readFile(new URL('../src/i18n/index.mjs', import.meta.url), 'utf8');

  assert.match(columnIndex, /copy\.seriesLabel|copy\.count/);
  assert.doesNotMatch(columnIndex, /albumUrl|getAlbum/);
  assert.match(writingPage, /pageEntry\.data\.column/);
  assert.doesNotMatch(writingPage, /pageEntry\.data\.album/);
  assert.match(uiCopy, /seriesLabel/);
});

test('column reading metadata is visible in directory and entry cards while ColumnCard stays compact', async () => {
  const columnPage = await readFile(new URL('../src/pages/columns/[slug].astro', import.meta.url), 'utf8');
  const columnCard = await readFile(new URL('../src/components/ColumnCard.astro', import.meta.url), 'utf8');
  const entryCard = await readFile(new URL('../src/components/EntryCard.astro', import.meta.url), 'utf8');

  assert.match(columnPage, /readingMinutes/);
  assert.match(entryCard, /readingMinutes/);
  assert.match(entryCard, /entry\.data\.type/);
  assert.match(columnPage, /entryType/);
  assert.match(columnCard, /data-open="false"/);
  assert.match(columnCard, /aria-expanded="false"/);
  assert.doesNotMatch(columnCard, /readingMinutes/);
  assert.doesNotMatch(columnCard, /column-card-meta/);
  assert.doesNotMatch(columnPage, /readingRole|reading\.role/);
  assert.doesNotMatch(columnCard, /readingRole|reading\.role/);
});

test('everything that can scroll horizontally is keyboard-focusable', async () => {
  // Run the plugin rather than grepping its source: the failure this guards
  // against (a scroll container a keyboard user cannot reach — WCAG 2.1.1,
  // axe `scrollable-region-focusable`) only shows up in the output tree.
  const { rehypeScrollWrap } = await import('../src/lib/rehype-scroll-wrap.mjs');
  const element = (tagName, properties = {}) => ({ type: 'element', tagName, properties, children: [] });
  const tree = {
    type: 'root',
    children: [
      element('table'),
      element('svg', { id: 'mermaid-1' }),
      element('span', { className: ['katex-display'] }),
      element('p'),
    ],
  };

  rehypeScrollWrap()(tree);

  const [table, mermaid, math, paragraph] = tree.children;
  for (const [name, wrapper] of [['table', table], ['mermaid', mermaid]]) {
    assert.equal(wrapper.tagName, 'div', `${name} should be wrapped`);
    assert.deepEqual(wrapper.properties.className, ['scroll-wrap']);
    assert.equal(wrapper.properties.tabIndex, 0, `${name} wrapper must be focusable`);
  }
  assert.equal(math.properties.tabIndex, 0);
  assert.equal(paragraph.tagName, 'p', 'ordinary blocks stay unwrapped');
  assert.equal(paragraph.properties.tabIndex, undefined);
});

test('related content prefers a non-adjacent same-column entry over one that only shares tags', () => {
  const current = { id: 'current', data: { tags: ['metrics', 'data'], column: { slug: 'data-metrics-guide', order: 2 }, createdAt: new Date('2021-01-01') } };
  const prev = { id: 'prev', data: { column: { slug: 'data-metrics-guide', order: 1 }, createdAt: new Date('2018-01-01') } };
  const filler = { id: 'filler', data: { column: { slug: 'data-metrics-guide', order: 3 }, createdAt: new Date('2021-01-03') } };
  const distant = { id: 'distant', data: { column: { slug: 'data-metrics-guide', order: 4 }, createdAt: new Date('2018-01-02') } };
  const sharedTags = { id: 'tags', data: { tags: ['metrics', 'data'], createdAt: new Date('2021-01-02') } };
  assert.deepEqual(getRelatedEntries([current, prev, filler, distant, sharedTags], current, 5).map(({ entry }) => entry.id), ['distant', 'tags']);
});

test('content discovery exposes the same tag and column features used by recommendations', () => {
  const features = getContentFeatures({
    data: { tags: ['decision-making', 'leadership'], column: { slug: 'thinking-training', order: 2 } },
  });

  assert.deepEqual(features, {
    tags: ['decision-making', 'leadership'],
    columnSlug: 'thinking-training',
  });
  assert.deepEqual(getContentFeatures({ data: {} }), { tags: [], columnSlug: undefined });
});

test('content discovery builds one localized record for the static retrieval corpus', () => {
  const record = createContentDiscoveryDocument({
    id: '2026/10/discovery-example/zh',
    body: 'Published article body.',
    data: {
      title: 'Discovery example',
      description: 'An article description.',
      primaryQuery: '技术知识库入口页',
      relatedQueries: ['如何建立技术知识库', '知识管理入口'],
      tags: ['technology'],
      column: { slug: 'data-metrics-guide', order: 2 },
    },
  }, 'writing', 'zh-CN');

  assert.deepEqual(record, {
    collection: 'writing',
    title: 'Discovery example',
    description: 'An article description.',
    tagLabels: ['技术'],
    keywords: ['技术知识库入口页', '如何建立技术知识库', '知识管理入口', '技术', '数据度量工作指南', '从数据口径到周期复盘，建立一套能支持协作与决策的度量系统。'],
    body: 'Published article body.',
    url: '/writing/2026/10/discovery-example/',
    locale: 'zh-CN',
    features: { tags: ['technology'], columnSlug: 'data-metrics-guide' },
  });
});

test('related content excludes same-column neighbors already shown in column navigation', () => {
  const current = { id: 'current', data: { title: '数据度量', description: '从口径到复盘', tags: ['metrics', 'data'], column: { slug: 'data-metrics-guide', order: 1 }, createdAt: new Date('2021-01-01') } };
  const prevChapter = { id: 'column', data: { title: '数据度量', description: '从口径到复盘', tags: ['metrics', 'data'], column: { slug: 'data-metrics-guide', order: 0 }, createdAt: new Date('2018-01-01') } };
  const otherColumn = { id: 'other', data: { title: '数据度量', description: '从口径到复盘', tags: ['metrics', 'data'], createdAt: new Date('2021-01-02') } };
  assert.deepEqual(getRelatedEntries([current, prevChapter, otherColumn], current).map(({ entry }) => entry.id), ['other']);
});

test('related content returns an empty list when nothing scores above zero', () => {
  const current = { id: 'current', data: { title: 'zzz 完全不相关', description: 'zzz', tags: ['a-tag'], createdAt: new Date('2021-01-01') } };
  const unrelated = { id: 'other', data: { title: 'qqq 完全不同', description: 'qqq', tags: ['b-tag'], createdAt: new Date('2021-01-02') } };
  assert.deepEqual(getRelatedEntries([current, unrelated], current), []);
});

test('related content caps results at the requested limit', () => {
  const current = { id: 'current', data: { title: '共享标题甲', description: '共享描述甲', tags: ['tag'], createdAt: new Date('2021-01-01') } };
  const make = (id) => ({ id, data: { title: '共享标题乙', description: '共享描述乙', tags: ['tag'], createdAt: new Date('2021-01-02') } });
  const entries = [current, make('a'), make('b'), make('c'), make('d')];
  assert.equal(getRelatedEntries(entries, current, 2).length, 2);
});

test('related content keeps at most one same-column entry in the recommendations', () => {
  const current = { id: 'current', data: { column: { slug: 'c', order: 1 }, tags: ['tag'], createdAt: new Date('2021-01-01') } };
  const columnA = { id: 'a', data: { column: { slug: 'c', order: 2 }, tags: ['tag'], createdAt: new Date('2021-01-02') } };
  const columnB = { id: 'b', data: { column: { slug: 'c', order: 3 }, tags: ['tag'], createdAt: new Date('2021-01-03') } };
  const other = { id: 'o', data: { tags: ['tag'], createdAt: new Date('2021-01-04') } };
  const result = getRelatedEntries([current, columnA, columnB, other], current, 5);
  assert.equal(result.filter(({ entry }) => entry.id === 'a' || entry.id === 'b').length, 1);
});

test('related content localizes its reasons', () => {
  const current = { id: 'current', data: { title: '共享标题甲', description: '', tags: ['tag'], createdAt: new Date('2021-01-01') } };
  const other = { id: 'other', data: { title: '共享标题乙', description: '', tags: ['tag'], createdAt: new Date('2021-01-02') } };
  const zh = getRelatedEntries([current, other], current, 1, 'zh-CN');
  const en = getRelatedEntries([current, other], current, 1, 'en');
  assert.match(zh[0].reasons.join(' '), /共享标签/);
  assert.match(en[0].reasons.join(' '), /shared/);
  assert.doesNotMatch(en[0].reasons.join(' '), /共享标签/);
});

test('writing detail pages show publication and optional update dates without creation dates', async () => {
  const page = await readFile(new URL('../src/pages/writing/[...slug].astro', import.meta.url), 'utf8');
  const ui = await readFile(new URL('../src/i18n/index.mjs', import.meta.url), 'utf8');

  assert.match(page, /ui\.entry\.publishedAt/);
  assert.match(page, /ui\.entry\.updatedAt/);
  assert.doesNotMatch(page, /ui\.entry\.createdAt/);
  assert.match(ui, /publishedAt: '发布于'/);
  assert.match(ui, /updatedAt: '更新于'/);
});

test('homepage shows the requested recent content counts in reading order', async () => {
  const page = await readFile(new URL('../src/pages/index.astro', import.meta.url), 'utf8');

  assert.match(page, /const latest = writing\.slice\(0, HOME_POSTS\)/);
  assert.match(page, /const HOME_POSTS = 5/);
  assert.match(page, /const HOME_PROJECTS = 3/);
  assert.match(page, /const HOME_RESEARCH = 3/);
  assert.ok(page.indexOf('reading-panel') < page.indexOf('data-home-section="writing"'));
  assert.ok(page.indexOf('data-home-section="writing"') < page.indexOf('data-home-section="projects"'));
  assert.ok(page.indexOf('data-home-section="projects"') < page.indexOf('data-home-section="research"'));
  assert.ok(page.indexOf('data-home-section="research"') < page.indexOf('home-consulting'));
});

test('columns index (the start page) includes every column-bearing content collection', async () => {
  const page = await readFile(new URL('../src/pages/columns/index.astro', import.meta.url), 'utf8');

  assert.match(page, /const \{ writing, consulting, research, galleries \} = await getColumnCollections\(locale, import\.meta\.env\.DEV\)/);
  assert.match(page, /const entries = \[\.\.\.writing, \.\.\.consulting, \.\.\.research, \.\.\.galleries\]/);
});

test('project detail pages render an optional editorial visual with meaningful alternative text', async () => {
  const page = await readFile(new URL('../src/pages/projects/[...slug].astro', import.meta.url), 'utf8');
  assert.match(page, /entry\.data\.hero/);
  assert.match(page, /project-hero/);
  assert.match(page, /alt=\{entry\.data\.hero\.alt\}/);
});
