import type { ReactNode } from 'react';

export function EmptyConfigText({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-[#121212]/10 px-4 py-6 text-sm text-[#121212]/45 dark:border-white/10 dark:text-white/45">
      {children}
    </div>
  );
}
