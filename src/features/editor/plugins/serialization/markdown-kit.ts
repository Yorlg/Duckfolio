import {
  BaseFootnoteDefinitionPlugin,
  BaseFootnoteReferencePlugin,
} from '@platejs/footnote';
import {
  type MarkdownConfig,
  MarkdownPlugin,
  remarkMdx,
  remarkMention,
} from '@platejs/markdown';
import { KEYS } from 'platejs';
import remarkEmoji from 'remark-emoji';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

// Plate always supplies a Markdown root, but its plugin list accepts generic nodes.
const emojiPlugin = remarkEmoji as unknown as MarkdownConfig['options']['remarkPlugins'][number];

export const MarkdownKit = [
  BaseFootnoteReferencePlugin,
  BaseFootnoteDefinitionPlugin,
  MarkdownPlugin.configure({
    options: {
      plainMarks: [KEYS.suggestion, KEYS.comment],
      remarkPlugins: [
        remarkMath,
        remarkGfm,
        emojiPlugin,
        remarkMdx,
        remarkMention,
      ],
    },
  }),
];
