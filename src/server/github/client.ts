import 'server-only';
import type { GitHubTarget } from '@/server/env';

export class GitHubRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function githubRequest<T>(
  target: GitHubTarget,
  endpoint: string,
  options: RequestInit & { allowNotFound?: boolean } = {},
): Promise<T> {
  const response = await fetch(
    `https://api.github.com/repos/${target.repo}${endpoint}`,
    {
      ...options,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${target.token}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...options.headers,
      },
    },
  );

  if (options.allowNotFound && response.status === 404) {
    return null as T;
  }

  const responseText = await response.text();
  const data = responseText ? JSON.parse(responseText) : {};

  if (!response.ok) {
    throw new GitHubRequestError(
      data.message || 'GitHub 写入失败。',
      response.status,
    );
  }

  return data as T;
}
