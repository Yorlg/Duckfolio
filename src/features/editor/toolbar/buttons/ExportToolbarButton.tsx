'use client';

import * as React from 'react';

import type { DropdownMenu as DropdownPrimitive } from 'radix-ui';

import { ArrowDownToLineIcon } from 'lucide-react';

import { useEditorRef } from 'platejs/react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ToolbarButton } from '@/features/editor/toolbar/Toolbar';

type ExportAction =
  | 'exportToPdf'
  | 'exportToImage'
  | 'exportToHtml'
  | 'exportToMarkdown'
  | 'exportToWord';

export function ExportToolbarButton(
  props: DropdownPrimitive.DropdownMenuProps,
) {
  const editor = useEditorRef();
  const [open, setOpen] = React.useState(false);

  const exportDocument = async (action: ExportAction) => {
    // Keep export-only code out of the editor's initial client bundle.
    const exporters =
      await import('@/features/editor/serialization/export-document');
    await exporters[action](editor);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false} {...props}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton pressed={open} tooltip="Export" isDropdown>
          <ArrowDownToLineIcon className="size-4" />
        </ToolbarButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => exportDocument('exportToHtml')}>
            Export as HTML
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exportDocument('exportToPdf')}>
            Export as PDF
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exportDocument('exportToImage')}>
            Export as Image
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exportDocument('exportToMarkdown')}>
            Export as Markdown
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exportDocument('exportToWord')}>
            Export as Word
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
