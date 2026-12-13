import { DUCKFOLIO_URL } from '@/config/navigation';

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto py-6 text-center text-sm text-[#121212]/60 dark:text-white/60">
      <a
        href={DUCKFOLIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-(--theme-primary) dark:hover:text-(--theme-secondary)"
      >
        Duckfolio
      </a>
    </footer>
  );
}
