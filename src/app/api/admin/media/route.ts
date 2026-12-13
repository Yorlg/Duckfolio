import {
  handleListMedia,
  handleUploadMedia,
  handleDeleteMedia,
} from '@/features/media/server/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export const GET = handleListMedia;
export const POST = handleUploadMedia;
export const DELETE = handleDeleteMedia;
