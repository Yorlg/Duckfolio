import 'server-only';
import { AdminHttpError } from '@/server/http/error';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { RepositoryTarget, GitHubTarget } from '@/server/env';
import { githubRequest } from '@/server/github/client';
import { isSafePhotoPath, isPhotoPath } from '@/features/photos/server/paths';
import {
  getLocalPhotoPath,
  listLocalPhotoEntries,
} from '@/features/photos/server/local';
import {
  createPhotoEntries,
  type PhotoEntry,
} from '@/features/photos/server/entries';
import { PhotoRequestError } from '@/features/photos/server/validation';

import {
  readHead,
  readDirectoryTree,
  commitFiles,
  TreeTooLarge,
  type CommitHead,
} from '@/server/github/trees';

export async function readPhotoTree(target: GitHubTarget, head: CommitHead) {
  try {
    return await readDirectoryTree('photos', target, head);
  } catch (error) {
    if (error instanceof TreeTooLarge)
      throw new AdminHttpError(
        'photoDirectoryTooLarge',
        500,
        'photoDirectoryTooLarge',
      );
    throw error;
  }
}

export async function readGallery(
  target: RepositoryTarget,
): Promise<{ entries: PhotoEntry[]; head?: CommitHead }> {
  if (target.mode === 'local')
    return { entries: await listLocalPhotoEntries(true) };
  const head = await readHead(target);
  const files = (await readPhotoTree(target, head)).filter(
    (entry) =>
      entry.type === 'blob' && ['100644', '100755'].includes(entry.mode),
  );
  const byPath = new Map(files.map((file) => [file.path, file]));
  const entries = await createPhotoEntries(
    files.map((file) => file.path),
    async (filePath) => {
      const blob = await githubRequest<{ content: string; encoding: string }>(
        target,
        `/git/blobs/${byPath.get(filePath)!.sha}`,
      );
      return Buffer.from(blob.content, 'base64').toString('utf8');
    },
    true,
  );
  return { entries, head };
}

export async function writePhotoFiles(
  target: RepositoryTarget,
  files: Map<string, string | Buffer>,
  message: string,
  head?: CommitHead,
) {
  for (const filePath of files.keys()) {
    if (
      !isSafePhotoPath(filePath) ||
      (!isPhotoPath(filePath) && !filePath.endsWith('.json'))
    ) {
      throw new PhotoRequestError('invalidPhotoPath');
    }
  }
  if (target.mode === 'local') {
    const photosDirectory = getLocalPhotoPath();
    for (const [filePath, content] of files) {
      const destination = getLocalPhotoPath(filePath);
      await fs.mkdir(path.dirname(destination), { recursive: true });
      const [root, parent] = await Promise.all([
        fs.realpath(photosDirectory),
        fs.realpath(path.dirname(destination)),
      ]);
      if (parent !== root && !parent.startsWith(`${root}${path.sep}`)) {
        throw new PhotoRequestError('invalidPhotoPath');
      }
      const temporary = `${destination}.${crypto.randomUUID()}.tmp`;
      try {
        await fs.writeFile(temporary, content);
        await fs.rename(temporary, destination);
      } finally {
        await fs.unlink(temporary).catch((error) => {
          if (error.code !== 'ENOENT') throw error;
        });
      }
    }
    return { mode: 'local', path: 'photos/' };
  }

  if (!files.size)
    return { mode: 'github', path: 'photos/', repo: target.repo };
  const base = head ?? (await readHead(target));

  const commitUrl = await commitFiles(target, base, 'photos', files, message);
  return { mode: 'github', path: 'photos/', repo: target.repo, commitUrl };
}
