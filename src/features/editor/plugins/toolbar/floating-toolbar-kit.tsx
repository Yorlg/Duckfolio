'use client';

import { createPlatePlugin } from 'platejs/react';

import { FloatingToolbar } from '@/features/editor/toolbar/FloatingToolbar';
import { FloatingToolbarButtons } from '@/features/editor/toolbar/FloatingToolbarButtons';

export const FloatingToolbarKit = [
  createPlatePlugin({
    key: 'floating-toolbar',
    render: {
      afterEditable: () => (
        <FloatingToolbar>
          <FloatingToolbarButtons />
        </FloatingToolbar>
      ),
    },
  }),
];
