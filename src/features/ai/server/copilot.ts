import 'server-only';

import type { NextRequest } from 'next/server';

import { generateText } from 'ai';
import { NextResponse } from 'next/server';

import { z } from 'zod';
import { createAiModelFactory } from './model-provider';
import { failedAiRequest, providerSettings } from './request';

const completionInput = providerSettings.extend({
  prompt: z.string().optional(),
  system: z.string().optional(),
});

export async function completeText(req: NextRequest) {
  const parsed = completionInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failedAiRequest();
  const { model, prompt, system } = parsed.data;
  const ai = createAiModelFactory(parsed.data);

  if (!ai) {
    return NextResponse.json({ error: 'Missing AI API key.' }, { status: 401 });
  }

  if (prompt === undefined) return failedAiRequest();
  try {
    const result = await generateText({
      abortSignal: req.signal,
      maxOutputTokens: 50,
      model: ai.model(model),
      prompt,
      system,
      temperature: 0.7,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(null, { status: 408 });
    }

    return failedAiRequest();
  }
}
