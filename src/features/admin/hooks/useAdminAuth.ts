'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMounted } from '@/hooks/useMounted';
import { notify } from '@/lib/admin-notify';

const TOKEN_KEY = 'duckfolio-admin-token';

export function useAdminAuth() {
  const { t } = useTranslation('admin');
  const mounted = useMounted();
  const [adminToken, setAdminToken] = useState('');
  const [loginInput, setLoginInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [attempt, setAttempt] = useState(() => {
    const token = typeof window !== 'undefined' && localStorage.getItem(TOKEN_KEY);
    return token ? { token, restore: true } : null;
  });

  const reportFailure = useEffectEvent(() => {
    notify(t('incorrectAdminPassword'), 'error');
  });

  useEffect(() => {
    if (!attempt) return;
    const { token, restore } = attempt;
    const controller = new AbortController();
    fetch('/api/admin/verify', {
      headers: { 'x-admin-token': token },
      method: 'POST',
      signal: controller.signal,
    })
      .then((response) => response.ok)
      .catch(() => false)
      .then((ok) => {
        if (controller.signal.aborted) return;
        setAttempt(null);
        if (ok) {
          setAdminToken(token);
          localStorage.setItem(TOKEN_KEY, token);
        } else if (restore) {
          localStorage.removeItem(TOKEN_KEY);
        } else {
          reportFailure();
        }
      });
    return () => controller.abort();
  }, [attempt]);

  function handleLogin() {
    if (attempt) return;
    const token = loginInput.trim();
    if (!token) {
      notify(t('enterAdminPassword'), 'warning');
      return;
    }
    setAttempt({ token, restore: false });
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setAdminToken('');
    setLoginInput('');
    setShowPassword(false);
  }

  return {
    adminToken,
    unlocked: Boolean(adminToken),
    isVerifying: mounted && Boolean(attempt),
    loginInput,
    setLoginInput,
    showPassword,
    setShowPassword,
    handleLogin,
    handleLogout,
  };
}
