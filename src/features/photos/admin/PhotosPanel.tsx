'use client';

import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { PhotoImage } from '@/features/photos/components/PhotoImage';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { adminMessageKeys } from '@/lib/admin-message-keys';
import { usePhotoManager } from '@/features/photos/hooks/usePhotoManager';
import { PhotoLibraryDialog } from './PhotoLibraryDialog';

export function PhotosPanel({ adminToken }: { adminToken: string }) {
  const { t } = useTranslation('admin');
  const {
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
  } = usePhotoManager(adminToken);

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <h2 className="text-lg font-medium">
          {t('photoManagement')}{' '}
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            {photos.length}
          </span>
        </h2>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/photos" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
              {t('viewPhotoGallery')}
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onSave}
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {t('savePhotos')}
          </Button>
        </div>
      </div>
      <p className="text-sm/6 text-muted-foreground">{t('photoSaveHint')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
        >
          {uploadProgress ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          {uploadProgress
            ? t('uploadingPhotos', uploadProgress)
            : t('uploadPhotos')}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={openLibrary}
        >
          <Images className="size-4" />
          {t('chooseFromMediaLibrary')}
        </Button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="hidden"
          onChange={(event) => {
            if (event.target.files) void uploadPhotos(event.target.files);
          }}
        />
      </div>

      {isLoading ? (
        <div
          className="flex justify-center gap-2 py-16 text-sm text-muted-foreground"
          role="status"
        >
          <Loader2 className="size-4 animate-spin" />
          {t('loading')}
        </div>
      ) : loadError ? (
        <div className="grid justify-items-center gap-3 py-12" role="alert">
          <p className="text-sm text-destructive">
            {t(adminMessageKeys[loadError] ?? loadError)}
          </p>
          <Button variant="outline" onClick={retryLoad}>
            {t('retryLoadPhotos')}
          </Button>
        </div>
      ) : photos.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
          <Images className="size-7 opacity-50" aria-hidden="true" />
          <p className="text-sm">{t('noGalleryPhotos')}</p>
        </div>
      ) : (
        <ol className="grid gap-3">
          {photos.map((photo, index) => (
            <li
              key={`${photo.id}-${photo.src}`}
              className="flex flex-col gap-4 rounded-lg border border-border p-3 sm:flex-row sm:items-center"
            >
              <div className="h-36 w-full shrink-0 overflow-hidden rounded bg-muted/40 sm:size-28">
                <PhotoImage
                  src={photo.src}
                  alt={photo.alt || t('photoDescription')}
                  className="size-full object-contain"
                />
              </div>
              <div className="grid min-w-0 flex-1 gap-2">
                <label className="grid gap-2 text-sm text-muted-foreground">
                  {t('photoDescription')}
                  <input
                    className="admin-input"
                    value={photo.alt}
                    placeholder={t('photoDescriptionPlaceholder')}
                    disabled={busy}
                    onChange={(event) => {
                      const alt = event.target.value;
                      onPhotosChange((current) =>
                        current.map((item, i) =>
                          i === index ? { ...item, alt } : item,
                        ),
                      );
                    }}
                  />
                </label>
                <p
                  className="truncate text-xs text-muted-foreground/70"
                  title={photo.src}
                >
                  {photo.src}
                </p>
                {photo.hidden && (
                  <p className="text-xs text-muted-foreground">
                    {t('photoHidden')}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className="mr-2 text-xs text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={busy || index === 0}
                  onClick={() => movePhoto(index, -1)}
                  aria-label={t('movePhotoEarlier')}
                  title={t('movePhotoEarlier')}
                >
                  <ArrowUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={busy || index === photos.length - 1}
                  onClick={() => movePhoto(index, 1)}
                  aria-label={t('movePhotoLater')}
                  title={t('movePhotoLater')}
                >
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={busy}
                  className="text-muted-foreground"
                  onClick={() =>
                    onPhotosChange((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, hidden: !item.hidden } : item,
                      ),
                    )
                  }
                  aria-label={t(photo.hidden ? 'showPhoto' : 'hidePhoto')}
                  title={t(photo.hidden ? 'showPhoto' : 'hidePhoto')}
                >
                  {photo.hidden ? (
                    <Eye className="size-4" />
                  ) : (
                    <EyeOff className="size-4" />
                  )}
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <PhotoLibraryDialog
        libraryOpen={libraryOpen}
        setLibraryOpen={setLibraryOpen}
        loadingLibrary={loadingLibrary}
        libraryFiles={libraryFiles}
        importedPaths={importedPaths}
        busy={busy}
        importPhoto={importPhoto}
      />
    </section>
  );
}
