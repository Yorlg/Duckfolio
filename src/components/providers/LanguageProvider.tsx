'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createInstance, type i18n, type Resource } from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
const STORAGE_KEY = 'duckfolio-language';

export function LanguageProvider({
  children,
  translations,
}: {
  children: ReactNode;
  translations: Resource;
}) {
  const [instance] = useState<i18n>(() => {
    const client = createInstance();
    void client.use(initReactI18next).init({
      lng: 'zh-CN',
      fallbackLng: 'zh-CN',
      supportedLngs: ['zh-CN', 'en'],
      resources: translations,
      ns: Object.keys(translations['zh-CN']),
      defaultNS:
        'translation' in translations['zh-CN'] ? 'translation' : 'admin',
      interpolation: { escapeValue: false },
      initAsync: false,
    });
    return client;
  });

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en') void instance.changeLanguage('en');
  }, [instance]);

  useEffect(() => {
    document.documentElement.lang = instance.language;
    const syncLanguage = (language: string) => {
      document.documentElement.lang = language;
      window.localStorage.setItem(STORAGE_KEY, language);
    };
    instance.on('languageChanged', syncLanguage);
    return () => instance.off('languageChanged', syncLanguage);
  }, [instance]);

  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
