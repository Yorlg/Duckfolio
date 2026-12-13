import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import type { ResourceLanguage } from 'i18next';
import { parse } from 'yaml';

const loadLocale = cache((locale: 'zh-CN' | 'en') => {
  const file = join(process.cwd(), 'locales', `${locale}.yaml`);
  const { admin, ...translation } = parse(
    readFileSync(file, 'utf8'),
  ) as ResourceLanguage;
  return { admin, translation };
});

export function getMessages(scope: 'site' | 'admin' | 'editor' = 'site') {
  const resources = (locale: 'zh-CN' | 'en'): ResourceLanguage => {
    const { admin, translation } = loadLocale(locale);
    if (scope === 'site') return { translation };
    if (scope === 'editor') return { admin };
    const { language, nav, profile, theme } = translation;
    return { admin, translation: { language, nav, profile, theme } };
  };
  return { 'zh-CN': resources('zh-CN'), en: resources('en') };
}
