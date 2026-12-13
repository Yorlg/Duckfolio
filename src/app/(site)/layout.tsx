import type { ReactNode } from 'react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { SiteShell } from '@/components/layout/SiteShell';
import { getMessages } from '@/server/i18n';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider translations={getMessages()}>
      <SiteShell>{children}</SiteShell>
    </LanguageProvider>
  );
}
