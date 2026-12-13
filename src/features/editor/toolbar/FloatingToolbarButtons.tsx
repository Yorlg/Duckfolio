'use client';

import * as React from 'react';

import {
  BoldIcon,
  Code2Icon,
  ItalicIcon,
  StrikethroughIcon,
  UnderlineIcon,
  WandSparklesIcon,
} from 'lucide-react';
import { KEYS } from 'platejs';
import { useEditorReadOnly } from 'platejs/react';

import { AIToolbarButton } from '@/features/editor/toolbar/buttons/AIToolbarButton';
import { CommentToolbarButton } from '@/features/editor/toolbar/buttons/CommentToolbarButton';
import { InlineEquationToolbarButton } from '@/features/editor/toolbar/buttons/EquationToolbarButton';
import { LinkToolbarButton } from '@/features/editor/toolbar/buttons/LinkToolbarButton';
import { MarkToolbarButton } from '@/features/editor/toolbar/buttons/MarkToolbarButton';
import { MoreToolbarButton } from '@/features/editor/toolbar/buttons/MoreToolbarButton';
import { SuggestionToolbarButton } from '@/features/editor/toolbar/buttons/SuggestionToolbarButton';
import { ToolbarGroup } from './Toolbar';
import { TurnIntoToolbarButton } from '@/features/editor/toolbar/buttons/TurnIntoToolbarButton';

export function FloatingToolbarButtons() {
  const readOnly = useEditorReadOnly();

  return (
    <>
      {!readOnly && (
        <>
          <ToolbarGroup>
            <AIToolbarButton tooltip="AI commands">
              <WandSparklesIcon />
              Ask AI
            </AIToolbarButton>
          </ToolbarGroup>

          <ToolbarGroup>
            <TurnIntoToolbarButton />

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

            <InlineEquationToolbarButton />

            <LinkToolbarButton />
          </ToolbarGroup>
        </>
      )}

      <ToolbarGroup>
        <CommentToolbarButton />
        <SuggestionToolbarButton />

        {!readOnly && <MoreToolbarButton />}
      </ToolbarGroup>
    </>
  );
}
