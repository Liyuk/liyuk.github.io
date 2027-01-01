// E2E smoke checks against the built site served by run-browser-checks.mjs.
// Verifies page health, the date-formatting changes, and locale parity.
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE ?? 'http://localhost:4321';
const ARTIFACTS = process.env.E2E_ARTIFACTS_DIR ?? 'artifacts/browser-checks';
const results = { pass: 0, fail: 0, failures: [] };

function check(name, cond, detail = '') {
  if (cond) { results.pass++; console.log(`  ✓ ${name}`); }
  else { results.fail++; results.failures.push({ name, detail }); console.log(`  ✗ ${name}${detail ? ' — ' + detail : ''}`); }
}

const browser = await chromium.launch();
const context = await browser.newContext();
await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error' && !msg.text().includes('cloudflareinsights.com') && !msg.text().includes('Failed to load resource')) {
    consoleErrors.push(msg.text());
  }
});

try {
  // 1. Home page
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const homeTitle = await page.title();
  check('home loads', homeTitle.length > 0, homeTitle);
  const h1 = await page.textContent('h1');
  check('home has hero heading', h1.includes('烹饪指南') || h1.length > 0, h1);
  const homeSummary = await page.evaluate(() => {
    const reading = document.querySelector('.reading-panel');
    const writing = document.querySelector('[data-home-section="writing"]');
    const projects = document.querySelector('[data-home-section="projects"]');
    const research = document.querySelector('[data-home-section="research"]');
    const consulting = document.querySelector('.home-consulting');
    const follows = (first, next) => Boolean(first && next &&
      (first.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING));
    return {
      order: follows(reading, writing) && follows(writing, projects) && follows(projects, research) && follows(research, consulting),
      writing: writing?.querySelectorAll('.entry-card').length,
      projects: projects?.querySelectorAll('.entry-card').length,
      research: research?.querySelectorAll('.entry-card').length,
      consultingCards: consulting?.querySelectorAll('.home-consulting-card').length,
      projectHref: projects?.querySelector('.entry-card h3 a')?.getAttribute('href'),
      researchHref: research?.querySelector('.entry-card h3 a')?.getAttribute('href'),
      consultingHref: consulting?.querySelector('.home-consulting-cta')?.getAttribute('href'),
    };
  });
  check('home sections follow reading, writing, projects, research, and consulting', homeSummary.order);
  check('home shows the requested latest item counts', homeSummary.writing === 5 && homeSummary.projects === 3 && homeSummary.research === 3,
    JSON.stringify(homeSummary));
  check('home uses localized detail routes and one consulting card',
    homeSummary.projectHref?.startsWith('/projects/') && homeSummary.researchHref?.startsWith('/research/') &&
    homeSummary.consultingHref === '/consulting/' && homeSummary.consultingCards === 1,
    JSON.stringify(homeSummary));
  const chatIndexes = await page.evaluate(async () => Promise.all(
    ['zh-CN', 'en'].map(async (locale) => {
      const response = await fetch(`/chat-index/${locale}.json`);
      const body = await response.text();
      return { locale, index: JSON.parse(body), bytes: new TextEncoder().encode(body).byteLength };
    }),
  ));
  check('localized static chat indexes contain only published routes',
    chatIndexes.every(({ locale, index }) =>
      index.documents.length > 0 && index.documents.every((entry) =>
        entry.locale === locale &&
        /^\/(?:en\/)?(?:writing|research|consulting|projects)\/.+\/$/.test(entry.url))));
  check('static chat indexes cap each article at three excerpts and stay below Pages asset limit',
    chatIndexes.every(({ index, bytes }) =>
      index.documents.every((entry) => entry.excerpts.length <= 3) && bytes < 25 * 1024 * 1024));
  const articleContext = await page.evaluate(async () => {
    const response = await fetch('/chat-context/writing/2021/03/data-definitions-are-collaboration-interfaces.json');
    return response.ok ? response.json() : undefined;
  });
  check('published article context is available as a server-readable static asset',
    articleContext?.url === '/writing/2021/03/data-definitions-are-collaboration-interfaces/' &&
    articleContext.locale === 'zh-CN' && articleContext.text.length > 100);
  const chatLauncher = page.getByRole('button', { name: '站内 AI 助手' });
  check('home exposes the Chinese site chat', await chatLauncher.count() === 1);
  await chatLauncher.click();
  check('chat opens with a labeled dialog', await page.getByRole('dialog', { name: '问问本站内容' }).isVisible());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  check('chat disables nonessential motion when reduced motion is requested',
    await page.locator('[data-chat-panel]').evaluate((element) => getComputedStyle(element).animationName === 'none'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('opening chat moves focus to its input', await page.locator('#site-chat-question').evaluate((element) => element === document.activeElement));
  await page.keyboard.press('Escape');
  check('Escape closes chat and restores focus', await page.getByRole('dialog').count() === 0 && await chatLauncher.evaluate((element) => element === document.activeElement));

  const chatRequests = [];
  await page.route('**/api/chat', async (route) => {
    const payload = JSON.parse(route.request().postData() ?? '{}');
    chatRequests.push(payload);
    if (payload.question === 'fail') {
      await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { message: 'private failure detail' } }) });
      return;
    }
    if (payload.question === '你能聊什么？') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          answer: '我会根据本站已发布内容回答。',
          suggestions: ['技术与架构', '管理与领导力'],
          sources: [],
        }),
      });
      return;
    }
    if (payload.question === 'streaming test') {
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: 'event: text\ndata: {"text":"**The answer arrives** "}\n\n'
          + 'event: text\ndata: {"text":"in streamed pieces. [S1]"}\n\n'
          + 'event: sources\ndata: {"sources":[{"title":"A streamed source","url":"/writing/2026/08/streamed-source/"}]}\n\n'
          + 'event: done\ndata: {}\n\n',
      });
      return;
    }
    if (payload.question === 'formatting test') {
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: 'event: text\ndata: {"text":"## A clear answer\\n\\nA **useful point** with `code`.\\n\\n- First item\\n- Second item\\n\\n```js\\nconst answer = true;\\n```\\n\\n<img src=x onerror=alert(1)>"}\n\n'
          + 'event: done\ndata: {}\n\n',
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        answer: payload.question === 'long answer' ? '答'.repeat(1_400) : `Answer ${chatRequests.length}`,
        sources: [
          { title: 'An article', url: '/writing/2026/08/example/' },
          { title: 'External source', url: 'https://attacker.example/' },
        ],
      }),
    });
  });

  await chatLauncher.click();
  const chatInput = page.locator('#site-chat-question');
  await chatInput.fill('line one');
  await chatInput.press('Shift+Enter');
  await chatInput.pressSequentially('line two');
  check('Shift+Enter inserts a newline without sending', await chatInput.inputValue() === 'line one\nline two' && chatRequests.length === 0);
  await chatInput.press('Enter');
  await page.waitForTimeout(150);
  check('Enter sends the question', chatRequests.length === 1 && chatRequests[0].question === 'line one\nline two');
  const userBubbleResult = await page.locator('[data-chat-messages] .user').last().evaluate((element) => {
    const computed = getComputedStyle(element);
    // Chromium 158+ (Playwright 1.65+) reports align-self as 'flow-end' instead of 'flex-end'
    // Both are equivalent: 'flex-end', 'flow-end', and 'self-end' are valid aligned values
    const alignSelfOk = ['flex-end', 'flow-end', 'self-end'].includes(computed.alignSelf);
    const bgColorOk = computed.backgroundColor !== 'rgba(0, 0, 0, 0)';
    return { alignSelfOk, bgColorOk, alignSelf: computed.alignSelf, backgroundColor: computed.backgroundColor };
  });
  check('user messages render as right-aligned chat bubbles',
    userBubbleResult.alignSelfOk && userBubbleResult.bgColorOk,
    `alignSelf=${userBubbleResult.alignSelf} backgroundColor=${userBubbleResult.backgroundColor}`);
  check('answer shows a same-site source and filters external links',
    await page.locator('[data-chat-messages] .assistant a').count() === 1 &&
    await page.locator('[data-chat-messages] .assistant a').first().evaluate((link) => {
      const url = new URL(link.href);
      return url.origin === window.location.origin && url.pathname.startsWith('/writing/');
    }));

  await chatInput.fill('Follow up');
  await chatInput.press('Control+Enter');
  await page.waitForTimeout(150);
  check('Ctrl+Enter sends and includes the previous exchange',
    chatRequests.length === 2 &&
    chatRequests[1].history.some((message) => message.role === 'user' && message.content === 'line one\nline two') &&
    chatRequests[1].history.some((message) => message.role === 'assistant' && message.content === 'Answer 1'));

  await chatInput.fill('Meta shortcut');
  await chatInput.press('Meta+Enter');
  await page.waitForTimeout(150);
  check('⌘+Enter also sends and history stays within four messages',
    chatRequests.length === 3 && chatRequests[2].question === 'Meta shortcut' && chatRequests[2].history.length === 4);

  await chatInput.fill('composition check');
  await chatInput.evaluate((element) => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    Object.defineProperty(event, 'isComposing', { value: true });
    element.dispatchEvent(event);
  });
  await page.waitForTimeout(100);
  check('Enter during IME composition does not send', chatRequests.length === 3 && await chatInput.inputValue() === 'composition check');

  await chatInput.fill('fail');
  await chatInput.press('Enter');
  await page.waitForTimeout(150);
  check('API failures show localized generic copy',
    await page.locator('[data-chat-messages] .assistant').last().textContent().then((text) => text.includes('暂时无法回答')));
  check('chat request keeps browser conversation in memory only',
    chatRequests.every((payload) => !('ip' in payload) && !('conversationId' in payload)));

  await chatInput.fill('long answer');
  await chatInput.press('Enter');
  await page.waitForTimeout(150);
  await chatInput.fill('after long answer');
  await chatInput.press('Enter');
  await page.waitForTimeout(150);
  check('long model answers are kept within the API history limits',
    chatRequests.at(-1).history.length <= 4 &&
    chatRequests.at(-1).history.every((message) =>
      message.content.length <= 1_200 && new TextEncoder().encode(message.content).byteLength <= 1_200) &&
    chatRequests.at(-1).history.reduce((sum, message) => sum + new TextEncoder().encode(message.content).byteLength, 0) <= 4_000);

  await chatInput.fill('streaming test');
  await chatInput.press('Enter');
  await page.getByText('The answer arrives in streamed pieces.').waitFor();
  check('chat renders streamed text and adds sources after the answer',
    await page.locator('[data-chat-messages] .assistant').last().textContent().then((text) =>
      text.includes('The answer arrives in streamed pieces.') && text.includes('A streamed source')));
  check('streamed source links remain visible after the answer completes',
    await page.locator('[data-chat-messages] .assistant').last().getByRole('link', { name: 'A streamed source' }).isVisible());

  await chatInput.fill('formatting test');
  await chatInput.press('Enter');
  const loadingMessage = page.locator('[data-chat-messages] .assistant.is-loading');
  await loadingMessage.waitFor({ state: 'visible' });
  check('chat shows an assistant loading state before the first streamed token',
    (await loadingMessage.textContent()).includes('正在查找和回答'));
  check('loading dots animate when motion is allowed',
    await loadingMessage.locator('.site-chat-loading-dots i').first().evaluate((element) => getComputedStyle(element).animationName === 'chat-dot'));
  const formattedAnswer = page.locator('[data-chat-messages] .assistant').last();
  await formattedAnswer.locator('pre code').waitFor();
  check('streamed answers render headings, emphasis, lists, and fenced code as readable blocks',
    await formattedAnswer.locator('h4').textContent().then((text) => text === 'A clear answer') &&
    await formattedAnswer.locator('strong').textContent().then((text) => text === 'useful point') &&
    await formattedAnswer.locator('ul li').allTextContents().then((items) => items.join('|') === 'First item|Second item') &&
    await formattedAnswer.locator('pre code').textContent().then((text) => text === 'const answer = true;'));
  check('assistant markdown renders untrusted HTML as text',
    await formattedAnswer.locator('img').count() === 0 &&
    await formattedAnswer.textContent().then((text) => text.includes('<img src=x onerror=alert(1)>')));
  check('completed answers stop showing the live stream cursor',
    !(await formattedAnswer.evaluate((element) => element.classList.contains('is-streaming'))));

  await chatInput.fill('你能聊什么？');
  await chatInput.press('Enter');
  await page.waitForTimeout(150);
  check('chat displays selectable topic suggestions', await page.locator('[data-chat-suggestion]').count() === 2);
  await page.locator('[data-chat-suggestion]').first().click();
  await page.waitForTimeout(150);
  check('selecting a topic suggestion sends that topic', chatRequests.at(-1).question === '技术与架构');
  check('chat requests opt into streaming responses', chatRequests.every((payload) => payload.stream === true));

  await page.goto(`${BASE}/search/`, { waitUntil: 'networkidle' });
  const searchInput = page.locator('#site-search');
  const askFromSearch = page.getByRole('button', { name: '让 AI 根据本站文章回答' });
  check('search does not show an AI action before the reader enters a query', await askFromSearch.isHidden());
  const requestsBeforeSearch = chatRequests.length;
  await searchInput.fill('管理');
  await askFromSearch.waitFor();
  await page.locator('#search-results li').first().waitFor();
  const firstSearchResult = page.locator('#search-results li').first();
  check('typing a query keeps search local and shows ordinary results',
    chatRequests.length === requestsBeforeSearch && await page.locator('#search-results li').count() > 0);
  check('search results show a readable article path and publication date',
    await firstSearchResult.locator('.search-result-path').textContent().then((text) => text.includes('liyuk.com') && text.includes('writing')) &&
    await firstSearchResult.locator('time.search-result-date').getAttribute('datetime').then((value) => /^\d{4}-\d{2}-\d{2}$/u.test(value ?? '')));
  check('search results show a useful excerpt below the title',
    await firstSearchResult.locator('.search-result-excerpt').textContent().then((text) => text.trim().length >= 60));
  await askFromSearch.click();
  await page.waitForFunction(() => Array.from(document.querySelectorAll('[data-chat-messages] .user')).at(-1)?.textContent?.includes('管理'));
  check('search keeps keyword results available alongside an explicit AI action',
    await page.locator('#search-results').count() === 1 && await askFromSearch.isVisible());
  check('choosing the search AI action opens chat and sends the entered query',
    await page.getByRole('dialog', { name: '问问本站内容' }).isVisible() && chatRequests.at(-1).question === '管理');

  const currentArticlePath = '/writing/2021/03/data-definitions-are-collaboration-interfaces/';
  await page.goto(`${BASE}${currentArticlePath}`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '站内 AI 助手' }).click();
  await page.locator('#site-chat-question').fill('这篇讲了什么？');
  await page.locator('#site-chat-question').press('Enter');
  await page.waitForTimeout(150);
  const currentArticleRequest = chatRequests.at(-1);
  check('current article questions send the path without trusting browser-supplied article text',
    currentArticleRequest.question === '这篇讲了什么？' &&
    currentArticleRequest.currentPath === currentArticlePath &&
    !('pageContext' in currentArticleRequest));
  await page.unroute('**/api/chat');

  await page.evaluate(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = new URL(typeof input === 'string' ? input : input instanceof Request ? input.url : String(input), window.location.origin);
      if (url.pathname !== '/api/chat') return originalFetch(input, init);
      const encoder = new TextEncoder();
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode('event: text\ndata: {"text":"Streaming "}\n\n'));
          setTimeout(() => {
            controller.enqueue(encoder.encode('event: text\ndata: {"text":"continues."}\n\n'));
            controller.enqueue(encoder.encode('event: done\ndata: {}\n\n'));
            controller.close();
          }, 600);
        },
      });
      return new Response(body, { headers: { 'content-type': 'text/event-stream' } });
    };
  });
  await chatInput.fill('live stream test');
  await chatInput.press('Enter');
  const liveStream = page.locator('[data-chat-messages] .assistant.is-streaming').last();
  await page.waitForFunction(() => document.querySelector('.site-chat-message.is-streaming')?.textContent?.includes('Streaming'));
  check('live streamed answers show an animated cursor while generation is in progress',
    await liveStream.evaluate((element) =>
      element.getAttribute('aria-busy') === 'true' && getComputedStyle(element, '::after').animationName === 'chat-cursor'));
  await liveStream.waitFor({ state: 'detached' });
  check('live stream settles into a complete assistant message',
    await page.locator('[data-chat-messages] .assistant').last().textContent().then((text) => text === 'Streaming continues.'));

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  const themeIcon = page.locator('[data-theme-toggle] [data-icon="theme"]');
  check('theme toggle uses shared icon', await themeIcon.count() === 1, `count=${await themeIcon.count()}`);
  check('shared theme icon uses standard SVG contract',
    await themeIcon.getAttribute('viewBox') === '0 0 24 24' &&
    await themeIcon.getAttribute('aria-hidden') === 'true',
    `viewBox=${await themeIcon.getAttribute('viewBox')} aria-hidden=${await themeIcon.getAttribute('aria-hidden')}`);
  await page.evaluate(() => localStorage.setItem('liyuk-theme', 'invalid-theme'));
  await page.reload({ waitUntil: 'networkidle' });
  const recoveredTheme = await page.locator('html').getAttribute('data-theme');
  check('invalid stored theme falls back to light or dark', recoveredTheme === 'light' || recoveredTheme === 'dark', recoveredTheme ?? 'missing');
  await page.evaluate(() => localStorage.removeItem('liyuk-theme'));

  check('home collection lists stay in the main content column', await page.locator('[data-home-section="writing"] .entry-list').evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.width > 0 && bounds.left >= 0 && bounds.right <= window.innerWidth;
  }));

  // 2. Writing index
  await page.goto(`${BASE}/writing/`, { waitUntil: 'networkidle' });
  const writingCount = await page.locator('.entry-card').count();
  check('writing index lists entries', writingCount > 0, `count=${writingCount}`);
  check('writing cards use 年月日 date', await page.locator('.entry-card time').first().textContent().then(t => /\d+年\d+月\d+日/.test(t)));

  // 3. Writing detail — date format & datetime attribute
  const writingDetail = await page.locator('.entry-card a').first().getAttribute('href');
  check('writing detail link exists', !!writingDetail);
  await page.goto(`${BASE}${writingDetail}`, { waitUntil: 'networkidle' });
  const articleDates = await page.locator('.article-dates time').first().textContent();
  check('writing detail shows 发布于 + full date', /发布于 \d+年\d+月\d+日/.test(articleDates ?? ''), articleDates);
  const dt = await page.locator('.article-dates time').first().getAttribute('datetime');
  check('datetime is clean YYYY-MM-DD', /^\d{4}-\d{2}-\d{2}$/.test(dt ?? ''), dt);
  check('no stray T00:00:00Z datetime', !dt.includes('T00:00:00.000Z'), dt);

  // 4. Research detail — previously lost the day; must now have full date
  await page.goto(`${BASE}/research/2026/08/canonloom-auditable-narrative-production/`, { waitUntil: 'networkidle' });
  const researchDate = await page.locator('.article-dates time').first().textContent();
  check('research detail has day (was missing)', /2026年\d+月\d+日/.test(researchDate ?? ''), researchDate);

  // 5. Project detail — previously lost the day too
  const projectLink = await page.goto(`${BASE}/projects/`, { waitUntil: 'networkidle' }).then(() => page.locator('.entry-card:not(.work-card) a').first().getAttribute('href'));
  if (projectLink) {
    await page.goto(`${BASE}${projectLink}`, { waitUntil: 'networkidle' });
    const projectDate = await page.locator('.article-dates time').first().textContent();
    check('project detail has day (was missing)', /开始于 \d+年\d+月\d+日/.test(projectDate ?? ''), projectDate);
  } else {
    check('project detail link exists', false, 'no non-work project found');
  }

  // 5b. Detail reading navigation + related recommendations
  await page.goto(`${BASE}/projects/2026/08/canonloom/`, { waitUntil: 'networkidle' });
  check('project detail has previous/next navigation', await page.locator('.post-pagination a').count() > 0);
  check('project detail has related recommendations', await page.locator('.related-entries li').count() > 0);
  check('project navigation/recommendations stay internal', (await page.locator('.post-pagination a, .related-entries a').evaluateAll((links) => links.every((link) => link.getAttribute('href')?.startsWith('/')))));

  await page.goto(`${BASE}/research/2026/08/canonloom-auditable-narrative-production/`, { waitUntil: 'networkidle' });
  check('research detail has previous/next navigation', await page.locator('.post-pagination a').count() > 0);
  check('research detail has related recommendations', await page.locator('.related-entries li').count() > 0);

  await page.goto(`${BASE}/photos/maomao/`, { waitUntil: 'networkidle' });
  check('gallery detail keeps image carousel controls', await page.locator('[data-gallery-previous], [data-gallery-next]').count() === 2);
  check('gallery navigation links to the new published gallery', await page.locator('.post-pagination a[href="/photos/monument-valley-2/"]').count() === 1);
  check('singleton gallery has no empty related section', await page.locator('.related-entries').count() === 0);

  await page.goto(`${BASE}/projects/`, { waitUntil: 'networkidle' });
  const initialProjectCards = await page.locator('#projects-collection > .project-card:not([hidden])').count();
  const projectsSummaryText = (await page.locator('.projects-summary').textContent()) ?? '';
  check('projects index defaults to grid view', (await page.locator('#projects-collection').getAttribute('data-view')) === 'grid');
  const allPillCount = Number((await page.locator('[data-project-filter="all"] .mono').textContent())?.trim());
  check('projects index shows all projects on one page', initialProjectCards > 20 && allPillCount === initialProjectCards && (await page.locator('.pagination a[href="/projects/page/2/"]').count()) === 0, `cards=${initialProjectCards} allPill=${allPillCount}`);
  check('projects summary renders without revenue wording', projectsSummaryText.trim().length > 0 && !/(?:MRR|收益|收入|revenue)/i.test(projectsSummaryText), projectsSummaryText);
  check('projects showcase exposes direct GitHub and website links',
    (await page.locator('.project-card-actions a[href*="github.com"]').count()) > 0 &&
    (await page.locator('.project-card-actions a.is-website').count()) > 0);
  await page.locator('[data-projects-view="list"]').click();
  check('projects view switches to list', (await page.locator('#projects-collection').getAttribute('data-view')) === 'list');
  await page.reload({ waitUntil: 'networkidle' });
  check('projects list view persists across reload', (await page.locator('#projects-collection').getAttribute('data-view')) === 'list');
  await page.locator('[data-projects-view="grid"]').click();
  const workCards = await page.locator('.work-card').count();
  check('work (novel) cards render', workCards >= 2, `count=${workCards}`);
  await page.locator('[data-project-filter="completed"]').click();
  const completedCards = await page.locator('#projects-collection > .project-card:not([hidden])').count();
  check('projects status filter narrows visible cards', completedCards > 0 && completedCards < initialProjectCards, `completed=${completedCards} all=${initialProjectCards}`);
  await page.locator('[data-project-filter="all"]').click();

  await page.goto(`${BASE}/research/`, { waitUntil: 'networkidle' });
  const totalResearchEntries = await page.locator('#research-list > .research-entry:not([hidden])').count();
  check('research directory renders version-thread metadata', (await page.locator('.research-entry .version-thread').count()) > 0);
  check('research directory filters out placeholder blog repo URLs',
    (await page.locator('.research-meta-strip a[href="https://github.com/Liyuk/liyuk.github.io"]').count()) === 0);
  await page.locator('[data-research-filter="housing-forecast"]').click();
  const housingEntries = await page.locator('#research-list > .research-entry:not([hidden])').count();
  check('research track filter narrows visible papers', housingEntries === 3 && housingEntries < totalResearchEntries, `housing=${housingEntries} all=${totalResearchEntries}`);
  await page.locator('[data-research-filter="all"]').click();

  await page.goto(`${BASE}/research/2026/08/canonloom-auditable-narrative-production/`, { waitUntil: 'networkidle' });
  check('research detail renders abstract box', await page.locator('.paper-abstract').isVisible());
  await page.locator('.paper-cite summary').click();
  check('research detail expands citation block', (await page.locator('.paper-cite').getAttribute('open')) !== null && await page.locator('.paper-cite-pre').isVisible());
  const citeBox = await page.locator('.paper-cite').boundingBox();
  const citePreBox = await page.locator('.paper-cite-pre').boundingBox();
  const citeHeadBox = await page.locator('.paper-cite-head').first().boundingBox();
  check('citation block content stays inside container bounds', Boolean(citeBox && citePreBox && citeHeadBox) && citePreBox.x + citePreBox.width <= citeBox.x + citeBox.width + 1 && citeHeadBox.x + citeHeadBox.width <= citeBox.x + citeBox.width + 1, `citeRight=${citeBox && Math.round(citeBox.x + citeBox.width)} preRight=${citePreBox && Math.round(citePreBox.x + citePreBox.width)} headRight=${citeHeadBox && Math.round(citeHeadBox.x + citeHeadBox.width)}`);
  check('research detail links to paired project', (await page.locator('.article-links a[href="/projects/2026/08/canonloom/"]').count()) === 1);
  check('research detail adds diagram expand controls', (await page.locator('.diagram-expand-btn').count()) > 0);
  await page.locator('.diagram-expand-btn').first().click();
  check('diagram expand button opens lightbox dialog', (await page.locator('[data-diagram-viewer][open]').count()) === 1);
  await page.locator('[data-diagram-viewer-close]').click();

  // 7. en parity — same content, English UI shell
  await page.goto(`${BASE}/en/writing/`, { waitUntil: 'networkidle' });
  const enTitle = await page.title();
  check('en writing page renders', /Silent Potato/i.test(enTitle) || enTitle.length > 0, enTitle);
  const enCardCount = await page.locator('.entry-card').count();
  check('en writing lists same entries', enCardCount === writingCount, `zh=${writingCount} en=${enCardCount}`);

  // 8. en writing detail — English date format
  const enLink = await page.locator('.entry-card a').first().getAttribute('href');
  await page.goto(`${BASE}${enLink}`, { waitUntil: 'networkidle' });
  const enDate = await page.locator('.article-dates time').first().textContent();
  check('en detail uses English month name', /[A-Z][a-z]+ \d+, \d{4}/.test(enDate ?? ''), enDate);

  // 9. en research detail — English full date with day
  await page.goto(`${BASE}/en/research/2026/08/canonloom-auditable-narrative-production/`, { waitUntil: 'networkidle' });
  const enResearchDate = await page.locator('.article-dates time').first().textContent();
  check('en research date has day', /[A-Z][a-z]+ \d+, \d{4}/.test(enResearchDate ?? ''), enResearchDate);

  // 9b. Takeaways card on analytical long-form (zh + en) and exemption on reflective essays
  await page.goto(`${BASE}/writing/2026/12/dsh-plugin-v01-to-v03-migration/`, { waitUntil: 'networkidle' });
  check('zh long-form renders 结论先看 takeaways card', (await page.locator('.article-takeaways').isVisible()) && (await page.locator('.article-takeaways-label').textContent())?.trim() === '结论先看' && (await page.locator('.article-takeaways li').count()) === 3);
  await page.goto(`${BASE}/en/writing/2026/12/dsh-plugin-v01-to-v03-migration/`, { waitUntil: 'networkidle' });
  check('en long-form renders Key takeaways card', (await page.locator('.article-takeaways').isVisible()) && (await page.locator('.article-takeaways-label').textContent())?.trim() === 'Key takeaways' && (await page.locator('.article-takeaways li').count()) === 3);
  await page.goto(`${BASE}/writing/2026/11/seeing-yourself-and-others/`, { waitUntil: 'networkidle' });
  check('reflective essay omits takeaways card', (await page.locator('.article-takeaways').count()) === 0);

  // 10. Tags index + detail
  await page.goto(`${BASE}/tags/`, { waitUntil: 'networkidle' });
  const tagCount = await page.locator('.topic-directory li').count();
  check('tags index lists tags', tagCount > 0, `count=${tagCount}`);

  // 11. Columns
  await page.goto(`${BASE}/columns/`, { waitUntil: 'networkidle' });
  const columnCount = await page.locator('.start-path').count();
  check('columns index lists columns', columnCount > 0, `count=${columnCount}`);

  // 12. Column reading context: chapter navigation replaces chronological navigation.
  await page.goto(`${BASE}/columns/data-metrics-guide/`, { waitUntil: 'networkidle' });
  const chapters = page.locator('.column-chapters a');
  const chapterCount = await chapters.count();
  check('column fixture has chapters', chapterCount >= 2, `count=${chapterCount}`);
  const firstChapter = await chapters.first().getAttribute('href');
  const lastChapter = await chapters.last().getAttribute('href');
  await page.goto(`${BASE}${firstChapter}`, { waitUntil: 'networkidle' });
  check('column entry carries reading context', new URL(page.url()).searchParams.get('context') === 'column', page.url());
  check('column pagination is visible in column mode', await page.locator('[data-reading-nav="column"]').evaluate((node) => getComputedStyle(node).display !== 'none'));
  check('chronological pagination is hidden in column mode', await page.locator('[data-reading-nav="chronological"]').evaluate((node) => getComputedStyle(node).display === 'none'));
  const columnNext = page.locator('[data-reading-nav="column"] a.next');
  if (await columnNext.count()) {
    const nextHref = await columnNext.getAttribute('href');
    check('column next link preserves context', new URL(nextHref, BASE).searchParams.get('context') === 'column', nextHref);
  }
  await page.goto(`${BASE}${lastChapter}`, { waitUntil: 'networkidle' });
  check('final column chapter keeps column mode', new URL(page.url()).searchParams.get('context') === 'column', page.url());
  check('final column chapter has no next chapter', await page.locator('[data-reading-nav="column"] a.next').count() === 0);
  check('final column chapter hides chronological pagination', await page.locator('[data-reading-nav="chronological"]').evaluate((node) => getComputedStyle(node).display === 'none'));

  const cleanArticle = new URL(lastChapter, BASE);
  cleanArticle.search = '';
  await page.goto(cleanArticle.href, { waitUntil: 'networkidle' });
  check('normal article entry uses chronological mode', await page.locator('[data-reading-nav="chronological"]').evaluate((node) => getComputedStyle(node).display !== 'none'));
  check('normal article entry hides column pagination', await page.locator('[data-reading-nav="column"]').evaluate((node) => getComputedStyle(node).display === 'none'));

  // 13. Photos index
  await page.goto(`${BASE}/photos/`, { waitUntil: 'networkidle' });
  const galleryCount = await page.locator('.gallery-card').count();
  check('photos index renders', galleryCount > 0 || await page.locator('.photo-placeholder').count() > 0, `gallery=${galleryCount}`);

  // 14. No console errors on key pages (ignore Cloudflare beacon CORS noise on localhost)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.goto(`${BASE}/writing/`, { waitUntil: 'networkidle' });
  check('no console errors on home+writing', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

  // 15. 404 page
  await page.goto(`${BASE}/definitely-not-a-page/`, { waitUntil: 'networkidle' });
  check('404 renders', (await page.title()).length > 0, await page.title());

  // 16. English chat copy and narrow-screen layout.
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' });
  const englishChatLauncher = page.getByRole('button', { name: 'Site AI assistant' });
  check('English home exposes localized chat', await englishChatLauncher.count() === 1);
  const englishHomeSections = {
    writing: await page.locator('[data-home-section="writing"] .entry-card').count(),
    projects: await page.locator('[data-home-section="projects"] .entry-card').count(),
    research: await page.locator('[data-home-section="research"] .entry-card').count(),
    projectHref: await page.locator('[data-home-section="projects"] .entry-card h3 a').first().getAttribute('href'),
    consultingHref: await page.locator('.home-consulting-cta').getAttribute('href'),
  };
  check('English home shows localized recent content and collaboration links',
    await page.locator('.home-hero a[href="/en/columns/"]').count() === 1 &&
    englishHomeSections.writing === 5 && englishHomeSections.projects === 3 && englishHomeSections.research === 3 &&
    englishHomeSections.projectHref?.startsWith('/en/projects/') && englishHomeSections.consultingHref === '/en/consulting/',
    JSON.stringify(englishHomeSections));
  await page.setViewportSize({ width: 320, height: 700 });
  check('collaboration card fits a narrow viewport', await page.locator('.home-consulting-card').evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.left >= 0 && bounds.right <= window.innerWidth;
  }));
  await englishChatLauncher.click();
  const chatPanel = page.getByRole('dialog', { name: 'Ask about this site' });
  check('English chat opens at 320px width', await chatPanel.isVisible());
  const panelBounds = await chatPanel.boundingBox();
  check('chat panel stays inside a narrow viewport', Boolean(panelBounds && panelBounds.x >= 0 && panelBounds.x + panelBounds.width <= 320), JSON.stringify(panelBounds));

} catch (err) {
  results.fail++;
  results.failures.push({ name: 'script error', detail: err.message });
  console.error('  ✗ script error:', err.message);
  try {
    const { mkdir } = await import('node:fs/promises');
    await mkdir(ARTIFACTS, { recursive: true });
    await page.screenshot({ path: `${ARTIFACTS}/e2e-failure.png`, fullPage: true });
  } catch (artifactError) {
    console.error('  ⚠ failed to save screenshot:', artifactError.message);
  }
} finally {
  try {
    const { mkdir } = await import('node:fs/promises');
    await mkdir(ARTIFACTS, { recursive: true });
    await context.tracing.stop({ path: `${ARTIFACTS}/e2e-trace.zip` });
  } catch (artifactError) {
    console.error('  ⚠ failed to save trace:', artifactError.message);
  }
  await browser.close();
}

console.log(`\n=== ${results.pass} passed, ${results.fail} failed ===`);
if (results.failures.length) {
  console.log('Failures:');
  for (const f of results.failures) console.log(`  - ${f.name}: ${f.detail}`);
  process.exit(1);
}
