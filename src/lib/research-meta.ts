import { contentSlug } from './content-paths.ts';
import { publishedDate } from './timeline.ts';

/** YYYY-MM-DD from the UTC calendar day (stable across build time zones). */
function utcIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const BLOG_REPO_URL = 'https://github.com/Liyuk/liyuk.github.io';

export const RESEARCH_TRACKS = [
  'agent-systems',
  'engineering-metrics',
  'housing-forecast',
  'thinking-protocols',
] as const;

export type ResearchTrack = (typeof RESEARCH_TRACKS)[number];

export interface ResearchMetaEntry {
  id: string;
  body?: string;
  data: {
    title: string;
    description: string;
    version: string;
    status: 'working-paper' | 'published' | 'in-progress';
    createdAt: Date;
    publishedAt?: Date;
    updatedAt?: Date;
    repositoryUrl?: string;
    paperUrl?: string;
    tags?: string[];
    citationUrls?: string[];
    relatedProjects?: string[];
    column?: { slug: string; order: number };
  };
}

const isPaperDocUrl = (url: string): boolean =>
  /\/blob\/|\.(?:md|mdx|pdf)(?:[?#].*)?$/i.test(url);

const normalizeUrl = (url?: string): string | undefined => {
  const trimmed = url?.trim();
  if (!trimmed || trimmed.replace(/\/+$/, '') === BLOG_REPO_URL) return undefined;
  return trimmed;
};

export function resolveResearchLinks(entry: ResearchMetaEntry): {
  repositoryUrl?: string;
  paperUrl?: string;
} {
  const repositoryUrl = normalizeUrl(entry.data.repositoryUrl);
  const paperUrl = normalizeUrl(entry.data.paperUrl);

  if (repositoryUrl && paperUrl && repositoryUrl.replace(/\/+$/, '') === paperUrl.replace(/\/+$/, '')) {
    return isPaperDocUrl(paperUrl) ? { paperUrl } : { repositoryUrl };
  }
  return {
    ...(repositoryUrl ? { repositoryUrl } : {}),
    ...(paperUrl ? { paperUrl } : {}),
  };
}

export function getResearchTrack(entry: ResearchMetaEntry): ResearchTrack {
  const tags = entry.data.tags ?? [];
  const columnSlug = entry.data.column?.slug;
  if (tags.includes('housing')) return 'housing-forecast';
  if (columnSlug === 'agent-collaboration-research' || tags.includes('agent') || tags.includes('agent-systems')) {
    return 'agent-systems';
  }
  if (columnSlug === 'engineering-ai-judgment' || columnSlug === 'data-metrics-guide') {
    return 'engineering-metrics';
  }
  return 'thinking-protocols';
}

export function getResearchSignals(entry: ResearchMetaEntry): {
  citationCount: number;
  hasCode: boolean;
  hasPaper: boolean;
  hasDiagrams: boolean;
  hasMath: boolean;
} {
  const links = resolveResearchLinks(entry);
  const body = entry.body ?? '';
  return {
    citationCount: entry.data.citationUrls?.length ?? 0,
    hasCode: Boolean(links.repositoryUrl),
    hasPaper: Boolean(links.paperUrl),
    hasDiagrams: /```mermaid\b/.test(body) || /!\[[^\]]*\]\([^)]+\)/.test(body),
    hasMath: /\$\$[\s\S]+?\$\$/.test(body) || /(?:^|[^\\$])\$[^$\n]+\$/.test(body),
  };
}

function formatVersionLabel(version: string): string {
  return /^\d/.test(version) ? `v${version}` : version;
}

export function buildPlainCitation(
  entry: ResearchMetaEntry,
  canonicalUrl: string,
  locale: string,
): string {
  const date = publishedDate(entry);
  const year = date.getFullYear();
  const versionLabel = formatVersionLabel(entry.data.version);
  if (locale === 'en') {
    const statusMap = {
      'working-paper': 'Working paper',
      'in-progress': 'In progress',
      published: 'Published',
    } as const;
    return `Liyuk (${year}). ${entry.data.title} (${versionLabel}, ${statusMap[entry.data.status]}). Silent Potato’s Cookbook. ${canonicalUrl}`;
  }
  const statusMap = {
    'working-paper': '工作稿',
    'in-progress': '进行中',
    published: '已发表',
  } as const;
  return `Liyuk (${year}). ${entry.data.title}（${versionLabel}，${statusMap[entry.data.status]}）。沉默土豆的烹饪指南。${canonicalUrl}`;
}

function escapeBibtex(text: string): string {
  return text.replace(/([{}])/g, '\\$1');
}

export function buildBibtexCitation(entry: ResearchMetaEntry, canonicalUrl: string): string {
  const date = publishedDate(entry);
  const year = date.getFullYear();
  const slugTail = contentSlug(entry.id).split('/').at(-1)?.replace(/[^a-zA-Z0-9]/g, '') || 'paper';
  const key = `liyuk${year}${slugTail}`;
  const versionLabel = formatVersionLabel(entry.data.version);
  return [
    `@misc{${key},`,
    `  author       = {Liyuk},`,
    `  title        = {{${escapeBibtex(entry.data.title)}}},`,
    `  year         = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note         = {${escapeBibtex(`${versionLabel}, ${entry.data.status}, ${utcIsoDate(date)}`)}}`,
    `}`,
  ].join('\n');
}
