'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { useDynamicTheme } from '@/hooks/useDynamicTheme';

export function ThemeProvider({
  children,
  avatar,
}: {
  children: React.ReactNode;
  avatar?: string;
}) {
  const ready = useDynamicTheme(avatar);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      themes={['light', 'dark']}
    >
      {!ready && (
        <div
          role="status"
          aria-label="Loading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background"
        >
          <span className="size-6 rounded-full border-2 border-foreground/15 border-t-foreground/60 motion-safe:animate-spin" />
          <span className="sr-only">Loading</span>
        </div>
      )}
      <div className={ready ? 'contents' : 'hidden'}>{children}</div>
    </NextThemesProvider>
  );
}
