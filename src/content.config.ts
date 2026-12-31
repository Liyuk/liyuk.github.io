import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { parseContentDate } from './lib/content-date.ts';
import { SEARCH_INTENTS } from './lib/search-intent.ts';

const contentDate = z.preprocess(parseContentDate, z.date());
const searchMetadata = {
  // Shorter search-result title (<title>, og:title) when `title` exceeds the
  // width budget; `title` stays the visible h1. Enforced by audit:content.
  seoTitle: z.string().trim().min(4).max(80).optional(),
  primaryQuery: z.string().trim().min(2).max(120).optional(),
  searchIntent: z.enum(SEARCH_INTENTS).optional(),
  relatedQueries: z.array(z.string().trim().min(2).max(120)).max(5).optional(),
};
// Optional 2–4 line scannable summary shown before the body on long-form entries.
const takeawaysField = {
  takeaways: z.array(z.string().trim().min(8).max(240)).min(2).max(4).optional(),
};

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    locale: z.enum(['zh-CN', 'en']).default('zh-CN'),
    translationStatus: z.enum(['original', 'draft', 'reviewed']).default('original'),
    createdAt: contentDate,
    publishedAt: contentDate.optional(),
    updatedAt: contentDate.optional(),
    // `type` classifies the writing form (essay/note/case-study); `featured`
    // marks entries for a future curated home section.
    type: z.enum(['essay', 'note', 'case-study']).default('essay'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    citationUrls: z.array(z.string().url()).default([]),
    column: z.object({ slug: z.string(), order: z.number().int().positive() }).optional(),
    translationKey: z.string().optional(),
    ...takeawaysField,
    ...searchMetadata,
  }).strict(),
});

const consulting = defineCollection({
  loader: glob({ base: './src/content/consulting', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    locale: z.enum(['zh-CN', 'en']).default('zh-CN'),
    translationStatus: z.enum(['original', 'draft', 'reviewed']).default('original'),
    createdAt: contentDate,
    publishedAt: contentDate.optional(),
    updatedAt: contentDate.optional(),
    episode: z.number().int().positive().optional(),
    guest: z.string().optional(),
    format: z.enum(['career-case', 'interview', 'mock-interview', 'management-case']).default('career-case'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    citationUrls: z.array(z.string().url()).default([]),
    column: z.object({ slug: z.string(), order: z.number().int().positive() }).optional(),
    translationKey: z.string().optional(),
    ...takeawaysField,
    ...searchMetadata,
  }).strict(),
});

const project = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    locale: z.enum(['zh-CN', 'en']).default('zh-CN'),
    translationStatus: z.enum(['original', 'draft', 'reviewed']).default('original'),
    createdAt: contentDate,
    publishedAt: contentDate.optional(),
    updatedAt: contentDate.optional(),
    status: z.enum(['active', 'maintained', 'completed']),
    repositoryUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    paperUrl: z.string().url().optional(),
    parentProject: z.string().optional(),
    highlight: z.string().trim().min(2).max(60).optional(),
    support: z.boolean().default(false),
    hero: z.object({
      src: z.string().startsWith('/'),
      alt: z.string().min(1),
      caption: z.string().min(1).optional(),
    }).optional(),
    draft: z.boolean().default(false),
    // 作品类 project（如小说）：指向外部平台的链接
    workUrl: z.string().url().optional(),
    // 作品的元数据：笔名、平台、连载状态、封面（封面由作者后续放入，占位时省略 src）
    work: z.object({
      penName: z.string().optional(),
      platform: z.string().optional(),
      status: z.string().optional(),
      cover: z.string().startsWith('/').optional(),
    }).optional(),
    tags: z.array(z.string()).default([]),
    relatedResearch: z.array(z.string()).default([]),
    translationKey: z.string().optional(),
    ...takeawaysField,
    ...searchMetadata,
  }),
});

const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    createdAt: contentDate,
    publishedAt: contentDate.optional(),
    updatedAt: contentDate.optional(),
    version: z.string(),
    // working-paper: the author's own, unreviewed write-up; published is reserved
    // for work actually published elsewhere.
    status: z.enum(['working-paper', 'published', 'in-progress']),
    repositoryUrl: z.string().url().optional(),
    paperUrl: z.string().url().optional(),
    locale: z.enum(['zh-CN', 'en']).default('zh-CN'),
    translationStatus: z.enum(['original', 'draft', 'reviewed']).default('original'),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    citationUrls: z.array(z.string().url()).default([]),
    relatedProjects: z.array(z.string()).default([]),
    column: z.object({ slug: z.string(), order: z.number().int().positive() }).optional(),
    translationKey: z.string().optional(),
    ...takeawaysField,
    ...searchMetadata,
  }).refine((data) => data.repositoryUrl || data.paperUrl, {
    message: 'research 至少需要 repositoryUrl 或 paperUrl 中的一个。',
    path: ['repositoryUrl'],
  }),
});

const galleryImage = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'Use a stable lowercase image id.'),
  src: z.string().startsWith('/'),
  alt: z.string().min(1),
  caption: z.string().optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const gallery = defineCollection({
  loader: glob({
    base: './src/content/galleries',
    pattern: '**/*.{md,mdx}',
    // The gallery schema has a `slug` field, which the glob loader's default id
    // generation would use as the entry id — colliding when a zh file and its en
    // file share the same slug (e.g. maomao.md and maomao.en.md both slug
    // "maomao"). Override to id by file path so the two are distinct entries;
    // the public URL still comes from the shared `slug` field.
    generateId: ({ entry }) => entry.replace(/\.(md|mdx)$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Use a stable lowercase gallery slug.'),
    locale: z.enum(['zh-CN', 'en']).default('zh-CN'),
    translationStatus: z.enum(['original', 'draft', 'reviewed']).default('original'),
    translationKey: z.string().optional(),
    createdAt: contentDate,
    publishedAt: contentDate.optional(),
    updatedAt: contentDate.optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    column: z.object({ slug: z.string(), order: z.number().int().positive() }).optional(),
    cover: z.string().regex(/^[a-z0-9-]+$/),
    images: z.array(galleryImage).min(1),
    ...searchMetadata,
  }).refine((data) => data.images.some((image) => image.id === data.cover), {
    message: 'Gallery cover must reference an image id.',
    path: ['cover'],
  }),
});

export const collections = { writing, consulting, project, research, gallery };
