import 'server-only';
import { adminHandler } from '@/server/http/admin';
import { listRepositoryPhotos, saveRepositoryPhotos } from './gallery';
import { importRepositoryPhoto, uploadRepositoryPhoto } from './upload';
import { PhotoRequestError } from './validation';

function photoHandler(handle: (request: Request) => Promise<Response>) {
  return adminHandler('photoOperationFailed', handle, {
    malformedJsonStatus: 400,
  });
}

export const handleListPhotos = photoHandler(async () => {
  return Response.json({ photos: await listRepositoryPhotos() });
});

export const handleUploadPhoto = photoHandler(async (request) => {
  if (request.headers.get('content-type')?.includes('application/json')) {
    const body = await request.json();
    return Response.json(
      await importRepositoryPhoto(body?.mediaPath, body?.timestamp),
    );
  }
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File))
    throw new PhotoRequestError('selectAFileToUpload');
  return Response.json(
    await uploadRepositoryPhoto(file, form.get('timestamp') ?? undefined),
  );
});

export const handleSavePhotos = photoHandler(async (request) => {
  const body = await request.json();
  return Response.json({ result: await saveRepositoryPhotos(body?.photos) });
});
