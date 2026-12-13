import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { getConfig } from '@/features/settings/server/config';
import { validAvatarTheme } from '@/lib/avatar-theme';
import '@/styles/globals.css';

export function generateMetadata(): Metadata {
  const { profile } = getConfig();
  return {
    title: profile.name,
    description: profile.bio,
    icons: { icon: '/logo.png', shortcut: '/logo.png' },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const { avatar, theme } = getConfig().profile;
  const colors = validAvatarTheme(theme, avatar)
    ? ({
        '--theme-primary': theme.primary,
        '--theme-secondary': theme.secondary,
      } as CSSProperties)
    : undefined;

  return (
    <html
      lang="zh-CN"
      className="h-full"
      suppressHydrationWarning
      style={colors}
    >
      <body className="h-full bg-background text-foreground">
        <ThemeProvider avatar={colors ? undefined : avatar}>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
