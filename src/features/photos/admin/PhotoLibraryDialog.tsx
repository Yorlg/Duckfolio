'use client';

import { Check, Loader2 } from 'lucide-react';
import { PhotoImage } from '@/features/photos/components/PhotoImage';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { usePhotoManager } from '@/features/photos/hooks/usePhotoManager';

export function PhotoLibraryDialog({
  libraryOpen,
  setLibraryOpen,
  loadingLibrary,
  libraryFiles,
  importedPaths,
  busy,
  importPhoto,
}: Pick<
  ReturnType<typeof usePhotoManager>,
  | 'libraryOpen'
  | 'setLibraryOpen'
  | 'loadingLibrary'
  | 'libraryFiles'
  | 'importedPaths'
  | 'busy'
  | 'importPhoto'
>) {
  const { t } = useTranslation('admin');

  return (
    <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('chooseFromMediaLibrary')}</DialogTitle>
          <DialogDescription>{t('selectPhotosFromLibrary')}</DialogDescription>
        </DialogHeader>
        {loadingLibrary ? (
          <div className="flex justify-center py-16" role="status">
            <Loader2 className="size-5 animate-spin" />
            <span className="sr-only">{t('loading')}</span>
          </div>
        ) : libraryFiles.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {t('noMediaFiles')}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {libraryFiles.map((file) => {
              const selected = importedPaths.includes(file.path);
              return (
                <button
                  key={file.path}
                  type="button"
                  disabled={selected || busy}
                  aria-label={t('addPhotoToGallery', { name: file.name })}
                  aria-pressed={selected}
                  className="relative aspect-square overflow-hidden rounded border border-border bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50"
                  onClick={() => void importPhoto(file)}
                >
                  <PhotoImage
                    src={file.url}
                    alt={file.name}
                    className="size-full object-cover"
                  />
                  {selected && (
                    <span className="absolute top-2 right-2 rounded-full bg-background p-1 text-foreground">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
