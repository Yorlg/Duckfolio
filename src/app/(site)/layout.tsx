import type { ReactNode } from 'react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { SiteShell } from '@/components/layout/SiteShell';
import { getMessages } from '@/server/i18n';
import { SprigHeader } from '@/features/profile/SprigHeader';
import { getConfig } from '@/features/settings/server/config';

export default function SiteLayout({ children }: { children: ReactNode }) {
  const { profile } = getConfig();
  return (
    <LanguageProvider translations={getMessages()}>
      <SiteShell
        homeNavigation={
          profile.style === 'sprig' && <SprigHeader name={profile.name} />
        }
      >
        {children}
      </SiteShell>
    </LanguageProvider>
  );
}
