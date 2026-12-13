'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/common/Field';
import { adminErrorKey, readAdminResponse } from '@/lib/admin-api';
import type { ProfileConfig } from '@/features/settings/types';
import { extractAvatarTheme } from '@/lib/extract-avatar-theme';

export function SiteImageUpload({
  adminToken,
  setProfile,
}: {
  adminToken: string;
  setProfile: (profile: Partial<ProfileConfig['profile']>) => void;
}) {
  const { t } = useTranslation('admin');

  const [uploadingImage, setUploadingImage] = useState<
    'avatar' | 'logo' | null
  >(null);
  const [imageVersion, setImageVersion] = useState(0);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const uploadSiteImage = async (kind: 'avatar' | 'logo', file: File) => {
    if (!adminToken) return;

    setUploadingImage(kind);
    try {
      const formData = new FormData();
      const objectUrl =
        kind === 'avatar' ? URL.createObjectURL(file) : undefined;
      let theme;
      try {
        if (objectUrl)
          theme = await extractAvatarTheme(objectUrl, '/avatar.png');
      } finally {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
      formData.append('kind', kind);
      formData.append('file', file);
      const response = await fetch('/api/admin/site-image', {
        body: formData,
        headers: { 'x-admin-token': adminToken },
        method: 'POST',
      });
      await readAdminResponse(response, t('failedToUploadSiteImage'));
      if (kind === 'avatar') {
        setProfile({ avatar: '/avatar.png', theme });
      }
      setImageVersion(Date.now());
      toast.success(
        kind === 'avatar' ? t('avatarSavedHint') : t('logoReplaced'),
      );
    } catch (error) {
      toast.error(t(adminErrorKey(error, 'failedToUploadSiteImage')));
    } finally {
      setUploadingImage(null);
      const input =
        kind === 'avatar' ? avatarInputRef.current : logoInputRef.current;
      if (input) input.value = '';
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(['avatar', 'logo'] as const).map((kind) => (
        <Field
          key={kind}
          label={kind === 'avatar' ? t('uploadAvatarPNG') : t('uploadLogoPNG')}
        >
          <div className="flex items-center gap-3">
            <Image
              width={48}
              height={48}
              alt={kind === 'avatar' ? t('currentAvatar') : t('currentLogo')}
              className="size-12 rounded-md object-contain"
              src={'/' + kind + '.png?v=' + imageVersion}
            />
            <Button
              disabled={uploadingImage !== null}
              type="button"
              variant="outline"
              onClick={() =>
                (kind === 'avatar'
                  ? avatarInputRef
                  : logoInputRef
                ).current?.click()
              }
            >
              {uploadingImage === kind ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} />
              )}
              {kind === 'avatar' ? t('replaceAvatar') : t('replaceLogo')}
            </Button>
            <input
              ref={kind === 'avatar' ? avatarInputRef : logoInputRef}
              accept="image/png"
              className="hidden"
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadSiteImage(kind, file);
              }}
            />
          </div>
        </Field>
      ))}
    </div>
  );
}
