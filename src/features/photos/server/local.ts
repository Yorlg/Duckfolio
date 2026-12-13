import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { isPhotoPath, isSafePhotoPath } from '@/features/photos/server/paths';
import {
  createPhotoEntries,
  type PhotoEntry,
} from '@/features/photos/server/entries';

export function getLocalPhotoPath(relativePath = '') {
  return path.join(process.cwd(), 'photos', relativePath);
}

export async function listLocalPhotoEntries(
  strict = false,
): Promise<PhotoEntry[]> {
  const files: string[] = [];
  async function walk(relativePath: string) {
    const entries = await fs
      .readdir(getLocalPhotoPath(relativePath), { withFileTypes: true })
      .catch((error) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });
    for (const entry of entries) {
      const name = relativePath ? `${relativePath}/${entry.name}` : entry.name;
      if (!isSafePhotoPath(name)) continue;
      if (entry.isDirectory()) await walk(name);
      else if (entry.isFile()) files.push(name);
    }
  }
  await walk('');
  return createPhotoEntries(
    files,
    (filePath) => fs.readFile(getLocalPhotoPath(filePath), 'utf8'),
    strict,
  );
}

export async function readLocalPhoto(filePath: string): Promise<Buffer | null> {
  if (!isPhotoPath(filePath)) return null;
  return readContainedPhoto(
    fs.realpath(getLocalPhotoPath()),
    fs.realpath(getLocalPhotoPath(filePath)),
  );
}

// Resolve paths at each call site so only the import route traces media files.
export async function readContainedPhoto(
  realDirectory: Promise<string>,
  realFile: Promise<string>,
): Promise<Buffer | null> {
  try {
    const [root, resolved] = await Promise.all([realDirectory, realFile]);
    if (!resolved.startsWith(`${root}${path.sep}`)) return null;
    return await fs.readFile(resolved);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}
