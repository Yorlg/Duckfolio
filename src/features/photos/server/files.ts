import 'server-only';
import { getRepositoryTarget, type GitHubTarget } from '@/server/env';
import { AdminHttpError } from '@/server/http/error';
import { isPhotoPath } from '@/features/photos/server/paths';
import { readLocalPhoto } from '@/features/photos/server/local';
export { photoContentType } from './paths';

export async function readRepositoryPhoto(
  filePath: string,
): Promise<Buffer | null> {
  if (!isPhotoPath(filePath)) return null;
  const local = await readLocalPhoto(filePath);
  if (local) return local;
  const target = getRepositoryTarget();
  if (target.mode === 'local') return null;
  return readGitHubImage(target, `photos/${filePath}`);
}

export async function readGitHubImage(
  target: GitHubTarget,
  repositoryPath: string,
): Promise<Buffer | null> {
  // Raw responses support images larger than the Contents API's inline base64 limit.
  const encodedPath = repositoryPath
    .split('/')
    .map(encodeURIComponent)
    .join('/');
  const response = await fetch(
    `https://api.github.com/repos/${target.repo}/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
    {
      headers: {
        Accept: 'application/vnd.github.raw+json',
        Authorization: `Bearer ${target.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
      cache: 'no-store',
    },
  );
  if (response.status === 404) return null;
  if (!response.ok)
    throw new AdminHttpError('photoReadFailed', 500, 'photoReadFailed');
  return Buffer.from(await response.arrayBuffer());
}
