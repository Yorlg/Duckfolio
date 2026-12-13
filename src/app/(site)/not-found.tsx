import Link from 'next/link';
import { get404Content } from '@/features/posts/server/markdown';

export default async function SiteNotFound() {
  const { htmlContent } = await get404Content();

  return (
    <main className="site-page-enter flex min-h-screen flex-1 flex-col items-center justify-center">
      <div className="space-y-8 text-center">
        <div
          className="text-6xl font-light text-[#121212] dark:text-white"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        <Link
          href="/"
          className="inline-block text-sm text-[#121212]/60 transition-colors hover:text-[#121212] dark:text-white/60 dark:hover:text-white"
        >
          cd ..
        </Link>
      </div>
    </main>
  );
}
