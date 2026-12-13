import { ArrowUpRight, Globe2 } from 'lucide-react';
import { TranslatedText } from '@/components/common/TranslatedText';
import type { WebsiteLink } from '@/features/settings/types';

export function Links({ websiteLinks }: { websiteLinks: WebsiteLink[] }) {
  return (
    <section className="site-page-enter relative left-1/2 w-screen -translate-x-1/2 pt-28 pb-24">
      <header className="mx-auto mb-14 max-w-4xl px-5 text-center">
        <h1 className="text-4xl font-semibold text-[#121212] dark:text-white">
          <TranslatedText message="links.heading" />
        </h1>
        <p className="mt-3 text-lg text-[#121212]/45 italic dark:text-white/45">
          <TranslatedText message="links.description" />
        </p>
        <div className="mx-auto mt-10 h-px w-12 bg-[#121212]/15 dark:bg-white/15" />
      </header>

      <div className="mx-auto w-full max-w-4xl px-5 sm:px-8">
        {websiteLinks.length ? (
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {websiteLinks.map((link) => {
              let domain = '';
              try {
                domain = new URL(link.url).hostname.replace(/^www\./, '');
              } catch {
                // An incomplete configured URL should not hide the entry.
              }

              return (
                <li key={link.id} className="min-w-0">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-28 min-w-0 gap-4 rounded-md px-2 py-5 transition-colors hover:bg-[#121212]/[0.035] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:px-3 dark:hover:bg-white/6"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center text-[#121212]/40 dark:text-white/45"
                    >
                      <Globe2 className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xl font-medium wrap-break-word text-[#121212] transition-colors group-hover:text-(--theme-primary) dark:text-white dark:group-hover:text-(--theme-secondary)">
                        {link.title}
                      </span>
                      {link.description && (
                        <span className="mt-1 block text-sm/6 wrap-break-word text-[#121212]/55 dark:text-white/55">
                          {link.description}
                        </span>
                      )}
                      {domain && (
                        <span className="mt-3 block truncate font-mono text-xs text-[#121212]/40 dark:text-white/40">
                          {domain}
                        </span>
                      )}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-[#121212]/40 transition-colors group-hover:text-(--theme-primary) dark:text-white/40 dark:group-hover:text-(--theme-secondary)"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-12 text-center text-sm text-muted-foreground">
            <TranslatedText message="links.empty" />
          </p>
        )}
      </div>
    </section>
  );
}
