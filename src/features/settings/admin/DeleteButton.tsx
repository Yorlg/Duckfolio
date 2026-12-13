import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function DeleteButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={label}
      className="flex size-10 items-center justify-center rounded border border-[#121212]/10 text-[#121212]/50 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-600 dark:border-white/10 dark:text-white/50 dark:hover:text-red-300"
      size="icon"
      title={label}
      type="button"
      variant="ghost"
      onClick={onClick}
    >
      <Trash2 size={16} />
    </Button>
  );
}
