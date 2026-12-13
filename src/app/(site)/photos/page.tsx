import type { Metadata } from 'next';
import { Photos } from '@/features/photos/components/Photos';
import { getConfig } from '@/features/settings/server/config';
import { getPhotos } from '@/features/photos/server/queries';

// Read the saved album on each visit, including local admin edits.
export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  return { title: `Photos · ${getConfig().profile.name}` };
}

export default async function PhotosPage() {
  return <Photos photos={await getPhotos()} />;
}
