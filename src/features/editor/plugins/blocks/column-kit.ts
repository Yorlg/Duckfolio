'use client';

import { ColumnItemPlugin, ColumnPlugin } from '@platejs/layout/react';

import {
  ColumnElement,
  ColumnGroupElement,
} from '@/features/editor/nodes/interactive/ColumnNode';

export const ColumnKit = [
  ColumnPlugin.withComponent(ColumnGroupElement),
  ColumnItemPlugin.withComponent(ColumnElement),
];
