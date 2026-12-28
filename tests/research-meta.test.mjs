import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BLOG_REPO_URL,
  buildBibtexCitation,
  buildPlainCitation,
  getResearchSignals,
  getResearchTrack,
  RESEARCH_TRACKS,
  resolveResearchLinks,
} from '../src/lib/research-meta.ts';

test('resolveResearchLinks filters placeholder blog repo URL and deduplicates identical URLs', () => {
  assert.deepEqual(
    resolveResearchLinks({
      id: '2026/08/a/zh',
      data: {
        title: 'A',
        description: 'A',
        version: '0.1',
        status: 'working-paper',
        createdAt: new Date('2026-08-14'),
        repositoryUrl: BLOG_REPO_URL,
        paperUrl: BLOG_REPO_URL,
      },
    }),
    {}
  );

  // Identical repo root -> expose repositoryUrl only.
  assert.deepEqual(
    resolveResearchLinks({
      id: '2026/08/b/zh',
      data: {
        title: 'B',
        description: 'B',
        version: '0.4',
        status: 'working-paper',
        createdAt: new Date('2026-08-08'),
        repositoryUrl: 'https://github.com/Liyuk/cn-housing-price-training',
        paperUrl: 'https://github.com/Liyuk/cn-housing-price-training',
      },
    }),
    { repositoryUrl: 'https://github.com/Liyuk/cn-housing-price-training' },
  );

  // Distinct repo + paper doc -> expose both.
  assert.deepEqual(
    resolveResearchLinks({
      id: '2026/08/c/zh',
      data: {
        title: 'C',
        description: 'C',
        version: 'CanonLoom 0.2.0',
        status: 'working-paper',
        createdAt: new Date('2026-08-03'),
        repositoryUrl: 'https://github.com/Liyuk/canonloom',
        paperUrl: 'https://github.com/Liyuk/canonloom/blob/main/docs/paper-0.2.0/paper.md',
      },
    }),
    {
      repositoryUrl: 'https://github.com/Liyuk/canonloom',
      paperUrl: 'https://github.com/Liyuk/canonloom/blob/main/docs/paper-0.2.0/paper.md',
    },
  );

  // Identical URL pointing to a document -> expose paperUrl only.
  assert.deepEqual(
    resolveResearchLinks({
      id: '2026/08/d/zh',
      data: {
        title: 'D',
        description: 'D',
        version: '0.1',
        status: 'working-paper',
        createdAt: new Date('2026-08-03'),
        repositoryUrl: 'https://github.com/Liyuk/example/blob/main/paper.pdf',
        paperUrl: 'https://github.com/Liyuk/example/blob/main/paper.pdf',
      },
    }),
    { paperUrl: 'https://github.com/Liyuk/example/blob/main/paper.pdf' },
  );
});

test('getResearchTrack classifies entries cleanly into the four research tracks', () => {
  assert.equal(RESEARCH_TRACKS.length, 4);
  assert.equal(
    getResearchTrack({
      id: 'h',
      data: {
        title: 'H',
        description: 'H',
        version: '0.3',
        status: 'working-paper',
        createdAt: new Date('2026-11-01'),
        tags: ['housing', 'forecasting'],
      },
    }),
    'housing-forecast',
  );
  assert.equal(
    getResearchTrack({
      id: 'a',
      data: {
        title: 'A',
        description: 'A',
        version: '0.2',
        status: 'working-paper',
        createdAt: new Date('2026-08-19'),
        column: { slug: 'agent-collaboration-research', order: 1 },
      },
    }),
    'agent-systems',
  );
  assert.equal(
    getResearchTrack({
      id: 'e',
      data: {
        title: 'E',
        description: 'E',
        version: '0.1',
        status: 'working-paper',
        createdAt: new Date('2026-08-14'),
        column: { slug: 'engineering-ai-judgment', order: 2 },
      },
    }),
    'engineering-metrics',
  );
  assert.equal(
    getResearchTrack({
      id: 't',
      data: {
        title: 'T',
        description: 'T',
        version: '0.1',
        status: 'working-paper',
        createdAt: new Date('2026-08-15'),
        tags: ['psychology'],
      },
    }),
    'thinking-protocols',
  );
});

test('getResearchSignals detects citations, links, diagrams, and math without false positives on prices', () => {
  const signals = getResearchSignals({
    id: '2026/08/x/zh',
    body: 'Text with ```mermaid\nflowchart LR\n``` and math $x + y = z$.',
    data: {
      title: 'X',
      description: 'X',
      version: '0.2',
      status: 'working-paper',
      createdAt: new Date('2026-08-19'),
      repositoryUrl: 'https://github.com/Liyuk/canonloom',
      citationUrls: ['https://arxiv.org/abs/1', 'https://arxiv.org/abs/2'],
    },
  });
  assert.deepEqual(signals, {
    citationCount: 2,
    hasCode: true,
    hasPaper: false,
    hasDiagrams: true,
    hasMath: true,
  });

  const noMath = getResearchSignals({
    id: '2026/08/y/zh',
    body: 'Costs \\$100 only.',
    data: {
      title: 'Y',
      description: 'Y',
      version: '0.1',
      status: 'working-paper',
      createdAt: new Date('2026-08-19'),
      repositoryUrl: BLOG_REPO_URL,
    },
  });
  assert.equal(noMath.hasMath, false);
  assert.equal(noMath.hasCode, false);
});

test('buildPlainCitation and buildBibtexCitation generate deterministic academic citations', () => {
  const entry = {
    id: '2026/08/canonloom-auditable-narrative-production/zh',
    data: {
      title: 'Auditable Narrative Production',
      description: 'Desc',
      version: '0.2.0',
      status: 'working-paper',
      createdAt: new Date('2026-08-03'),
    },
  };
  const url = 'https://liyuk.com/en/research/2026/08/canonloom-auditable-narrative-production/';
  const plainEn = buildPlainCitation(entry, url, 'en');
  assert.match(plainEn, /^Liyuk \(2026\)\. Auditable Narrative Production \(v0\.2\.0, Working paper\)\./);
  assert.ok(plainEn.includes(url));

  const plainZh = buildPlainCitation(entry, url, 'zh-CN');
  assert.match(plainZh, /^Liyuk \(2026\)\. Auditable Narrative Production（v0\.2\.0，工作稿）。/);

  const bib = buildBibtexCitation(entry, url);
  assert.match(bib, /^@misc\{liyuk2026canonloomauditablenarrativeproduction,/);
  assert.ok(bib.includes('title        = {{Auditable Narrative Production}}'));
  assert.ok(bib.includes(`howpublished = {\\url{${url}}}`));
  assert.ok(bib.includes('v0.2.0, working-paper, 2026-08-03'));
});
