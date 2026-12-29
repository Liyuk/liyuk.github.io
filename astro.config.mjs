import { defineConfig } from 'astro/config';
import { cp, glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import rehypeMermaid from 'rehype-mermaid';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeScrollWrap } from './src/lib/rehype-scroll-wrap.mjs';
import { rehypeImageAttrs } from './src/lib/rehype-image-attrs.mjs';
import { rehypeCitations } from './src/lib/rehype-citations.mjs';

const routeDateIndex = new Map();
for await (const file of glob('src/content/**/*.{md,mdx}')) {
  const raw = await readFile(file, 'utf8');
  const frontmatter = raw.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!frontmatter) continue;
  const value = (key) => frontmatter.match(new RegExp(`^${key}:\\s*([^\\n]+)$`, 'm'))?.[1]?.trim();
  if (value('draft') === 'true') continue;
  const locale = (value('locale') ?? 'zh-CN').replace(/^['"]|['"]$/g, '');
  const date = value('updatedAt') ?? value('publishedAt') ?? value('createdAt');
  if (!date) continue;
  const normalized = file.replaceAll('\\\\', '/');
  const match = normalized.match(/^src\/content\/(writing|consulting|research|projects)\/(\d{4}\/\d{2}\/[^/]+)\/(?:zh|en)\.(?:md|mdx)$/);
  const gallery = normalized.match(/^src\/content\/galleries\/([^/]+?)(\.en)?\.(?:md|mdx)$/);
  const route = match
    ? `/${match[1] === 'projects' ? 'projects' : match[1]}/${match[2]}/`
    : gallery
      ? `/photos/${gallery[1]}/`
      : null;
  if (!route) continue;
  const localizedRoute = locale === 'en' ? `/en${route}` : route;
  routeDateIndex.set(localizedRoute, date.replace(/^['"]|['"]$/g, ''));
}


function katexOnDemand() {
  return {
    name: 'katex-on-demand',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const distDir = fileURLToPath(dir);
        let matched = 0;
        const linkTag = '<link rel="stylesheet" href="/katex/katex.min.css">';
        for await (const htmlFile of glob('**/*.html', { cwd: distDir })) {
          const fullPath = path.join(distDir, htmlFile);
          const html = await readFile(fullPath, 'utf8');
          if (!html.includes('class="katex"') || html.includes('/katex/katex.min.css')) continue;
          const updated = html.replace('</head>', `${linkTag}</head>`);
          if (updated !== html) {
            await writeFile(fullPath, updated, 'utf8');
            matched++;
          }
        }
        if (matched > 0) {
          const katexSrc = path.join(process.cwd(), 'node_modules', 'katex', 'dist');
          const katexDest = path.join(distDir, 'katex');
          await mkdir(katexDest, { recursive: true });
          await cp(path.join(katexSrc, 'katex.min.css'), path.join(katexDest, 'katex.min.css'));
          await cp(path.join(katexSrc, 'fonts'), path.join(katexDest, 'fonts'), { recursive: true });
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://liyuk.com',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'zh-CN',
    locales: ['zh-CN', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  markdown: {
    processor: unified({
      // Only disable quote conversion (fixes CJK quote direction); keep other
      // smartypants effects (apostrophes, dashes, ellipses) for English text.
      smartypants: { quotes: false },
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        // `neutral` (grayscale) fits the site's muted palette better than `default`
        // (blue/purple). Dark-mode recolor of the inline SVG is handled in global.css.
        [
          rehypeMermaid,
          {
            strategy: 'inline-svg',
            mermaidConfig: {
              theme: 'neutral',
              fontFamily:
                'Inter, "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
            },
          },
        ],
        // A malformed formula renders in red instead of failing the whole build.
        [rehypeKatex, { throwOnError: false, strict: 'ignore' }],
        // Wrap wide tables/mermaid SVGs in a scroll container for narrow screens.
        rehypeScrollWrap,
        // Intrinsic width/height + lazy loading for content images under public/.
        rehypeImageAttrs,
        // Bidirectional clickable links between inline [N] citations and References entries.
        rehypeCitations,
      ],
    }),
    // Skip Shiki for `mermaid` blocks so rehype-mermaid can render them to SVG.
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: 'light',
    },
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('/search/') &&
        !page.endsWith('/en/search/') &&
        !page.endsWith('/favorites/') &&
        !page.endsWith('/en/favorites/'),
      serialize(item) {
        const route = new URL(item.url).pathname;
        const lastmod = routeDateIndex.get(route);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
    katexOnDemand(),
  ],
});
