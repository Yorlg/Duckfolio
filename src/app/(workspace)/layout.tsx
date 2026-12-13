import type { ReactNode } from 'react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { getMessages } from '@/server/i18n';

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider translations={getMessages('editor')}>
      {children}
    </LanguageProvider>
  );
}
