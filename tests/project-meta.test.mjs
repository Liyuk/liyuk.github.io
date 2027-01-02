import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import {
  extractFirstBodyImage,
  getProjectPreview,
  getProjectWebsiteLabel,
  getRepoDisplayPath,
  groupProjects,
  isWorkProject,
  selectHomeProjects,
} from '../src/lib/project-meta.ts';

const PUBLIC_DIR = path.join(process.cwd(), 'public');

test('extractFirstBodyImage matches root-absolute /images/ assets and optional titles', () => {
  assert.equal(extractFirstBodyImage('No images here'), undefined);
  assert.equal(extractFirstBodyImage('![rel](./local.png)'), undefined);
  assert.deepEqual(
    extractFirstBodyImage('Text\n\n![Dashboard screenshot](/images/projects/openbars/dashboard-preview.webp "Title")\n'),
    {
      src: '/images/projects/openbars/dashboard-preview.webp',
      alt: 'Dashboard screenshot',
    },
  );
});

test('getProjectPreview prioritizes hero -> work.cover -> body image and resolves real dimensions', () => {
  const heroEntry = {
    id: '2026/08/canonloom/zh',
    body: '![Body](/images/projects/openbars/dashboard-preview.webp)',
    data: {
      title: 'CanonLoom',
      status: 'active',
      createdAt: new Date('2026-08-03'),
      hero: {
        src: '/images/projects/canonloom/architecture.svg',
        alt: 'CanonLoom architecture',
      },
    },
  };
  const heroPreview = getProjectPreview(heroEntry, PUBLIC_DIR);
  assert.equal(heroPreview?.src, '/images/projects/canonloom/architecture.svg');
  assert.equal(heroPreview?.isSvg, true);
  assert.ok(heroPreview?.width && heroPreview?.height);

  const workEntry = {
    id: '2026/08/novel-pandonggui/zh',
    data: {
      title: '盼东归',
      status: 'completed',
      createdAt: new Date('2026-08-14'),
      workUrl: 'https://www.xxsypro.com/book/36408026604477109',
      work: {
        platform: '潇湘书院',
        cover: '/images/projects/novel-pandonggui/cover.webp',
      },
    },
  };
  const workPreview = getProjectPreview(workEntry, PUBLIC_DIR);
  assert.equal(workPreview?.src, '/images/projects/novel-pandonggui/cover.webp');
  assert.equal(workPreview?.alt, '盼东归');
  assert.equal(workPreview?.isSvg, false);
  assert.ok(workPreview?.width && workPreview?.height);

  const bodyEntry = {
    id: '2026/12/home-ledger-harness/zh',
    body: 'Intro\n![Overview](/images/projects/home-ledger-harness/tab1-overview-v1.webp)',
    data: {
      title: 'home-ledger-harness',
      status: 'active',
      createdAt: new Date('2026-12-13'),
    },
  };
  const bodyPreview = getProjectPreview(bodyEntry, PUBLIC_DIR);
  assert.equal(bodyPreview?.src, '/images/projects/home-ledger-harness/tab1-overview-v1.webp');
  assert.equal(bodyPreview?.alt, 'Overview');
  assert.ok(bodyPreview?.width && bodyPreview?.height);

  const textOnly = {
    id: '2026/10/liyuk-skills/zh',
    body: 'Plain text project.',
    data: {
      title: 'Liyuk Skills',
      status: 'active',
      createdAt: new Date('2026-10-14'),
    },
  };
  assert.equal(getProjectPreview(textOnly, PUBLIC_DIR), undefined);
});

test('isWorkProject, getProjectWebsiteLabel, and getRepoDisplayPath behave consistently', () => {
  assert.equal(
    isWorkProject({
      id: 'x',
      data: {
        title: 'Novel',
        status: 'completed',
        createdAt: new Date('2026-08-14'),
        workUrl: 'https://example.com',
        work: { platform: 'Qidian' },
      },
    }),
    true,
  );
  assert.equal(
    isWorkProject({
      id: 'y',
      data: { title: 'Tool', status: 'active', createdAt: new Date('2026-08-14') },
    }),
    false,
  );

  assert.equal(getProjectWebsiteLabel('https://www.npmjs.com/package/@liyuk/dsh-quota-router', 'zh-CN'), 'npm');
  assert.equal(getProjectWebsiteLabel('https://www.npmjs.com/package/@liyuk/dsh-quota-router', 'en'), 'npm');
  assert.equal(getProjectWebsiteLabel('https://liyuk.github.io/veylumi/', 'zh-CN'), '网站');
  assert.equal(getProjectWebsiteLabel('https://liyuk.github.io/veylumi/', 'en'), 'Website');

  assert.equal(getRepoDisplayPath('https://github.com/Liyuk/skills'), 'Liyuk/skills');
  assert.equal(getRepoDisplayPath('https://github.com/weNKers/OurBook/'), 'weNKers/OurBook');
  assert.equal(getRepoDisplayPath('https://www.example.org/repo'), 'example.org');
  assert.equal(getRepoDisplayPath(undefined), undefined);
});

test('groupProjects separates works, attaches companions, bubbles latestActivityDate, and falls back when parent is missing', () => {
  const entries = [
    {
      id: '2026/08/quota-router/zh',
      data: { title: 'Quota Router', status: 'active', createdAt: new Date('2026-08-19') },
    },
    {
      id: '2026/08/quota-router-engineering/zh',
      data: {
        title: 'Quota Router Engineering',
        status: 'maintained',
        createdAt: new Date('2026-08-21'),
        parentProject: '2026/08/quota-router',
      },
    },
    {
      id: '2026/08/orphan-child/zh',
      data: {
        title: 'Orphan',
        status: 'completed',
        createdAt: new Date('2026-08-20'),
        parentProject: '2026/08/does-not-exist',
      },
    },
    {
      id: '2026/08/novel/zh',
      data: {
        title: 'Novel',
        status: 'completed',
        createdAt: new Date('2026-08-14'),
        workUrl: 'https://qidian.com/1',
        work: { platform: '起点中文网' },
      },
    },
  ];

  const { primaryProjects, works, summary } = groupProjects(entries);
  assert.equal(works.length, 1);
  assert.equal(primaryProjects.length, 2);
  // Quota Router's companion is 2026-08-21, ahead of Orphan's 2026-08-20.
  assert.equal(primaryProjects[0].entry.id, '2026/08/quota-router/zh');
  assert.equal(primaryProjects[0].companions.length, 1);
  assert.equal(primaryProjects[0].latestActivityDate.toISOString().slice(0, 10), '2026-08-21');
  assert.equal(primaryProjects[1].entry.id, '2026/08/orphan-child/zh');

  assert.deepEqual(summary, {
    totalProjects: 2,
    active: 1,
    maintained: 0,
    completed: 1,
    totalWorks: 1,
    totalEntries: 4,
  });
});

test('selectHomeProjects merges primary projects and works sorted by lastUpdatedDate and respects limit', () => {
  const entries = [
    {
      id: '2026/08/tool/zh',
      data: { title: 'Tool', status: 'maintained', createdAt: new Date('2026-08-01'), updatedAt: new Date('2026-12-20') },
    },
    {
      id: '2026/08/older-project/zh',
      data: { title: 'Older Project', status: 'completed', createdAt: new Date('2026-08-10') },
    },
    {
      id: '2027/01/game/zh',
      data: {
        title: 'Game Work',
        status: 'active',
        createdAt: new Date('2027-01-02'),
        workUrl: 'https://example.com/game',
        work: { platform: 'Web' },
      },
    },
    {
      id: '2026/12/novel/zh',
      data: {
        title: 'Novel Work',
        status: 'completed',
        createdAt: new Date('2026-12-15'),
        workUrl: 'https://example.com/novel',
        work: { platform: 'Web' },
      },
    },
  ];

  const grouped = groupProjects(entries);
  const selected = selectHomeProjects(grouped, 3);
  assert.deepEqual(
    selected.map((item) => ({ id: item.entry.id, isWork: item.isWork })),
    [
      { id: '2027/01/game/zh', isWork: true },
      { id: '2026/08/tool/zh', isWork: false },
      { id: '2026/12/novel/zh', isWork: true },
    ],
  );
});
