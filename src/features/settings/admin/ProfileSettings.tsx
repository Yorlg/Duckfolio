'use client';

import type { SettingsSectionProps } from './section-props';
import type { ProfileConfig } from '@/features/settings/types';
import { Check } from 'lucide-react';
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
          {(['classic', 'minimal'] as const).map((style) => {
            const selected =
              (config.profile.style === 'minimal' ? 'minimal' : 'classic') ===
              style;
            return (
              <label key={style} className="relative cursor-pointer">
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
                    className="flex h-32 items-center justify-center gap-5 rounded-lg bg-background px-5"
                  >
                    {style === 'classic' && (
                      <div className="size-20 shrink-0 rounded-xl bg-foreground/15" />
                    )}
                    <div className="flex w-24 flex-col gap-2">
                      <div
                        className={cn(
                          'rounded bg-foreground/25',
                          style === 'minimal' ? 'h-4 w-16' : 'h-3 w-20',
                        )}
                      />
                      <div className="h-1.5 w-full rounded bg-foreground/10" />
                      <div className="h-1.5 w-3/4 rounded bg-foreground/10" />
                      <div className="mt-2 flex gap-2">
                        {[0, 1, 2].map((index) => (
                          <div
                            key={index}
                            className="size-2 rounded-full bg-foreground/20"
                          />
                        ))}
                      </div>
                    </div>
                    {style === 'minimal' && (
                      <div className="size-12 shrink-0 rounded-full bg-foreground/15" />
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                    <span>
                      {t(
                        style === 'classic'
                          ? 'classicHomepageStyle'
                          : 'minimalHomepageStyle',
                      )}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-full border',
                        selected
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-border',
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
