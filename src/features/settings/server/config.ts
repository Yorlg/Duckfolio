import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { parseSettings } from '../schema';
import type { ProfileConfig } from '../types';

const configPath = path.join(process.cwd(), 'public', 'platform-config.json');
const fallback = parseSettings({
  profile: { avatar: '/avatar.png', name: 'Duckfolio' },
});

export const getConfig = cache((): ProfileConfig => {
  try {
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    return parseSettings({ profile: fallback.profile, ...config });
  } catch {
    return fallback;
  }
});
