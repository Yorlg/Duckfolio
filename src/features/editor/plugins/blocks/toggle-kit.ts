'use client';

import { TogglePlugin } from '@platejs/toggle/react';

import { IndentKit } from '@/features/editor/plugins/formatting/indent-kit';
import { ToggleElement } from '@/features/editor/nodes/interactive/ToggleNode';

export const ToggleKit = [
  ...IndentKit,
  TogglePlugin.withComponent(ToggleElement),
];
