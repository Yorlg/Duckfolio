'use client';

import type { SettingsSectionProps } from './section-props';
import type { ProfileConfig } from '@/features/settings/types';
import { Check } from 'lucide-react';
import { Profile } from '@/features/profile/Profile';
import { HOMEPAGE_STYLES } from '../homepage-styles';
import { useTranslation } from 'react-i18next';
import { Field } from '@/components/common/Field';
import { cn } from '@/lib/utils';
import { SettingsSection } from './SettingsSection';
import { SiteImageUpload } from './SiteImageUpload';

export function ProfileSettings({
  adminToken,
  config,
  onConfigChange,
}: SettingsSectionProps & { adminToken: string }) {
  const { t } = useTranslation('admin');

  const setProfile = (profile: Partial<ProfileConfig['profile']>) => {
    onConfigChange({
      ...config,
      profile: {
        ...config.profile,
        ...profile,
      },
    });
  };

  return (
    <SettingsSection
      description={t('siteNameAvatarAndBio')}
      meta={t('basic')}
      title={t('basicInformation')}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Field label={t('name')}>
          <input
            className="admin-input"
            value={config.profile.name}
            onChange={(event) => setProfile({ name: event.target.value })}
          />
        </Field>
        <Field label={t('avatarPath')}>
          <input
            className="admin-input"
            value={config.profile.avatar}
            onChange={(event) => setProfile({ avatar: event.target.value })}
          />
        </Field>
        <Field label={t('bio')}>
          <input
            className="admin-input"
            value={config.profile.bio}
            onChange={(event) => setProfile({ bio: event.target.value })}
          />
        </Field>
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-sm text-[#121212]/50 dark:text-white/50">
          {t('homepageStyle')}
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {HOMEPAGE_STYLES.map((style) => {
            const selected = config.profile.style === style;
            return (
              <label key={style} className="relative min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name="homepage-style"
                  value={style}
                  checked={selected}
                  onChange={() => setProfile({ style })}
                  className="peer sr-only"
                />
                <div
                  className={cn(
                    'rounded-xl border p-4 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-foreground',
                    selected
                      ? 'border-foreground bg-muted/50'
                      : 'border-border hover:bg-muted/30',
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="profile-preview @container relative isolate grid aspect-16/10 items-center overflow-hidden rounded-lg"
                  >
                    <Profile config={config} previewStyle={style} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                    <span>{t(`${style}HomepageStyle`)}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-full border',
                        selected
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-foreground/35',
                      )}
                    >
                      {selected && <Check className="size-3" />}
                    </span>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {t('homepageStyleHint')}
        </p>
      </fieldset>
      <SiteImageUpload adminToken={adminToken} setProfile={setProfile} />
      <p className="text-xs text-muted-foreground">
        {t('siteImageDeploymentHint')}
      </p>
    </SettingsSection>
  );
}
