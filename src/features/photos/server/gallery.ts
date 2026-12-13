import 'server-only';
import type { AdminPhoto } from '@/features/photos/types';
import { getRepositoryTarget } from '@/server/env';
import { readGallery, writePhotoFiles } from '@/features/photos/server/storage';
import {
  PhotoRequestError,
  parsePhotoEdits,
} from '@/features/photos/server/validation';

export async function listRepositoryPhotos(): Promise<AdminPhoto[]> {
  return (await readGallery(getRepositoryTarget())).entries.map(
    (entry) => entry.photo,
  );
}

export async function saveRepositoryPhotos(input: unknown) {
  const edits = parsePhotoEdits(input);
  const target = getRepositoryTarget();
  const { entries, head } = await readGallery(target);
  const byId = new Map(entries.map((entry) => [entry.photo.id, entry]));
  const sidecarCounts = new Map<string, number>();
  entries.forEach((entry) =>
    sidecarCounts.set(
      entry.metadataPath,
      (sidecarCounts.get(entry.metadataPath) ?? 0) + 1,
    ),
  );
  const files = new Map<string, string>();
  edits.forEach((edit, order) => {
    const entry = byId.get(edit.id);
    if (!entry) throw new PhotoRequestError('photoNotFound');
    const metadata = {
      ...entry.metadata,
      alt: edit.alt,
      hidden: edit.hidden,
      order,
    };
    if (JSON.stringify(metadata) === JSON.stringify(entry.metadata)) return;
    const metadataPath =
      sidecarCounts.get(entry.metadataPath)! > 1
        ? `${edit.id}.json`
        : entry.metadataPath;
    files.set(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
  });
  return writePhotoFiles(
    target,
    files,
    'chore: update photo descriptions and order',
    head,
  );
}
