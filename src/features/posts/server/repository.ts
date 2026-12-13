import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { AdminPostSummary, AdminPostDetail } from '@/features/posts/types';
import type { WriteFileResult } from '@/server/storage/types';
import { normalizePostSlug } from '@/features/posts/utils';
import { getRepositoryTarget, type GitHubTarget } from '@/server/env';
import { getLocalPostReadPath } from '@/server/storage/paths';
import { writeRepositoryFile } from '@/server/storage/repository';
import { githubRequest } from '@/server/github/client';
import {
  deleteGitHubFile,
  readGitHubTextFile,
  decodeGitHubContent,
  type GitHubContentItem,
} from '@/server/github/contents';
import {
  createPostMarkdown,
  parsePostSummary,
  parsePostDetail,
  sortPosts,
  isPostFileName,
} from '@/features/posts/server/article';

export async function listRepositoryPosts(): Promise<AdminPostSummary[]> {
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    return listGitHubPosts(target);
  }

  return listLocalPosts();
}

export async function readRepositoryPost(
  slug: string,
): Promise<AdminPostDetail | null> {
  const normalizedSlug = normalizePostSlug(slug);

  if (!normalizedSlug) {
    return null;
  }

  const filePath = `posts/${normalizedSlug}.md`;
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    const content = await readGitHubTextFile(target, filePath);

    return content === null ? null : parsePostDetail(filePath, content);
  }

  return readLocalPost(filePath);
}

export async function deleteRepositoryPost(
  slug: string,
  target = getRepositoryTarget(),
): Promise<WriteFileResult> {
  const normalizedSlug = normalizePostSlug(slug);

  if (!normalizedSlug) {
    throw new Error('请输入有效的文章路径。');
  }

  const filePath = `posts/${normalizedSlug}.md`;

  if (target.mode === 'github') {
    return deleteGitHubFile(target, {
      filePath,
      message: `chore: delete post "${normalizedSlug}"`,
    });
  }

  throw new Error(
    '未配置 GitHub 写入，已阻止在本地 main 工作区删除 posts 文件。',
  );
}

export async function updateRepositoryPostDraft(
  slug: string,
  draft: boolean,
): Promise<WriteFileResult> {
  const post = await readRepositoryPost(slug);

  if (!post) {
    throw new Error('文章不存在。');
  }

  return writeRepositoryFile({
    content: createPostMarkdown({
      content: post.content,
      date: post.date || new Date().toISOString(),
      description: post.description,
      draft,
      tags: post.tags,
      title: post.title,
    }),
    filePath: post.path,
    message: draft
      ? `chore: hide post "${post.title}"`
      : `chore: publish post "${post.title}"`,
  });
}

async function readLocalPost(
  filePath: string,
): Promise<AdminPostDetail | null> {
  try {
    const absolutePath = getLocalPostReadPath(filePath);
    const content = await fs.readFile(absolutePath, 'utf8');

    return parsePostDetail(filePath, content);
  } catch {
    return null;
  }
}

async function listLocalPosts(): Promise<AdminPostSummary[]> {
  const postsDirectory = path.join(process.cwd(), 'posts');

  try {
    const fileNames = await fs.readdir(postsDirectory);
    const posts = await Promise.all(
      fileNames
        .filter((fileName) => isPostFileName(fileName))
        .map(async (fileName) => {
          const filePath = path.join(postsDirectory, fileName);
          const content = await fs.readFile(filePath, 'utf8');

          return parsePostSummary(`posts/${fileName}`, content);
        }),
    );

    return sortPosts(posts);
  } catch {
    return [];
  }
}

async function listGitHubPosts(
  target: GitHubTarget,
): Promise<AdminPostSummary[]> {
  const items = await githubRequest<GitHubContentItem[] | null>(
    target,
    `/contents/posts?ref=${encodeURIComponent(target.branch)}`,
    { allowNotFound: true },
  );

  if (!Array.isArray(items)) {
    return [];
  }

  const markdownFiles = items.filter(
    (item) => item.type === 'file' && isPostFileName(item.name),
  );

  const postResults = await Promise.allSettled(
    markdownFiles.map(async (item) => {
      const encodedPath = item.path
        .split('/')
        .map(encodeURIComponent)
        .join('/');
      const file = await githubRequest<GitHubContentItem>(
        target,
        `/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
      );

      return parsePostSummary(
        file.path,
        decodeGitHubContent(file.content),
        file.updated_at,
      );
    }),
  );

  return sortPosts(
    postResults
      .filter(
        (result): result is PromiseFulfilledResult<AdminPostSummary> =>
          result.status === 'fulfilled',
      )
      .map((result) => result.value),
  );
}
