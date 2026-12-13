'use client';

import { SettingsSection } from './SettingsSection';
import { EmptyConfigText } from './EmptyConfigText';
import { DeleteButton } from './DeleteButton';
import { createId } from './create-id';
import type { SettingsSectionProps } from './section-props';
import { useTranslation } from 'react-i18next';
import type { WebsiteLink } from '@/features/settings/types';

export function WebsiteLinksSettings({
  config,
  onConfigChange,
}: SettingsSectionProps) {
  const { t } = useTranslation('admin');

  const updateWebsiteLink = (index: number, patch: Partial<WebsiteLink>) => {
    onConfigChange({
      ...config,
      websiteLinks: config.websiteLinks.map((link, linkIndex) =>
        linkIndex === index ? { ...link, ...patch } : link,
      ),
    });
  };

  return (
    <SettingsSection
      actionLabel={t('add')}
      description={t('websiteLinksDisplayedOnTheLinksPage')}
      meta={`${config.websiteLinks.length} ${t('items')}`}
      title={t('websiteLinks')}
      onAction={() => {
        onConfigChange({
          ...config,
          websiteLinks: [
            ...config.websiteLinks,
            {
              description: '',
              id: createId('link'),
              title: '',
              url: '',
            },
          ],
        });
      }}
    >
      {config.websiteLinks.length ? (
        <div className="grid gap-4">
          {config.websiteLinks.map((link, index) => (
            <div
              key={link.id || index}
              className="grid gap-3 rounded-lg border border-[#121212]/10 p-4 md:grid-cols-[1fr_1fr_2fr_2fr_auto] dark:border-white/10"
            >
              <input
                className="admin-input"
                placeholder="id"
                value={link.id}
                onChange={(event) =>
                  updateWebsiteLink(index, { id: event.target.value })
                }
              />
              <input
                className="admin-input"
                placeholder={t('title')}
                value={link.title}
                onChange={(event) =>
                  updateWebsiteLink(index, {
                    title: event.target.value,
                  })
                }
              />
              <input
                className="admin-input"
                placeholder="URL"
                value={link.url}
                onChange={(event) =>
                  updateWebsiteLink(index, { url: event.target.value })
                }
              />
              <input
                className="admin-input"
                placeholder={t('description')}
                value={link.description || ''}
                onChange={(event) =>
                  updateWebsiteLink(index, {
                    description: event.target.value,
                  })
                }
              />
              <DeleteButton
                label={'delete'}
                onClick={() =>
                  onConfigChange({
                    ...config,
                    websiteLinks: config.websiteLinks.filter(
                      (_, linkIndex) => linkIndex !== index,
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      ) : (
        <EmptyConfigText>{t('noWebsiteLinksYet')}</EmptyConfigText>
      )}
    </SettingsSection>
  );
}
