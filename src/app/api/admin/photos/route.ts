import {
  handleListPhotos,
  handleUploadPhoto,
  handleSavePhotos,
} from '@/features/photos/server/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = handleListPhotos;
export const POST = handleUploadPhoto;
export const PUT = handleSavePhotos;
