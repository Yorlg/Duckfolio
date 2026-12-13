'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ProfileConfig } from '@/features/settings/types';
import { ProfileSettings } from './ProfileSettings';
import { SocialLinksSettings } from './SocialLinksSettings';
import { WebsiteLinksSettings } from './WebsiteLinksSettings';
import { ProjectSettings } from './ProjectSettings';

type ConfigSectionKey = 'profile' | 'social' | 'website' | 'projects';

export function ConfigPanel({
  adminToken,
  config,
  isSaving,
  onConfigChange,
  onSave,
}: {
  adminToken: string;
  config: ProfileConfig;
  isSaving: boolean;
  onConfigChange: (config: ProfileConfig) => void;
  onSave: () => void;
}) {
  const { t } = useTranslation('admin');
  const [activeSection, setActiveSection] =
    useState<ConfigSectionKey>('profile');

  return (
    <section className="grid min-w-0 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#121212]/10 pb-5 dark:border-white/10">
        <div>
          <h2 className="text-xl font-semibold">{t('siteConfiguration')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('siteConfigurationDescription')}
          </p>
        </div>
        <Button
          className="admin-primary-button"
          disabled={isSaving}
          type="button"
          onClick={onSave}
        >
          {isSaving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {t('saveConfiguration')}
        </Button>
      </div>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[180px_minmax(0,1fr)]">
        <nav
          aria-label={t('configSections')}
          className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:sticky lg:top-6 lg:grid-cols-1 lg:self-start"
        >
          {(
            [
              ['profile', 'basicInformation'],
              ['social', 'socialLinks'],
              ['website', 'websiteLinks'],
              ['projects', 'projectGroups'],
            ] as const
          ).map(([section, label]) => (
            <button
              key={section}
              type="button"
              aria-current={activeSection === section ? 'page' : undefined}
              className={cn(
                'min-w-0 rounded-lg px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                activeSection === section
                  ? 'bg-[#121212] text-white dark:bg-white dark:text-black'
                  : 'text-muted-foreground hover:bg-[#121212]/5 hover:text-foreground dark:hover:bg-white/10',
              )}
              onClick={() => setActiveSection(section)}
            >
              {t(label)}
            </button>
          ))}
        </nav>
        <div className="grid min-w-0 gap-4 self-start">
          <div className={activeSection === 'profile' ? '' : 'hidden'}>
            <ProfileSettings
              adminToken={adminToken}
              config={config}
              onConfigChange={onConfigChange}
            />
          </div>
          <div className={activeSection === 'social' ? '' : 'hidden'}>
            <SocialLinksSettings
              config={config}
              onConfigChange={onConfigChange}
            />
          </div>
          <div className={activeSection === 'website' ? '' : 'hidden'}>
            <WebsiteLinksSettings
              config={config}
              onConfigChange={onConfigChange}
            />
          </div>
          <div className={activeSection === 'projects' ? '' : 'hidden'}>
            <ProjectSettings config={config} onConfigChange={onConfigChange} />
          </div>
        </div>
      </div>
    </section>
  );
}
