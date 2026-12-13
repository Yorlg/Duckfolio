import SiteNotFound from './(site)/not-found';
import { SiteShell } from '@/components/layout/SiteShell';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { getMessages } from '@/server/i18n';

export default function NotFound() {
  return (
    <LanguageProvider translations={getMessages()}>
      <SiteShell>
        <SiteNotFound />
      </SiteShell>
    </LanguageProvider>
  );
}
