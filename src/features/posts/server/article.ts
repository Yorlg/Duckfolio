import 'server-only';
import path from 'node:path';
import matter from 'gray-matter';
import type {
  PostMetadata,
  AdminPostSummary,
  AdminPostDetail,
} from '@/features/posts/types';

export function createPostMarkdown(input: {
  content: string;
  date: string;
  description?: string;
  draft?: boolean;
  tags?: string[];
  title: string;
}): string {
  const fields: string[] = [
    `title: ${JSON.stringify(input.title)}`,
    `date: ${JSON.stringify(input.date)}`,
  ];

  if (input.description) {
    fields.push(`description: ${JSON.stringify(input.description)}`);
  }

  if (input.tags?.length) {
    fields.push('tags:');
    input.tags.forEach((tag) => {
      fields.push(`  - ${JSON.stringify(tag)}`);
    });
  }

  if (input.draft) {
    fields.push('draft: true');
  }

  return `---\n${fields.join('\n')}\n---\n\n${input.content.trim()}\n`;
}

function normalizeDate(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString();
  }

  return value ? String(value) : '';
}

function normalizeTags(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag)).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

export function calculateReadingTime(content: string): string {
  // Preserve the historical one-minute minimum, including an empty article.
  let words = 0;
  const tokens = /\S+/g;
  while (tokens.test(content)) words++;
  return `${Math.max(1, Math.ceil(words / 200))}min`;
}

export function isPostFileName(fileName: string) {
  return fileName.endsWith('.md') && fileName !== '404.md';
}

export function sortPosts<T extends { date: string }>(posts: T[]) {
  return posts.sort((a, b) =>
    a.date === b.date ? 0 : a.date < b.date ? 1 : -1,
  );
}

export function parseArticle(slug: string, source: string) {
  const { data, content } = matter(source);
  const summary: PostMetadata = {
    slug,
    title: String(data.title || slug),
    date: normalizeDate(data.date),
    description: String(data.description || ''),
    tags: normalizeTags(data.tags),
    draft: Boolean(data.draft),
  };
  return { summary, content };
}

export function parsePostSummary(
  filePath: string,
  source: string,
  updatedAt?: string,
): AdminPostSummary {
  const { summary } = parseArticle(path.basename(filePath, '.md'), source);
  return { ...summary, path: filePath, updatedAt };
}

export function parsePostDetail(
  filePath: string,
  source: string,
): AdminPostDetail {
  const { summary, content } = parseArticle(
    path.basename(filePath, '.md'),
    source,
  );
  return { ...summary, path: filePath, content: content.trimEnd() };
}
