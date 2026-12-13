import 'server-only';

import { z } from 'zod';
import { providerURL } from './request';

const modelRequest = z.object({
  apiKey: z.string().trim().min(1),
  baseURL: providerURL,
});
const modelList = z.object({
  data: z.array(z.object({ id: z.string().trim().min(1) }).catch({ id: '' })),
});

function getModelsUrl(baseURL: string) {
  return `${baseURL.replace(/\/+$/, '')}/models`;
}

export async function listModels(request: Request) {
  try {
    const parsed = modelRequest.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json(
        { message: '请先填写 AI API Key 和 Base URL。', models: [] },
        { status: 400 },
      );
    }

    const { apiKey, baseURL } = parsed.data;
    const response = await fetch(getModelsUrl(baseURL), {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      method: 'GET',
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      return Response.json(
        {
          message:
            typeof data?.error?.message === 'string'
              ? data.error.message
              : typeof data?.message === 'string'
                ? data.message
                : `模型列表读取失败（${response.status}）。`,
          models: [],
        },
        { status: response.status },
      );
    }

    const list = modelList.safeParse(data);
    const models = list.success
      ? list.data.data
          .filter(({ id }) => id)
          .map(({ id }) => ({ label: id, value: id }))
      : [];

    return Response.json({ models });
  } catch (error) {
    return Response.json(
      {
        message: error instanceof Error ? error.message : '模型列表读取失败。',
        models: [],
      },
      { status: 500 },
    );
  }
}
