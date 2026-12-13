'use client';

import { TrailingBlockPlugin } from 'platejs';

import { AIKit } from '@/features/editor/plugins/ai/ai-kit';
import { AlignKit } from '@/features/editor/plugins/formatting/align-kit';
import { AutoformatKit } from '@/features/editor/plugins/formatting/autoformat-kit';
import { BasicBlocksKit } from '@/features/editor/plugins/basic/basic-blocks-kit';
import { BasicMarksKit } from '@/features/editor/plugins/basic/basic-marks-kit';
import { BlockMenuKit } from '@/features/editor/plugins/interaction/block-menu-kit';
import { BlockPlaceholderKit } from '@/features/editor/plugins/interaction/block-placeholder-kit';
import { CalloutKit } from '@/features/editor/plugins/blocks/callout-kit';
import { CodeBlockKit } from '@/features/editor/plugins/blocks/code-block-kit';
import { ColumnKit } from '@/features/editor/plugins/blocks/column-kit';
import { CommentKit } from '@/features/editor/plugins/collaboration/comment-kit';
import { CopilotKit } from '@/features/editor/plugins/ai/copilot-kit';
import { CursorOverlayKit } from '@/features/editor/plugins/interaction/cursor-overlay-kit';
import { DateKit } from '@/features/editor/plugins/blocks/date-kit';
import { DiscussionKit } from '@/features/editor/plugins/collaboration/discussion-kit';
import { DndKit } from '@/features/editor/plugins/interaction/dnd-kit';
import { DocxKit } from '@/features/editor/plugins/serialization/docx-kit';
import { EmojiKit } from '@/features/editor/plugins/interaction/emoji-kit';
import { ExitBreakKit } from '@/features/editor/plugins/interaction/exit-break-kit';
import { FixedToolbarKit } from '@/features/editor/plugins/toolbar/fixed-toolbar-kit';
import { FloatingToolbarKit } from '@/features/editor/plugins/toolbar/floating-toolbar-kit';
import { FontKit } from '@/features/editor/plugins/formatting/font-kit';
import { LineHeightKit } from '@/features/editor/plugins/formatting/line-height-kit';
import { LinkKit } from '@/features/editor/plugins/blocks/link-kit';
import { ListKit } from '@/features/editor/plugins/blocks/list-kit';
import { MarkdownKit } from '@/features/editor/plugins/serialization/markdown-kit';
import { MathKit } from '@/features/editor/plugins/blocks/math-kit';
import { MediaKit } from '@/features/editor/plugins/media/media-kit';
import { MentionKit } from '@/features/editor/plugins/collaboration/mention-kit';
import { SlashKit } from '@/features/editor/plugins/interaction/slash-kit';
import { SuggestionKit } from '@/features/editor/plugins/collaboration/suggestion-kit';
import { TableKit } from '@/features/editor/plugins/blocks/table-kit';
import { TocKit } from '@/features/editor/plugins/blocks/toc-kit';
import { ToggleKit } from '@/features/editor/plugins/blocks/toggle-kit';

export const EditorKit = [
  ...CopilotKit,
  ...AIKit,

  // Elements
  ...BasicBlocksKit,
  ...CodeBlockKit,
  ...TableKit,
  ...ToggleKit,
  ...TocKit,
  ...MediaKit,
  ...CalloutKit,
  ...ColumnKit,
  ...MathKit,
  ...DateKit,
  ...LinkKit,
  ...MentionKit,

  // Marks
  ...BasicMarksKit,
  ...FontKit,

  // Block Style
  ...ListKit,
  ...AlignKit,
  ...LineHeightKit,

  // Collaboration
  ...DiscussionKit,
  ...CommentKit,
  ...SuggestionKit,

  // Editing
  ...SlashKit,
  ...AutoformatKit,
  ...CursorOverlayKit,
  ...BlockMenuKit,
  ...DndKit,
  ...EmojiKit,
  ...ExitBreakKit,
  TrailingBlockPlugin,

  // Parsers
  ...DocxKit,
  ...MarkdownKit,

  // UI
  ...BlockPlaceholderKit,
  ...FixedToolbarKit,
  ...FloatingToolbarKit,
];
