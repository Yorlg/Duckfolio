import 'server-only';
import { getRepositoryTarget } from '@/server/env';
import { writeGitHubFile } from '@/server/github/contents';
import { writeLocalFile } from '@/server/storage/local';
import type { FileWrite, WriteFileResult } from '@/server/storage/types';

export async function writeRepositoryFile(
  options: FileWrite,
): Promise<WriteFileResult> {
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    return writeGitHubFile(target, options);
  }

  return writeLocalFile(options);
}
