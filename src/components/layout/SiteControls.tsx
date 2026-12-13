import { LanguageToggle } from '@/components/common/LanguageToggle';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function SiteControls({ compact = false }: { compact?: boolean }) {
  return (
    <div className="site-controls flex shrink-0 items-center gap-1 sm:gap-3">
      <LanguageToggle compact={compact} />
      <ThemeToggle />
    </div>
  );
}
