import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { BlogPost, PostSummary } from '@/features/posts/types';
import {
  calculateReadingTime,
  isPostFileName,
  parseArticle,
  sortPosts,
} from './article';

function publishedArticle(fileName: string, slug: string) {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'posts', fileName),
    'utf8',
  );
  const { summary, content } = parseArticle(slug, source);
  if (summary.draft) return null;
  const { title, date, description, tags } = summary;
  return {
    summary: {
      slug,
      title,
      date,
      description,
      tags,
      readingTime: calculateReadingTime(content),
    },
    content,
  };
}

export const getAllPosts = cache((): PostSummary[] => {
  const postsDirectory = path.join(process.cwd(), 'posts');
  if (!fs.existsSync(postsDirectory)) return [];
  const posts: PostSummary[] = [];
  for (const file of fs.readdirSync(postsDirectory)) {
    if (!isPostFileName(file)) continue;
    const article = publishedArticle(file, path.basename(file, '.md'));
    if (article) posts.push(article.summary);
  }
  return sortPosts(posts);
});

export const getPostBySlug = cache((slug: string): BlogPost | null => {
  try {
    const name = decodeURIComponent(slug);
    if (name.includes('/') || name.includes('\\') || name.includes('..'))
      return null;
    const article = publishedArticle(`${name}.md`, slug);
    return article ? { ...article.summary, content: article.content } : null;
  } catch {
    // Invalid encodings, missing files and malformed article metadata render the 404 page.
    return null;
  }
});
