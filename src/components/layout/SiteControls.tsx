import { LanguageToggle } from '@/components/common/LanguageToggle';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function SiteControls() {
  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-3">
      <LanguageToggle />
      <ThemeToggle />
    </div>
  );
}
