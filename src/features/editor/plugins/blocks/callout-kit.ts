'use client';

import { CalloutPlugin } from '@platejs/callout/react';

import { CalloutElement } from '@/features/editor/nodes/interactive/CalloutNode';

export const CalloutKit = [CalloutPlugin.withComponent(CalloutElement)];
