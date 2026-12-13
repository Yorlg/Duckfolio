'use client';

import { useTranslation } from 'react-i18next';

export function TranslatedText({ message }: { message: string }) {
  const { t } = useTranslation();
  return t(message);
}
