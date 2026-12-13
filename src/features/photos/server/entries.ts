import 'server-only';
import { AdminHttpError } from '@/server/http/error';
import type { AdminPhoto } from '@/features/photos/types';
import { isPhotoPath, photoMetadataPath } from '@/features/photos/server/paths';

const photoNameCollator = new Intl.Collator('en', { numeric: true });

export interface PhotoEntry {
  photo: AdminPhoto;
  metadataPath: string;
  metadata: Record<string, unknown>;
}

export function createPhoto(
  id: string,
  metadata: Record<string, unknown>,
): AdminPhoto {
  return {
    id,
    src: `/photos/${id.split('/').map(encodeURIComponent).join('/')}`,
    alt:
      typeof metadata.alt === 'string'
        ? metadata.alt
        : typeof metadata.text === 'string'
          ? metadata.text
          : '',
    hidden: metadata.hidden === true,
  };
}

export async function createPhotoEntries(
  files: string[],
  readMetadata: (filePath: string) => Promise<string>,
  strict = false,
): Promise<PhotoEntry[]> {
  const fileSet = new Set(files);
  const images = files.filter(isPhotoPath);
  const entries: PhotoEntry[] = [];

  // Bound concurrent reads, including GitHub metadata requests.
  for (let start = 0; start < images.length; start += 12) {
    entries.push(
      ...(await Promise.all(
        images.slice(start, start + 12).map(async (id) => {
          // An extension-specific sidecar also supports lake.jpg and lake.png together.
          const metadataPath = fileSet.has(`${id}.json`)
            ? `${id}.json`
            : photoMetadataPath(id);
          let metadata: Record<string, unknown> = {};
          if (fileSet.has(metadataPath)) {
            const source = await readMetadata(metadataPath);
            try {
              const parsed: unknown = JSON.parse(source);
              if (
                !parsed ||
                typeof parsed !== 'object' ||
                Array.isArray(parsed)
              ) {
                throw new Error('Invalid photo metadata');
              }
              metadata = parsed as Record<string, unknown>;
            } catch {
              if (strict)
                throw new AdminHttpError(
                  'photoMetadataInvalid',
                  500,
                  'photoMetadataInvalid',
                );
              console.warn(
                `Ignoring invalid photo metadata: photos/${metadataPath}`,
              );
            }
          }
          return { photo: createPhoto(id, metadata), metadataPath, metadata };
        }),
      )),
    );
  }

  return entries.sort((a, b) => {
    const order = (entry: PhotoEntry) =>
      typeof entry.metadata.order === 'number' &&
      Number.isFinite(entry.metadata.order)
        ? entry.metadata.order
        : Infinity;
    return (
      order(a) - order(b) || photoNameCollator.compare(b.photo.id, a.photo.id)
    );
  });
}
