'use client';

import * as React from 'react';

import {
  ArrowUpToLineIcon,
  BaselineIcon,
  BoldIcon,
  Code2Icon,
  HighlighterIcon,
  ItalicIcon,
  PaintBucketIcon,
  StrikethroughIcon,
  UnderlineIcon,
  WandSparklesIcon,
} from 'lucide-react';
import { KEYS } from 'platejs';
import { useEditorReadOnly } from 'platejs/react';

import { AIToolbarButton } from '@/features/editor/toolbar/buttons/AIToolbarButton';
import { AlignToolbarButton } from '@/features/editor/toolbar/buttons/AlignToolbarButton';
import { CommentToolbarButton } from '@/features/editor/toolbar/buttons/CommentToolbarButton';
import { EmojiToolbarButton } from '@/features/editor/toolbar/buttons/EmojiToolbarButton';
import { ExportToolbarButton } from '@/features/editor/toolbar/buttons/ExportToolbarButton';
import { FontColorToolbarButton } from '@/features/editor/toolbar/buttons/FontColorToolbarButton';
import { FontSizeToolbarButton } from '@/features/editor/toolbar/buttons/FontSizeToolbarButton';
import {
  RedoToolbarButton,
  UndoToolbarButton,
} from '@/features/editor/toolbar/buttons/HistoryToolbarButton';
import { ImportToolbarButton } from '@/features/editor/toolbar/buttons/ImportToolbarButton';
import {
  IndentToolbarButton,
  OutdentToolbarButton,
} from '@/features/editor/toolbar/buttons/IndentToolbarButton';
import { InsertToolbarButton } from '@/features/editor/toolbar/buttons/InsertToolbarButton';
import { LineHeightToolbarButton } from '@/features/editor/toolbar/buttons/LineHeightToolbarButton';
import { LinkToolbarButton } from '@/features/editor/toolbar/buttons/LinkToolbarButton';
import {
  BulletedListToolbarButton,
  NumberedListToolbarButton,
  TodoListToolbarButton,
} from '@/features/editor/toolbar/buttons/ListToolbarButton';
import { MarkToolbarButton } from '@/features/editor/toolbar/buttons/MarkToolbarButton';
import { MediaToolbarButton } from '@/features/editor/toolbar/buttons/MediaToolbarButton';
import { ModeToolbarButton } from '@/features/editor/toolbar/buttons/ModeToolbarButton';
import { MoreToolbarButton } from '@/features/editor/toolbar/buttons/MoreToolbarButton';
import { TableToolbarButton } from '@/features/editor/toolbar/buttons/TableToolbarButton';
import { ToggleToolbarButton } from '@/features/editor/toolbar/buttons/ToggleToolbarButton';
import { ToolbarGroup } from './Toolbar';
import { TurnIntoToolbarButton } from '@/features/editor/toolbar/buttons/TurnIntoToolbarButton';

export function FixedToolbarButtons() {
  const readOnly = useEditorReadOnly();

  return (
    <div className="flex w-full">
      {!readOnly && (
        <>
          <ToolbarGroup>
            <UndoToolbarButton />
            <RedoToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <AIToolbarButton tooltip="AI commands">
              <WandSparklesIcon />
            </AIToolbarButton>
          </ToolbarGroup>

          <ToolbarGroup>
            <ExportToolbarButton>
              <ArrowUpToLineIcon />
            </ExportToolbarButton>

            <ImportToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <InsertToolbarButton />
            <TurnIntoToolbarButton />
            <FontSizeToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <MarkToolbarButton nodeType={KEYS.bold} tooltip="Bold (⌘+B)">
              <BoldIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.italic} tooltip="Italic (⌘+I)">
              <ItalicIcon />
            </MarkToolbarButton>

            <MarkToolbarButton
              nodeType={KEYS.underline}
              tooltip="Underline (⌘+U)"
            >
              <UnderlineIcon />
            </MarkToolbarButton>

            <MarkToolbarButton
              nodeType={KEYS.strikethrough}
              tooltip="Strikethrough (⌘+⇧+M)"
            >
              <StrikethroughIcon />
            </MarkToolbarButton>

            <MarkToolbarButton nodeType={KEYS.code} tooltip="Code (⌘+E)">
              <Code2Icon />
            </MarkToolbarButton>

            <FontColorToolbarButton nodeType={KEYS.color} tooltip="Text color">
              <BaselineIcon />
            </FontColorToolbarButton>

            <FontColorToolbarButton
              nodeType={KEYS.backgroundColor}
              tooltip="Background color"
            >
              <PaintBucketIcon />
            </FontColorToolbarButton>
          </ToolbarGroup>

          <ToolbarGroup>
            <AlignToolbarButton />

            <NumberedListToolbarButton />
            <BulletedListToolbarButton />
            <TodoListToolbarButton />
            <ToggleToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <LinkToolbarButton />
            <TableToolbarButton />
            <EmojiToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <MediaToolbarButton nodeType={KEYS.img} />
            <MediaToolbarButton nodeType={KEYS.video} />
            <MediaToolbarButton nodeType={KEYS.audio} />
            <MediaToolbarButton nodeType={KEYS.file} />
          </ToolbarGroup>

          <ToolbarGroup>
            <LineHeightToolbarButton />
            <OutdentToolbarButton />
            <IndentToolbarButton />
          </ToolbarGroup>

          <ToolbarGroup>
            <MoreToolbarButton />
          </ToolbarGroup>
        </>
      )}

      <div className="grow" />

      <ToolbarGroup>
        <MarkToolbarButton nodeType={KEYS.highlight} tooltip="Highlight">
          <HighlighterIcon />
        </MarkToolbarButton>
        <CommentToolbarButton />
      </ToolbarGroup>

      <ToolbarGroup>
        <ModeToolbarButton />
      </ToolbarGroup>
    </div>
  );
}
