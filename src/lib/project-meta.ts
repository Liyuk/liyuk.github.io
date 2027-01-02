import { contentSlug } from './content-paths.ts';
import { publicImageSize } from './image-size.mjs';
import { lastUpdatedDate, publishedDate, sortByCreatedAt } from './timeline.ts';

export type ProjectStatus = 'active' | 'maintained' | 'completed';

export interface ProjectMetaEntry {
  id: string;
  body?: string;
  data: {
    title: string;
    description?: string;
    status: ProjectStatus;
    createdAt: Date;
    publishedAt?: Date;
    updatedAt?: Date;
    repositoryUrl?: string;
    websiteUrl?: string;
    paperUrl?: string;
    parentProject?: string;
    highlight?: string;
    hero?: { src: string; alt: string; caption?: string };
    workUrl?: string;
    work?: { penName?: string; platform?: string; status?: string; cover?: string };
    relatedResearch?: string[];
  };
}

export interface ProjectPreview {
  src: string;
  alt: string;
  isSvg: boolean;
  width?: number;
  height?: number;
}

export interface GroupedProject<T extends ProjectMetaEntry> {
  entry: T;
  companions: T[];
  latestActivityDate: Date;
}

export interface HomeProjectItem<T extends ProjectMetaEntry> {
  entry: T;
  isWork: boolean;
}

export interface ProjectsSummary {
  totalProjects: number;
  active: number;
  maintained: number;
  completed: number;
  totalWorks: number;
  totalEntries: number;
}

const BODY_IMAGE_RE = /!\[([^\]]*)\]\(\s*(\/images\/[^\s)"]+)(?:\s+["'][^"']*["'])?\s*\)/;

export function extractFirstBodyImage(body?: string): { src: string; alt: string } | undefined {
  if (!body) return undefined;
  const match = body.match(BODY_IMAGE_RE);
  if (!match) return undefined;
  return { src: match[2], alt: match[1].trim() };
}

export function getProjectPreview(entry: ProjectMetaEntry, publicDir?: string): ProjectPreview | undefined {
  let src: string | undefined;
  let alt = '';
  if (entry.data.hero?.src) {
    src = entry.data.hero.src;
    alt = entry.data.hero.alt;
  } else if (entry.data.work?.cover) {
    src = entry.data.work.cover;
    alt = entry.data.title;
  } else {
    const bodyImg = extractFirstBodyImage(entry.body);
    if (bodyImg) {
      src = bodyImg.src;
      alt = bodyImg.alt || entry.data.title;
    }
  }
  if (!src) return undefined;
  const size = publicDir ? publicImageSize(src, publicDir) : publicImageSize(src);
  return {
    src,
    alt,
    isSvg: src.toLowerCase().endsWith('.svg'),
    ...(size ? { width: size.width, height: size.height } : {}),
  };
}

export function isWorkProject(entry: ProjectMetaEntry): boolean {
  return Boolean(entry.data.workUrl && entry.data.work);
}

export function getProjectWebsiteLabel(url: string, locale: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === 'npmjs.com' || host.endsWith('.npmjs.com')) return 'npm';
  } catch {
    // Fall back to localized generic website label.
  }
  return locale === 'en' ? 'Website' : '网站';
}

export function getRepoDisplayPath(repositoryUrl?: string): string | undefined {
  if (!repositoryUrl) return undefined;
  try {
    const url = new URL(repositoryUrl);
    if (url.hostname.toLowerCase().includes('github.com')) {
      const parts = url.pathname.replace(/^\/|\/$/g, '').split('/');
      if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    }
    return url.hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

export function groupProjects<T extends ProjectMetaEntry>(
  entries: T[],
): { primaryProjects: GroupedProject<T>[]; works: T[]; summary: ProjectsSummary } {
  const works = sortByCreatedAt(entries.filter(isWorkProject));
  const nonWorks = entries.filter((entry) => !isWorkProject(entry));
  const nonWorkSlugs = new Set(nonWorks.map((entry) => contentSlug(entry.id)));

  const companionsByParent = new Map<string, T[]>();
  const attachedIds = new Set<string>();

  for (const entry of nonWorks) {
    const parentSlug = entry.data.parentProject?.trim();
    const ownSlug = contentSlug(entry.id);
    if (parentSlug && parentSlug !== ownSlug && nonWorkSlugs.has(parentSlug)) {
      companionsByParent.set(parentSlug, [...(companionsByParent.get(parentSlug) ?? []), entry]);
      attachedIds.add(entry.id);
    }
  }

  const primaryProjects: GroupedProject<T>[] = nonWorks
    .filter((entry) => !attachedIds.has(entry.id))
    .map((entry) => {
      const companions = sortByCreatedAt(companionsByParent.get(contentSlug(entry.id)) ?? []);
      const maxMs = Math.max(
        publishedDate(entry).valueOf(),
        ...companions.map((companion) => publishedDate(companion).valueOf()),
      );
      return {
        entry,
        companions,
        latestActivityDate: new Date(maxMs),
      };
    })
    .sort((a, b) => b.latestActivityDate.valueOf() - a.latestActivityDate.valueOf() || a.entry.id.localeCompare(b.entry.id));

  const summary: ProjectsSummary = {
    totalProjects: primaryProjects.length,
    active: primaryProjects.filter((item) => item.entry.data.status === 'active').length,
    maintained: primaryProjects.filter((item) => item.entry.data.status === 'maintained').length,
    completed: primaryProjects.filter((item) => item.entry.data.status === 'completed').length,
    totalWorks: works.length,
    totalEntries: entries.length,
  };

  return { primaryProjects, works, summary };
}

export function selectHomeProjects<T extends ProjectMetaEntry>(
  grouped: { primaryProjects: GroupedProject<T>[]; works: T[] },
  limit: number,
): HomeProjectItem<T>[] {
  const combined: HomeProjectItem<T>[] = [
    ...grouped.primaryProjects.map((item) => ({ entry: item.entry, isWork: false })),
    ...grouped.works.map((entry) => ({ entry, isWork: true })),
  ];
  return combined
    .sort((a, b) => lastUpdatedDate(b.entry).valueOf() - lastUpdatedDate(a.entry).valueOf() || a.entry.id.localeCompare(b.entry.id))
    .slice(0, limit);
}
