'use client';

import { useEffect, useState } from 'react';
import { extractAvatarTheme } from '@/lib/extract-avatar-theme';

export function useDynamicTheme(avatar?: string) {
  const [loaded, setLoaded] = useState<string>();

  useEffect(() => {
    if (!avatar) return;
    let cancelled = false;
    extractAvatarTheme(avatar)
      .then((theme) => {
        if (cancelled) return;
        document.documentElement.style.setProperty(
          '--theme-primary',
          theme.primary,
        );
        document.documentElement.style.setProperty(
          '--theme-secondary',
          theme.secondary,
        );
      })
      .catch(() => {
        // Keep the CSS defaults if the avatar is unavailable or blocks CORS.
      })
      .finally(() => {
        if (!cancelled) setLoaded(avatar);
      });
    return () => {
      cancelled = true;
    };
  }, [avatar]);

  return !avatar || loaded === avatar;
}
