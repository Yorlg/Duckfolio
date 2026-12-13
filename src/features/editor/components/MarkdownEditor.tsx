'use client';

import { useEffect, useRef, useState } from 'react';
import { deserializeMd } from '@platejs/markdown';
import { Maximize2, Minimize2 } from 'lucide-react';
import type { Value } from 'platejs';
import { Plate, usePlateEditor } from 'platejs/react';

import { EditorKit } from '@/features/editor/editor-kit';
import { SettingsDialog } from './SettingsDialog';
import { Button } from '@/components/ui/button';
import { Editor, EditorContainer } from './Editor';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

import {
  emptyValue,
  safeSerializeEditor,
} from '@/features/editor/serialization/markdown';

interface MarkdownEditorProps {
  markdown: string;
  onMarkdownChange: (markdown: string) => void;
}

export function MarkdownEditor({
  markdown,
  onMarkdownChange,
}: MarkdownEditorProps) {
  const { t } = useTranslation('admin');
  const didLoadInitialMarkdown = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const editor = usePlateEditor({
    plugins: EditorKit,
    value: emptyValue,
  });

  useEffect(() => {
    if (didLoadInitialMarkdown.current) {
      return;
    }

    didLoadInitialMarkdown.current = true;

    if (!markdown.trim()) {
      return;
    }

    try {
      const value = deserializeMd(editor, markdown) as Value;

      (editor.tf.setValue as (value: Value) => void)(
        value.length ? value : emptyValue,
      );
    } catch (error) {
      console.error('Plate markdown deserialize failed', error);
    }
  }, [editor, markdown]);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  return (
    <TooltipProvider>
      <div
        data-writing-editor
        data-fullscreen={isFullscreen}
        className={cn(
          'flex h-[72vh] min-h-0 flex-col overflow-hidden rounded-lg border border-[#121212]/10 bg-white text-[#121212] dark:border-white/10 dark:bg-[#101010] dark:text-white',
          isFullscreen && 'fixed inset-0 z-45 h-dvh rounded-none border-0',
        )}
      >
        <Plate
          editor={editor}
          onValueChange={({ editor }) => {
            onMarkdownChange(safeSerializeEditor(editor, markdown));
          }}
        >
          <div
            data-editor-actions
            className="flex shrink-0 items-center justify-end gap-1 border-b border-border px-2 py-1"
          >
            <SettingsDialog />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  data-editor-fullscreen-toggle
                  aria-label={
                    isFullscreen
                      ? t('exitFullscreenWriting')
                      : t('fullscreenWriting')
                  }
                  aria-pressed={isFullscreen}
                  title={
                    isFullscreen
                      ? t('exitFullscreenWriting')
                      : t('fullscreenWriting')
                  }
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsFullscreen((current) => !current)}
                >
                  {isFullscreen ? (
                    <Minimize2 className="size-[1.2rem]" />
                  ) : (
                    <Maximize2 className="size-[1.2rem]" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {isFullscreen
                  ? t('exitFullscreenWriting')
                  : t('fullscreenWriting')}
              </TooltipContent>
            </Tooltip>
          </div>
          <EditorContainer
            className="h-auto min-h-0 flex-1 overscroll-contain"
            variant="default"
          >
            <Editor
              className="min-h-full"
              placeholder={t('startWriting')}
              variant="demo"
            />
          </EditorContainer>
        </Plate>
      </div>
    </TooltipProvider>
  );
}
