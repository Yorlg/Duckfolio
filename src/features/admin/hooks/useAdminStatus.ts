'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminErrorKey, readAdminResponse } from '@/lib/admin-api';
import { notify } from '@/lib/admin-notify';
import type { ProfileConfig } from '@/features/settings/types';
import type { AdminStatus } from '@/features/admin/types';

export function useAdminStatus(
  onConfigLoaded: (config: ProfileConfig) => void,
) {
  const { t } = useTranslation('admin');

  const [status, setStatus] = useState<AdminStatus | null>(null);

  const reportFailure = useEffectEvent((error: unknown) => {
    notify(t(adminErrorKey(error, 'failedToLoadAdminStatus')), 'error');
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/status', { signal: controller.signal })
      .then((response) =>
        readAdminResponse<{ config: ProfileConfig; status: AdminStatus }>(
          response,
          'failedToLoadAdminStatus',
        ),
      )
      .then((data) => {
        setStatus(data.status);
        onConfigLoaded(data.config);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportFailure(error);
      });
    return () => controller.abort();
  }, [onConfigLoaded]);

  return status;
}
