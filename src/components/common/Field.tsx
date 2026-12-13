import type { ReactNode } from 'react';

export function Field({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <div className="grid gap-2">
      <span className="text-sm text-[#121212]/50 dark:text-white/50">
        {label}
      </span>
      {children}
    </div>
  );
}
