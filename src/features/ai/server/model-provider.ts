import 'server-only';

import { getAiConfig } from '@/server/env';
import { createGateway } from '@ai-sdk/gateway';
import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModel } from 'ai';
import type { ProviderSettings } from './request';

const DEFAULT_GATEWAY_MODEL = 'openai/gpt-4o-mini';
const DEFAULT_OPENAI_COMPATIBLE_MODEL = 'gpt-4o-mini';

function clean(value?: string) {
  const trimmed = value?.trim();

  return trimmed || undefined;
}

function toGatewayModelId(modelId?: string) {
  const resolved = modelId ?? DEFAULT_GATEWAY_MODEL;

  return resolved.includes('/') ? resolved : `openai/${resolved}`;
}

function toOpenAICompatibleModelId(modelId?: string) {
  const resolved = modelId ?? DEFAULT_OPENAI_COMPATIBLE_MODEL;

  if (!resolved.includes('/')) {
    return resolved;
  }

  const [, modelName] = resolved.split('/');

  return modelName || DEFAULT_OPENAI_COMPATIBLE_MODEL;
}

export function createAiModelFactory({
  apiKey: requestApiKey,
  baseURL: requestBaseURL,
}: ProviderSettings) {
  const defaults = getAiConfig();
  const configuredURL = clean(defaults.baseURL);
  const baseURL = clean(requestBaseURL) ?? configuredURL;
  // A caller-supplied endpoint must never receive the server's key.
  const apiKey =
    clean(requestApiKey) ??
    (baseURL === configuredURL ? clean(defaults.apiKey) : undefined);
  const defaultModel = clean(defaults.model);

  if (!apiKey) {
    return null;
  }

  if (baseURL) {
    const provider = createOpenAI({
      apiKey,
      baseURL,
      name: 'openai-compatible',
    });

    return {
      isOpenAICompatible: true,
      model(modelId?: string): LanguageModel {
        return provider(
          toOpenAICompatibleModelId(clean(modelId) ?? defaultModel),
        ) as LanguageModel;
      },
      primaryModelId(modelId?: string) {
        return toOpenAICompatibleModelId(clean(modelId) ?? defaultModel);
      },
    };
  }

  const provider = createGateway({ apiKey });

  return {
    isOpenAICompatible: false,
    model(modelId?: string): LanguageModel {
      return provider(
        toGatewayModelId(clean(modelId) ?? defaultModel),
      ) as LanguageModel;
    },
    primaryModelId(modelId?: string) {
      return toGatewayModelId(clean(modelId) ?? defaultModel);
    },
  };
}
