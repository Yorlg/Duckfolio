'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { MediaFileSummary } from '@/features/media/types';
import { fetchMediaFiles } from '@/features/media/media-api';
import type { AdminPhoto } from '@/features/photos/types';
import { adminErrorKey, readAdminResponse } from '@/lib/admin-api';

export function usePhotoManager(adminToken: string) {
  const { t } = useTranslation('admin');
  const [photos, onPhotosChange] = useState<AdminPhoto[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importedPaths, setImportedPaths] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryFiles, setLibraryFiles] = useState<MediaFileSummary[]>([]);
  const busy =
    isLoading ||
    Boolean(loadError) ||
    isSaving ||
    importing ||
    uploadProgress !== null;

  const retryLoad = () => {
    setIsLoading(true);
    setLoadError('');
    setReloadCount((count) => count + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/photos', {
      headers: { 'x-admin-token': adminToken },
      signal: controller.signal,
    })
      .then((response) =>
        readAdminResponse<{ photos: AdminPhoto[] }>(
          response,
          'failedToLoadPhotos',
        ),
      )
      .then((data) => {
        if (!controller.signal.aborted) onPhotosChange(data.photos);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setLoadError(
            error instanceof Error ? error.message : 'failedToLoadPhotos',
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [adminToken, reloadCount]);

  const showError = (error: unknown, fallback: string) => {
    toast.error(t(adminErrorKey(error, fallback)));
  };

  const onSave = async () => {
    if (busy) return;
    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/photos', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({
          photos: photos.map(({ id, alt, hidden }) => ({ id, alt, hidden })),
        }),
      });
      const data = await readAdminResponse<{ result: { mode: string } }>(
        response,
        t('failedToSavePhotos'),
      );
      toast.success(
        t(data.result.mode === 'github' ? 'photosSavedGitHub' : 'photosSaved'),
      );
    } catch (error) {
      showError(error, 'failedToSavePhotos');
    } finally {
      setIsSaving(false);
    }
  };

  const uploadPhotos = async (files: FileList) => {
    if (!adminToken || busy || files.length === 0) return;
    const selected = Array.from(files);
    const timestamp = new Date().toISOString();
    let uploaded = 0;

    setUploadProgress({ current: 0, total: selected.length });
    try {
      for (const [index, file] of selected.entries()) {
        setUploadProgress({ current: index + 1, total: selected.length });
        if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) {
          toast.error(t('photoUnsupportedType', { name: file.name }));
          continue;
        }
        if (file.size > 50 * 1024 * 1024) {
          toast.error(t('photoTooLarge', { name: file.name }));
          continue;
        }

        try {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('timestamp', timestamp);
          const response = await fetch('/api/admin/photos', {
            method: 'POST',
            headers: { 'x-admin-token': adminToken },
            body: formData,
          });
          const data = await readAdminResponse<{ photo: AdminPhoto }>(
            response,
            t('failedToUploadName', { name: file.name }),
          );
          // Commit each success to the draft so a later failure cannot discard it.
          onPhotosChange((current) => [data.photo, ...current]);
          uploaded++;
        } catch (error) {
          showError(error, 'failedToUploadFiles');
        }
      }
      if (uploaded > 0) toast.success(t('photosUploaded', { count: uploaded }));
    } finally {
      setUploadProgress(null);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    try {
      const files = await fetchMediaFiles(
        adminToken,
        t('failedToLoadMediaList'),
      );
      setLibraryFiles(
        files.filter((file) =>
          /^image\/(jpeg|png|webp|avif|gif)$/.test(file.type),
        ),
      );
    } catch (error) {
      showError(error, 'failedToLoadMediaList');
    } finally {
      setLoadingLibrary(false);
    }
  };

  const movePhoto = (index: number, direction: number) => {
    onPhotosChange((current) => {
      const next = [...current];
      const destination = index + direction;
      if (destination < 0 || destination >= next.length) return current;
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  };

  const importPhoto = async (file: MediaFileSummary) => {
    if (busy) return;
    setImporting(true);
    try {
      const response = await fetch('/api/admin/photos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        body: JSON.stringify({ mediaPath: file.path }),
      });
      const data = await readAdminResponse<{ photo: AdminPhoto }>(
        response,
        t('photoOperationFailed'),
      );
      onPhotosChange((current) => [data.photo, ...current]);
      setImportedPaths((current) => [...current, file.path]);
      toast.success(t('photosUploaded', { count: 1 }));
    } catch (error) {
      showError(error, 'photoOperationFailed');
    } finally {
      setImporting(false);
    }
  };

  return {
    photos,
    onPhotosChange,
    isSaving,
    isLoading,
    loadError,
    retryLoad,
    importedPaths,
    fileInput,
    uploadProgress,
    libraryOpen,
    setLibraryOpen,
    loadingLibrary,
    libraryFiles,
    busy,
    onSave,
    uploadPhotos,
    openLibrary,
    movePhoto,
    importPhoto,
  };
}
