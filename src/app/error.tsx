'use client';

import Link from 'next/link';
import { useMounted } from '@/hooks/useMounted';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const en = useMounted() && document.documentElement.lang === 'en';
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6">
      <h1 className="text-xl font-medium">
        {en ? 'Unable to load the page' : '页面加载失败'}
      </h1>
      <div className="flex items-center gap-4">
        <Button onClick={reset}>{en ? 'Try again' : '重试'}</Button>
        <Link href="/">{en ? 'Home' : '返回首页'}</Link>
      </div>
    </main>
  );
}
