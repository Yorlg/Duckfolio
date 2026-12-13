'use client';

import { Eye, EyeOff, Home, Lock, LogIn } from 'lucide-react';
import Link from 'next/link';
import { Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import type { useAdminAuth } from '@/features/admin/hooks/useAdminAuth';

export function AdminLogin({
  isVerifying,
  loginInput,
  setLoginInput,
  showPassword,
  setShowPassword,
  handleLogin,
}: Pick<
  ReturnType<typeof useAdminAuth>,
  | 'isVerifying'
  | 'loginInput'
  | 'setLoginInput'
  | 'showPassword'
  | 'setShowPassword'
  | 'handleLogin'
>) {
  const { t } = useTranslation('admin');

  return (
    <main className="flex flex-1 items-center justify-center bg-white text-[#121212] dark:bg-black dark:text-white">
      <Toaster closeButton richColors position="top-center" />
      <div className="mx-auto w-full max-w-sm px-4">
        <div className="flex flex-col items-center gap-6">
          <div className="flex size-16 items-center justify-center rounded-full bg-[#121212]/5 dark:bg-white/10">
            <Lock size={28} className="text-[#121212]/40 dark:text-white/40" />
          </div>
          <div className="text-center">
            <p className="text-sm tracking-wider text-[#121212]/40 uppercase dark:text-white/40">
              Duckfolio Admin
            </p>
            <h1 className="mt-2 text-2xl font-semibold">
              {t('administratorVerification')}
            </h1>
          </div>
          <div className="flex w-full flex-col gap-3">
            <div className="relative">
              <input
                className="w-full rounded-lg border border-[#121212]/10 bg-transparent px-4 py-3 pr-12 text-sm transition-colors outline-none placeholder:text-[#121212]/30 focus:border-[#121212]/30 dark:border-white/10 dark:placeholder:text-white/30 dark:focus:border-white/30"
                placeholder={t('enterAdministratorPassphrase')}
                type={showPassword ? 'text' : 'password'}
                value={loginInput}
                onChange={(event) => setLoginInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    void handleLogin();
                  }
                }}
              />
              <Button
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#121212]/40 hover:text-[#121212] dark:text-white/40 dark:hover:text-white"
                size="icon-sm"
                variant="ghost"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                title={t(showPassword ? 'hidePassword' : 'showPassword')}
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
                <span className="sr-only">
                  {t(showPassword ? 'hidePassword' : 'showPassword')}
                </span>
              </Button>
            </div>
            <Button
              className="w-full rounded-lg bg-[#121212] py-3 text-sm text-white transition-colors hover:bg-[#121212]/80 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/80"
              disabled={isVerifying}
              type="button"
              onClick={handleLogin}
            >
              {isVerifying ? (
                t('verifying')
              ) : (
                <span className="inline-flex items-center gap-2">
                  <LogIn size={16} />
                  {t('enterAdminPanel')}
                </span>
              )}
            </Button>
            <Button
              asChild
              className="w-full rounded-lg text-sm"
              variant="ghost"
            >
              <Link href="/">
                <Home size={16} />
                {t('backToHome')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
