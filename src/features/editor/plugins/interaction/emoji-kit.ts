'use client';

import emojiMartData from '@emoji-mart/data/sets/15/native.json';
import { EmojiInputPlugin, EmojiPlugin } from '@platejs/emoji/react';

import { EmojiInputElement } from '@/features/editor/nodes/interactive/EmojiNode';

export const EmojiKit = [
  EmojiPlugin.configure({
    options: { data: emojiMartData },
  }),
  EmojiInputPlugin.withComponent(EmojiInputElement),
];
