'use client';

import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  ConfigIcon,
  iconOptions,
  resolveLucideIcon,
} from '@/features/settings/icon-registry';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const ICONS_PER_PAGE = 12;

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation('admin');
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const normalizedValue = value.trim();
  const hasCurrentOption = iconOptions.some(
    (option) => option.value === normalizedValue,
  );
  const currentOptions =
    normalizedValue && !hasCurrentOption && resolveLucideIcon(normalizedValue)
      ? [
          {
            keywords: [normalizedValue],
            label: t('currentIcon'),
            value: normalizedValue,
          },
        ]
      : [];
  const options = currentOptions.length
    ? [...currentOptions, ...iconOptions]
    : iconOptions;
  const normalizedSearch = search.trim().toLowerCase();
  const filteredOptions = normalizedSearch
    ? options.filter((option) =>
        [option.label, option.value, ...option.keywords]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch),
      )
    : options;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredOptions.length / ICONS_PER_PAGE),
  );
  const safePage = Math.min(page, totalPages - 1);
  const pagedOptions = filteredOptions.slice(
    safePage * ICONS_PER_PAGE,
    safePage * ICONS_PER_PAGE + ICONS_PER_PAGE,
  );
  const selectedOption = options.find(
    (option) => option.value === normalizedValue,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          className="h-10 justify-between rounded-md border border-[#121212]/10 bg-white px-3 text-[#121212] hover:bg-[#121212]/5 dark:border-white/10 dark:bg-[#1a1a1a] dark:text-white dark:hover:bg-white/10"
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
        >
          <span className="flex min-w-0 items-center gap-2">
            <ConfigIcon className="size-4 shrink-0" icon={normalizedValue} />
            <span className="truncate">
              {selectedOption?.label || t('icon')}
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(21rem,calc(100vw-2rem))] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('searchIcons')}
            value={search}
            onValueChange={(nextSearch) => {
              setSearch(nextSearch);
              setPage(0);
            }}
          />
          <CommandList className="max-h-none p-2.5">
            {filteredOptions.length ? (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                {pagedOptions.map((option) => (
                  <button
                    key={option.value}
                    className={cn(
                      'group relative grid h-14 place-items-center gap-0.5 rounded-md border border-[#121212]/10 bg-white/70 p-1 text-center text-[11px] transition-colors hover:border-[#121212]/25 hover:bg-[#121212]/5 dark:border-white/10 dark:bg-white/3 dark:hover:border-white/25 dark:hover:bg-white/10',
                      normalizedValue === option.value &&
                        'border-[#121212]/45 bg-[#121212]/10 dark:border-white/45 dark:bg-white/15',
                    )}
                    title={`${option.label} (${option.value})`}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <ConfigIcon
                      className="size-4.5 text-[#121212]/70 transition-colors group-hover:text-[#121212] dark:text-white/70 dark:group-hover:text-white"
                      icon={option.value}
                    />
                    <span className="line-clamp-1 w-full text-[#121212]/55 dark:text-white/55">
                      {option.label}
                    </span>
                    {normalizedValue === option.value && (
                      <span className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-[#121212] text-white dark:bg-white dark:text-black">
                        <Check className="size-3" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <CommandEmpty>
                <div className="grid gap-2 px-4 py-2 text-center text-sm text-[#121212]/50 dark:text-white/50">
                  <Search className="mx-auto size-4" />
                  <span>{t('noMatchingIconsFound')}</span>
                </div>
              </CommandEmpty>
            )}
          </CommandList>
          {filteredOptions.length > ICONS_PER_PAGE && (
            <div className="flex items-center justify-between border-t border-[#121212]/10 px-3 py-2 text-xs text-[#121212]/45 dark:border-white/10 dark:text-white/45">
              <Button
                className="h-7 gap-1 px-2"
                disabled={safePage === 0}
                size="sm"
                type="button"
                variant="ghost"
                onClick={() =>
                  setPage((currentPage) => Math.max(0, currentPage - 1))
                }
              >
                <ChevronLeft className="size-3.5" />
                {t('previousPage')}
              </Button>
              <span>
                {safePage + 1} / {totalPages} {t('page')}
              </span>
              <Button
                className="h-7 gap-1 px-2"
                disabled={safePage >= totalPages - 1}
                size="sm"
                type="button"
                variant="ghost"
                onClick={() =>
                  setPage((currentPage) =>
                    Math.min(totalPages - 1, currentPage + 1),
                  )
                }
              >
                {t('nextPage')}
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
