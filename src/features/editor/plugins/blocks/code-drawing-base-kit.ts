import { BaseCodeDrawingPlugin } from '@platejs/code-drawing';

import { CodeDrawingElementStatic } from '@/features/editor/nodes/static/CodeDrawingNodeStatic';

export const BaseCodeDrawingKit = [
  BaseCodeDrawingPlugin.configure({
    node: { component: CodeDrawingElementStatic },
  }),
];
