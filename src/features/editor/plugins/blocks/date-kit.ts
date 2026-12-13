'use client';

import { DatePlugin } from '@platejs/date/react';

import { DateElement } from '@/features/editor/nodes/interactive/DateNode';

export const DateKit = [DatePlugin.withComponent(DateElement)];
