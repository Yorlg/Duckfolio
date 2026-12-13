import 'server-only';
import type { GitHubTarget } from '@/server/env';
import { githubRequest, GitHubRequestError } from './client';

export interface CommitHead {
  sha: string;
  tree: { sha: string };
}

interface TreeItem {
  path: string;
  type: string;
  mode: string;
  sha: string;
}

interface GitTree {
  tree: TreeItem[];
  truncated: boolean;
}

export class BranchConflict extends Error {}

export async function readHead(target: GitHubTarget): Promise<CommitHead> {
  const ref = await githubRequest<{ object: { sha: string } }>(
    target,
    `/git/ref/heads/${encodeURIComponent(target.branch)}`,
    { cache: 'no-store' },
  );
  return githubRequest<CommitHead>(target, `/git/commits/${ref.object.sha}`, {
    cache: 'no-store',
  });
}

async function readTree(
  target: GitHubTarget,
  sha: string,
): Promise<TreeItem[]> {
  const recursive = await githubRequest<GitTree>(
    target,
    `/git/trees/${sha}?recursive=1`,
  );
  if (!recursive.truncated) return recursive.tree;

  // Large directories can exceed the recursive tree response size.
  const tree = await githubRequest<GitTree>(target, `/git/trees/${sha}`);
  if (tree.truncated) throw new TreeTooLarge();
  const items: TreeItem[] = [];
  for (const entry of tree.tree) {
    if (entry.type === 'tree') {
      items.push(
        ...(await readTree(target, entry.sha)).map((child) => ({
          ...child,
          path: `${entry.path}/${child.path}`,
        })),
      );
    } else items.push(entry);
  }
  return items;
}

export async function readDirectoryTree(
  name: string,
  target: GitHubTarget,
  head: CommitHead,
): Promise<TreeItem[]> {
  const root = await githubRequest<GitTree>(
    target,
    `/git/trees/${head.tree.sha}`,
  );
  if (root.truncated) throw new TreeTooLarge();
  const directory = root.tree.find(
    (entry) => entry.path === name && entry.type === 'tree',
  );
  return directory ? readTree(target, directory.sha) : [];
}

export class TreeTooLarge extends Error {}

export async function commitFiles(
  target: GitHubTarget,
  base: CommitHead,
  directory: string,
  files: ReadonlyMap<string, string | Buffer>,
  message: string,
) {
  const tree: {
    path: string;
    mode: string;
    type: string;
    content?: string;
    sha?: string;
  }[] = [];
  for (const [filePath, content] of files) {
    const entry = {
      path: `${directory}/${filePath}`,
      mode: '100644',
      type: 'blob',
    };
    if (typeof content === 'string') tree.push({ ...entry, content });
    else {
      const blob = await githubRequest<{ sha: string }>(target, '/git/blobs', {
        method: 'POST',
        body: JSON.stringify({
          content: content.toString('base64'),
          encoding: 'base64',
        }),
      });
      tree.push({ ...entry, sha: blob.sha });
    }
  }
  const nextTree = await githubRequest<{ sha: string }>(target, '/git/trees', {
    method: 'POST',
    body: JSON.stringify({ base_tree: base.tree.sha, tree }),
  });
  const commit = await githubRequest<{ sha: string; html_url: string }>(
    target,
    '/git/commits',
    {
      method: 'POST',
      body: JSON.stringify({
        message,
        tree: nextTree.sha,
        parents: [base.sha],
      }),
    },
  );
  // Publish the whole tree together, without overwriting concurrent commits.
  try {
    await githubRequest(
      target,
      `/git/refs/heads/${encodeURIComponent(target.branch)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ sha: commit.sha, force: false }),
      },
    );
  } catch (error) {
    if (
      error instanceof GitHubRequestError &&
      [409, 422].includes(error.status)
    ) {
      throw new BranchConflict(error.message);
    }
    throw error;
  }

  return commit.html_url;
}
