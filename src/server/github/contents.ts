import 'server-only';
import type { GitHubTarget } from '@/server/env';
import { githubRequest } from '@/server/github/client';
import { assertAllowedPath } from '@/server/storage/paths';
import type {
  FileWrite,
  FileChange,
  WriteFileResult,
} from '@/server/storage/types';

export interface GitHubContentItem {
  content?: string;
  encoding?: string;
  name: string;
  path: string;
  sha?: string;
  size?: number;
  type: string;
  updated_at?: string;
}

export function decodeGitHubContent(content?: string) {
  return Buffer.from(content?.replace(/\n/g, '') || '', 'base64').toString(
    'utf8',
  );
}

export async function writeGitHubFile(
  target: GitHubTarget,
  { content, filePath, message }: FileWrite,
): Promise<WriteFileResult> {
  assertAllowedPath(filePath);

  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const existing = await githubRequest<{ sha?: string } | null>(
    target,
    `/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
    { allowNotFound: true },
  );

  const result = await githubRequest<{
    commit?: {
      html_url?: string;
    };
  }>(target, `/contents/${encodedPath}`, {
    body: JSON.stringify({
      branch: target.branch,
      content: (typeof content === 'string'
        ? Buffer.from(content)
        : content
      ).toString('base64'),
      message,
      sha: existing?.sha,
    }),
    method: 'PUT',
  });

  return {
    branch: target.branch,
    commitUrl: result.commit?.html_url,
    mode: 'github',
    path: filePath,
    repo: target.repo,
  };
}

export async function deleteGitHubFile(
  target: GitHubTarget,
  { filePath, message }: FileChange,
): Promise<WriteFileResult> {
  assertAllowedPath(filePath);

  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const existing = await githubRequest<GitHubContentItem | null>(
    target,
    `/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
    { allowNotFound: true },
  );

  if (!existing?.sha) {
    throw new Error('文章不存在。');
  }

  const result = await githubRequest<{
    commit?: {
      html_url?: string;
    };
  }>(target, `/contents/${encodedPath}`, {
    body: JSON.stringify({
      branch: target.branch,
      message,
      sha: existing.sha,
    }),
    method: 'DELETE',
  });

  return {
    branch: target.branch,
    commitUrl: result.commit?.html_url,
    mode: 'github',
    path: filePath,
    repo: target.repo,
  };
}

export async function readGitHubTextFile(
  target: GitHubTarget,
  filePath: string,
): Promise<string | null> {
  assertAllowedPath(filePath);

  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const file = await githubRequest<GitHubContentItem | null>(
    target,
    `/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
    { allowNotFound: true },
  );

  if (!file?.content) {
    return null;
  }

  return decodeGitHubContent(file.content);
}
