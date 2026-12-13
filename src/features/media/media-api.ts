import type { MediaFileSummary } from './types';
import { readAdminResponse, getAdminErrorMessage } from '@/lib/admin-api';

export async function fetchMediaFiles(
  adminToken: string,
  fallback: string,
  signal?: AbortSignal,
) {
  const response = await fetch('/api/admin/media', {
    headers: { 'x-admin-token': adminToken },
    signal,
  });
  const data = await readAdminResponse<{ files: MediaFileSummary[] }>(
    response,
    fallback,
  );
  return data.files || [];
}

export async function uploadMediaFile(
  adminToken: string,
  file: File,
  fallback: string,
) {
  const body = new FormData();
  body.append('file', file);
  const response = await fetch('/api/admin/media', {
    body,
    headers: { 'x-admin-token': adminToken },
    method: 'POST',
  });
  if (!response.ok) {
    const error: unknown = await response.json().catch(() => null);
    throw new Error(getAdminErrorMessage(error) || fallback);
  }
  return response;
}

export async function deleteMediaFile(
  adminToken: string,
  path: string,
  fallback: string,
) {
  const response = await fetch(
    `/api/admin/media?path=${encodeURIComponent(path)}`,
    {
      headers: { 'x-admin-token': adminToken },
      method: 'DELETE',
    },
  );
  return readAdminResponse<{ message?: string }>(response, fallback);
}
