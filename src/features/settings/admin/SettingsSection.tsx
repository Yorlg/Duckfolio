import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export function SettingsSection({
  actionLabel,
  children,
  description,
  meta,
  title,
  onAction,
}: {
  actionLabel?: string;
  children: ReactNode;
  description: string;
  meta: string;
  title: string;
  onAction?: () => void;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-[#121212]/10 bg-white/40 dark:border-white/10 dark:bg-white/2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#121212]/10 px-5 py-4 dark:border-white/10">
        <div>
          <h3 className="flex flex-wrap items-center gap-2 text-base font-semibold">
            {title}
            <span className="rounded bg-[#121212]/5 px-2 py-0.5 text-xs font-normal text-muted-foreground dark:bg-white/10">
              {meta}
            </span>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {onAction && (
          <Button
            className="gap-2"
            size="sm"
            type="button"
            variant="outline"
            onClick={onAction}
          >
            <Plus className="size-4" />
            {actionLabel}
          </Button>
        )}
      </div>
      <div className="grid gap-5 p-5">{children}</div>
    </section>
  );
}
