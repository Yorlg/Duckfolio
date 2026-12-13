'use client';

import { Fragment, type ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

export function SprigSentence({
  message,
  children,
}: {
  message: 'site' | 'siteWithProject' | 'terminal' | 'project' | 'notes';
  children: ReactNode;
}) {
  const { t } = useTranslation();
  // Trans clones its slots; server-rendered children may be lazy React nodes.
  return (
    <Trans
      t={t}
      i18nKey={`profile.sprig.${message}`}
      components={[<Fragment key="link">{children}</Fragment>]}
    />
  );
}
