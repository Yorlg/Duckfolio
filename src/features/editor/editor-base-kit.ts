import { BaseAlignKit } from '@/features/editor/plugins/formatting/align-base-kit';
import { BaseBasicBlocksKit } from '@/features/editor/plugins/basic/basic-blocks-base-kit';
import { BaseBasicMarksKit } from '@/features/editor/plugins/basic/basic-marks-base-kit';
import { BaseCalloutKit } from '@/features/editor/plugins/blocks/callout-base-kit';
import { BaseCodeBlockKit } from '@/features/editor/plugins/blocks/code-block-base-kit';
import { BaseColumnKit } from '@/features/editor/plugins/blocks/column-base-kit';
import { BaseCommentKit } from '@/features/editor/plugins/collaboration/comment-base-kit';
import { BaseDateKit } from '@/features/editor/plugins/blocks/date-base-kit';
import { BaseFootnoteKit } from '@/features/editor/plugins/blocks/footnote-base-kit';
import { BaseFontKit } from '@/features/editor/plugins/formatting/font-base-kit';
import { BaseLineHeightKit } from '@/features/editor/plugins/formatting/line-height-base-kit';
import { BaseLinkKit } from '@/features/editor/plugins/blocks/link-base-kit';
import { BaseListKit } from '@/features/editor/plugins/blocks/list-base-kit';
import { MarkdownKit } from '@/features/editor/plugins/serialization/markdown-kit';
import { BaseMathKit } from '@/features/editor/plugins/blocks/math-base-kit';
import { BaseMediaKit } from '@/features/editor/plugins/media/media-base-kit';
import { BaseMentionKit } from '@/features/editor/plugins/collaboration/mention-base-kit';
import { BaseSuggestionKit } from '@/features/editor/plugins/collaboration/suggestion-base-kit';
import { BaseTableKit } from '@/features/editor/plugins/blocks/table-base-kit';
import { BaseTocKit } from '@/features/editor/plugins/blocks/toc-base-kit';
import { BaseToggleKit } from '@/features/editor/plugins/blocks/toggle-base-kit';

export const BaseEditorKit = [
  ...BaseBasicBlocksKit,
  ...BaseCodeBlockKit,
  ...BaseTableKit,
  ...BaseToggleKit,
  ...BaseTocKit,
  ...BaseMediaKit,
  ...BaseCalloutKit,
  ...BaseColumnKit,
  ...BaseMathKit,
  ...BaseDateKit,
  ...BaseLinkKit,
  ...BaseMentionKit,
  ...BaseBasicMarksKit,
  ...BaseFontKit,
  ...BaseListKit,
  ...BaseAlignKit,
  ...BaseLineHeightKit,
  ...BaseCommentKit,
  ...BaseSuggestionKit,
  ...MarkdownKit,
  ...BaseFootnoteKit,
];
