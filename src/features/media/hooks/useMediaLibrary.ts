'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { MediaFileSummary } from '@/features/media/types';
import { adminErrorKey } from '@/lib/admin-api';
import {
  fetchMediaFiles,
  uploadMediaFile,
  deleteMediaFile,
} from '@/features/media/media-api';
import { adminMessageKeys } from '@/lib/admin-message-keys';

export function useMediaLibrary(adminToken: string) {
  const { t } = useTranslation('admin');
  const [files, setFiles] = useState<MediaFileSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFiles = () => {
    setIsLoading(true);
    setRevision((value) => value + 1);
  };

  const reportLoadError = useEffectEvent((error: unknown) => {
    toast.error(t(adminErrorKey(error, 'failedToLoadMediaList')));
  });

  useEffect(() => {
    if (!adminToken) return;
    const controller = new AbortController();
    const { signal } = controller;
    fetchMediaFiles(adminToken, 'failedToLoadMediaList', signal)
      .then((data) => {
        if (!signal.aborted) setFiles(data);
      })
      .catch((error) => {
        if (!signal.aborted) reportLoadError(error);
      })
      .finally(() => {
        if (!signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [adminToken, revision]);

  const handleUpload = async (fileList: FileList) => {
    if (!adminToken || fileList.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of fileList) {
        await uploadMediaFile(
          adminToken,
          file,
          t('failedToUploadName', { name: file.name }),
        );
      }

      toast.success(t('filesUploadedSuccessfully'));
      loadFiles();
    } catch (error) {
      toast.error(t(adminErrorKey(error, 'failedToUploadFiles')));
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (mediaPath: string) => {
    if (!adminToken) return;

    if (!window.confirm(t('confirmDeleteMedia', { path: mediaPath }))) {
      return;
    }

    setDeletingPath(mediaPath);

    try {
      const data = await deleteMediaFile(
        adminToken,
        mediaPath,
        t('failedToDeleteMediaFile'),
      );

      setFiles((current) => current.filter((file) => file.path !== mediaPath));
      toast.success(
        data.message
          ? t(adminMessageKeys[data.message] ?? data.message)
          : t('mediaFileDeleted'),
      );
    } catch (error) {
      toast.error(t(adminErrorKey(error, 'failedToDeleteMediaFile')));
    } finally {
      setDeletingPath(null);
    }
  };

  const copyUrl = (url: string) => {
    void navigator.clipboard.writeText(url);
    toast.success(t('linkCopied'));
  };

  return {
    files,
    isLoading,
    isUploading,
    deletingPath,
    fileInputRef,
    loadFiles,
    handleUpload,
    handleDelete,
    copyUrl,
  };
}
