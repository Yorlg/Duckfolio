'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { PostSummary } from '@/features/posts/types';

function groupByYear(posts: PostSummary[]) {
  const groups = new Map<number, PostSummary[]>();
  for (const post of posts) {
    const year = new Date(post.date).getFullYear();
    if (!Number.isFinite(year)) continue;
    const group = groups.get(year);
    if (group) group.push(post);
    else groups.set(year, [post]);
  }
  return [...groups].sort(([a], [b]) => b - a);
}

export function PostList({ posts }: { posts: PostSummary[] }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage === 'en' ? 'en' : 'zh-CN';
  const years = useMemo(() => groupByYear(posts), [posts]);
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(language, {
        month: 'short',
        day: 'numeric',
      }),
    [language],
  );

  return (
    <div className="site-page-enter relative left-1/2 w-screen -translate-x-1/2 pt-28 pb-24">
      <header className="mx-auto mb-16 max-w-4xl px-5 text-center">
        <h1 className="text-4xl font-semibold tracking-normal text-[#121212] dark:text-white">
          {t('nav.blog')}
        </h1>
        <p className="mt-3 text-lg text-[#121212]/45 italic dark:text-white/45">
          {t('blog.description')}
        </p>
        <div className="mx-auto mt-10 h-px w-12 bg-[#121212]/15 dark:bg-white/15" />
      </header>
      <div
        className={`w-full px-5 sm:px-8 ${years.length ? 'lg:pr-8 lg:pl-[260px]' : 'lg:px-8'}`}
      >
        <div className="mx-auto w-full max-w-7xl">
          {years.length === 0 ? (
            <div className="py-32 text-center">
              <p className="text-[#121212]/30 dark:text-white/30">
                {t('blog.empty')}
              </p>
              <a
                href="/admin"
                className="mt-3 inline-block text-sm text-[#121212]/40 transition-colors hover:text-[#121212] dark:text-white/40 dark:hover:text-white"
              >
                {t('blog.create')}
              </a>
            </div>
          ) : (
            <div className="space-y-10">
              {years.map(([year, entries]) => (
                <section
                  key={year}
                  className="relative"
                  aria-labelledby={`year-${year}`}
                >
                  <h2
                    id={`year-${year}`}
                    className="font-condensed pointer-events-none text-[clamp(4.25rem,7.6vw,5.8rem)] leading-[0.86] font-normal text-transparent select-none [-webkit-text-stroke:2px_rgba(18,18,18,0.12)] dark:[-webkit-text-stroke:2px_rgba(255,255,255,0.14)]"
                  >
                    {year}
                  </h2>
                  <div className="relative mt-1 grid gap-x-10 gap-y-5 pl-4 sm:pl-10 md:mt-2 md:grid-cols-2 xl:pl-20">
                    {entries.map((post) => {
                      const postDate = new Date(post.date);
                      return (
                        <Link
                          key={post.slug}
                          href={`/posts/${post.slug}`}
                          className="min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                        >
                          <div className="group flex h-full min-h-20 flex-col gap-2 rounded-md p-4 transition-colors hover:bg-[#121212]/5 dark:hover:bg-white/10">
                            {post.tags && post.tags.length > 0 && (
                              <span className="w-fit shrink-0 rounded-[4px] bg-[#121212]/6 px-2 py-0.5 text-[13px] text-[#121212]/60 dark:bg-white/6 dark:text-white/60">
                                {post.tags[0]}
                              </span>
                            )}
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                              <h3 className="text-lg font-medium wrap-break-word text-[#121212]/55 transition-colors group-hover:text-[#121212] dark:text-white/55 dark:group-hover:text-white">
                                {post.title}
                              </h3>
                              {post.description && (
                                <p className="text-sm/5 wrap-break-word text-[#121212]/30 transition-colors group-hover:text-[#121212]/55 dark:text-white/30 dark:group-hover:text-white/55">
                                  {post.description}
                                </p>
                              )}
                              <div className="flex items-center gap-2 text-sm font-light whitespace-nowrap text-[#121212]/30 dark:text-white/30">
                                <time dateTime={postDate.toISOString()}>
                                  {formatter.format(postDate)}
                                </time>
                                {post.readingTime && (
                                  <>
                                    <span>·</span>
                                    <span>{post.readingTime}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
