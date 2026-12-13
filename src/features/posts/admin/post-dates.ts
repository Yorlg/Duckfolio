export function toDatetimeLocal(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 16);
}

export function parseDateTime(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTimeLabel(
  value: string,
  t: (source: string, params?: Record<string, string | number>) => string,
  language: 'zh-CN' | 'en',
) {
  const date = parseDateTime(value);

  if (!date) {
    return t('invalidDate');
  }

  return date.toLocaleDateString(language, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatPostDate(
  value: string,
  language: 'zh-CN' | 'en',
  t: (source: string, params?: Record<string, string | number>) => string,
) {
  const date = parseDateTime(value);

  if (!date) {
    return t('unknownDate');
  }

  return date.toLocaleDateString(language);
}
