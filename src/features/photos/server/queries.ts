import 'server-only';
import type { Photo } from '@/features/photos/types';
import { listLocalPhotoEntries } from '@/features/photos/server/local';

export async function getPhotos(): Promise<Photo[]> {
  return (await listLocalPhotoEntries())
    .filter((entry) => !entry.photo.hidden)
    .map((entry) => entry.photo);
}
