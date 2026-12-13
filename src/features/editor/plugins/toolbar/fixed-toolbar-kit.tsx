'use client';

import { createPlatePlugin } from 'platejs/react';

import { FixedToolbar } from '@/features/editor/toolbar/FixedToolbar';
import { FixedToolbarButtons } from '@/features/editor/toolbar/FixedToolbarButtons';

export const FixedToolbarKit = [
  createPlatePlugin({
    key: 'fixed-toolbar',
    render: {
      beforeEditable: () => (
        <FixedToolbar>
          <FixedToolbarButtons />
        </FixedToolbar>
      ),
    },
  }),
];
