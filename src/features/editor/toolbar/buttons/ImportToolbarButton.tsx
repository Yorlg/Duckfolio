'use client';

import * as React from 'react';

import type { DropdownMenu as DropdownPrimitive } from 'radix-ui';

import { ArrowUpToLineIcon } from 'lucide-react';

import { useEditorRef } from 'platejs/react';

import { useFilePicker } from 'use-file-picker';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ToolbarButton } from '@/features/editor/toolbar/Toolbar';

export function ImportToolbarButton(
  props: DropdownPrimitive.DropdownMenuProps,
) {
  const editor = useEditorRef();
  const [open, setOpen] = React.useState(false);

  const { openFilePicker: openMdFilePicker } = useFilePicker({
    accept: ['.md', '.mdx'],
    multiple: false,
    onFilesSelected: async ({ plainFiles }) => {
      const { importDocument } =
        await import('@/features/editor/serialization/import-document');
      await importDocument(editor, plainFiles[0], 'markdown');
    },
  });

  const { openFilePicker: openHtmlFilePicker } = useFilePicker({
    accept: ['text/html'],
    multiple: false,
    onFilesSelected: async ({ plainFiles }) => {
      const { importDocument } =
        await import('@/features/editor/serialization/import-document');
      await importDocument(editor, plainFiles[0], 'html');
    },
  });

  const { openFilePicker: openDocxFilePicker } = useFilePicker({
    accept: ['.docx'],
    multiple: false,
    onFilesSelected: async ({ plainFiles }) => {
      const { importDocument } =
        await import('@/features/editor/serialization/import-document');
      await importDocument(editor, plainFiles[0], 'docx');
    },
  });

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false} {...props}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton pressed={open} tooltip="Import" isDropdown>
          <ArrowUpToLineIcon className="size-4" />
        </ToolbarButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onSelect={() => {
              openHtmlFilePicker();
            }}
          >
            Import from HTML
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={() => {
              openMdFilePicker();
            }}
          >
            Import from Markdown
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={() => {
              openDocxFilePicker();
            }}
          >
            Import from Word
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
