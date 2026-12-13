'use client';

import { SettingsSection } from './SettingsSection';
import { EmptyConfigText } from './EmptyConfigText';
import { DeleteButton } from './DeleteButton';
import { createId } from './create-id';
import type { SettingsSectionProps } from './section-props';
import { useTranslation } from 'react-i18next';
import type { SocialLink } from '@/features/settings/types';
import { IconPicker } from './IconPicker';

export function SocialLinksSettings({
  config,
  onConfigChange,
}: SettingsSectionProps) {
  const { t } = useTranslation('admin');

  const updateSocialLink = (index: number, patch: Partial<SocialLink>) => {
    onConfigChange({
      ...config,
      socialLinks: config.socialLinks.map((link, linkIndex) =>
        linkIndex === index ? { ...link, ...patch } : link,
      ),
    });
  };

  return (
    <SettingsSection
      actionLabel={t('add')}
      description={t('socialLinksDescription')}
      meta={`${config.socialLinks.length} ${t('items')}`}
      title={t('socialLinks')}
      onAction={() => {
        onConfigChange({
          ...config,
          socialLinks: [
            ...config.socialLinks,
            { icon: '', id: createId('social'), platform: '', url: '' },
          ],
        });
      }}
    >
      {config.socialLinks.length ? (
        <div className="grid gap-4">
          {config.socialLinks.map((link, index) => (
            <div
              key={link.id || index}
              className="grid gap-3 rounded-lg border border-[#121212]/10 p-4 dark:border-white/10"
            >
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_12rem_auto]">
                <input
                  className="admin-input"
                  placeholder="id"
                  value={link.id}
                  onChange={(event) =>
                    updateSocialLink(index, { id: event.target.value })
                  }
                />
                <input
                  className="admin-input"
                  placeholder={t('platform')}
                  value={link.platform}
                  onChange={(event) =>
                    updateSocialLink(index, {
                      platform: event.target.value,
                    })
                  }
                />
                <input
                  className="admin-input"
                  placeholder="URL"
                  value={link.url}
                  onChange={(event) =>
                    updateSocialLink(index, { url: event.target.value })
                  }
                />
                <IconPicker
                  value={link.icon}
                  onChange={(icon) => updateSocialLink(index, { icon })}
                />
                <DeleteButton
                  label={t('delete')}
                  onClick={() =>
                    onConfigChange({
                      ...config,
                      socialLinks: config.socialLinks.filter(
                        (_, linkIndex) => linkIndex !== index,
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyConfigText>{t('noSocialLinksYet')}</EmptyConfigText>
      )}
    </SettingsSection>
  );
}
