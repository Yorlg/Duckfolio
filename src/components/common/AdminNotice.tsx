import type { ReactNode } from 'react';

export function AdminNotice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-[0_8px_20px_rgba(245,158,11,0.12)] dark:bg-amber-950 dark:text-amber-200">
      {children}
    </div>
  );
}
