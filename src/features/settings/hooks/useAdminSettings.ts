'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProfileConfig } from '@/features/settings/types';
import { adminErrorKey, readAdminResponse } from '@/lib/admin-api';
import { notify } from '@/lib/admin-notify';
import { extractAvatarTheme } from '@/lib/extract-avatar-theme';
import { validAvatarTheme } from '@/lib/avatar-theme';
import { DEFAULT_HOMEPAGE_STYLE } from '../homepage-styles';

const emptyConfig: ProfileConfig = {
  profile: {
    avatar: '/avatar.png',
    bio: '',
    name: '',
    style: DEFAULT_HOMEPAGE_STYLE,
    theme: undefined,
  },
  projectSections: [],
  socialLinks: [],
  websiteLinks: [],
};

export function useAdminSettings(adminToken: string) {
  const { t } = useTranslation('admin');

  const [config, setConfig] = useState<ProfileConfig>(emptyConfig);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const saveConfig = async () => {
    setIsSavingConfig(true);

    try {
      const theme = config.profile.avatar
        ? validAvatarTheme(config.profile.theme, config.profile.avatar)
          ? config.profile.theme
          : await extractAvatarTheme(config.profile.avatar)
        : undefined;
      const preparedConfig: ProfileConfig = {
        ...config,
        profile: { ...config.profile, theme },
      };
      const response = await fetch('/api/admin/config', {
        body: JSON.stringify(preparedConfig),
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken,
        },
        method: 'POST',
      });
      const data = await readAdminResponse<{
        result?: {
          mode?: string;
          path?: string;
          repo?: string;
        };
      }>(response, t('failedToSaveConfiguration'));
      // Keep edits made while this save was in flight.
      setConfig((current) => (current === config ? preparedConfig : current));

      notify(
        data.result
          ? data.result.mode === 'github'
            ? t('configurationPushedToRepoPath', {
                path: data.result.path ?? '',
                repo: data.result.repo ?? '',
              })
            : t('configurationWrittenToPath', { path: data.result.path ?? '' })
          : t('configurationSaved'),
        'success',
      );
    } catch (error) {
      notify(t(adminErrorKey(error, 'failedToSaveConfiguration')), 'error');
    } finally {
      setIsSavingConfig(false);
    }
  };

  return { config, setConfig, isSavingConfig, saveConfig };
}
