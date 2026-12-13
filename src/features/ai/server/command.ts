import 'server-only';

import type { ChatMessage, ToolName } from '@/features/ai/types';
import type { NextRequest } from 'next/server';

import {
  type LanguageModel,
  type UIMessageStreamWriter,
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateText,
  Output,
  safeValidateUIMessages,
  streamText,
  tool,
} from 'ai';
import { NextResponse } from 'next/server';
import {
  ElementApi,
  RangeApi,
  type SlateEditor,
  type TRange,
  type Value,
  createSlateEditor,
  nanoid,
} from 'platejs';
import { z } from 'zod';

import { BaseEditorKit } from '@/features/editor/editor-base-kit';
import { createAiModelFactory } from './model-provider';
import { failedAiRequest, providerSettings } from './request';
import { markdownJoinerTransform } from './markdown-joiner-transform';

import { buildEditTableMultiCellPrompt } from '@/features/ai/server/prompts/edit-table';
import { getChooseToolPrompt } from '@/features/ai/server/prompts/choose-tool';
import { getCommentPrompt } from '@/features/ai/server/prompts/comment';
import { getEditPrompt } from '@/features/ai/server/prompts/edit';
import { getGeneratePrompt } from '@/features/ai/server/prompts/generate';

const commandInput = providerSettings.extend({
  ctx: z.object({
    children: z.custom<Value>(ElementApi.isElementList),
    selection: z.custom<TRange>(RangeApi.isRange).nullish(),
    toolName: z.enum(['comment', 'edit', 'generate']).nullish(),
  }),
  messages: z.unknown(),
});

export async function streamCommand(req: NextRequest) {
  const parsed = commandInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failedAiRequest();
  const { ctx, model, messages } = parsed.data;
  const ai = createAiModelFactory(parsed.data);
  if (!ai) {
    return NextResponse.json({ error: 'Missing AI API key.' }, { status: 401 });
  }
  const validated = await safeValidateUIMessages<ChatMessage>({ messages });
  if (!validated.success) return failedAiRequest();
  const messagesRaw = validated.data;
  const { children, selection, toolName: toolNameParam } = ctx;
  try {
    const editor = createSlateEditor({
      plugins: BaseEditorKit,
      selection,
      value: children,
    });
    const isSelecting = editor.api.isExpanded();
    const primaryModelId = ai.primaryModelId(model);
    const selectionModelId = ai.isOpenAICompatible
      ? primaryModelId
      : 'google/gemini-2.5-flash';
    const stream = createUIMessageStream<ChatMessage>({
      execute: async ({ writer }) => {
        let toolName = toolNameParam;

        if (!toolName) {
          const prompt = getChooseToolPrompt({
            isSelecting,
            messages: messagesRaw,
          });

          const enumOptions: ToolName[] = isSelecting
            ? ['generate', 'edit', 'comment']
            : ['generate', 'comment'];
          const modelId = model || selectionModelId;

          const { output: AIToolName } = await generateText({
            model: ai.model(modelId),
            output: Output.choice({ options: enumOptions }),
            prompt,
          });

          writer.write({
            data: AIToolName,
            type: 'data-toolName',
          });

          toolName = AIToolName;
        }

        const stream = streamText({
          experimental_transform: markdownJoinerTransform(),
          model: ai.model(primaryModelId),
          // Not used
          prompt: '',
          tools: {
            comment: getCommentTool(editor, {
              messagesRaw,
              model: ai.model(selectionModelId),
              writer,
            }),
            table: getTableTool(editor, {
              messagesRaw,
              model: ai.model(selectionModelId),
              writer,
            }),
          },
          prepareStep: async (step) => {
            if (toolName === 'comment') {
              return {
                ...step,
                toolChoice: { toolName: 'comment', type: 'tool' },
              };
            }

            if (toolName === 'edit') {
              const [editPrompt, editType] = getEditPrompt(editor, {
                isSelecting,
                messages: messagesRaw,
              });

              // Table editing uses the table tool
              if (editType === 'table') {
                return {
                  ...step,
                  toolChoice: { toolName: 'table', type: 'tool' },
                };
              }

              return {
                ...step,
                activeTools: [],
                model:
                  editType === 'selection'
                    ? // The selection task is more challenging, so Gateway uses Gemini when available.
                      ai.model(selectionModelId)
                    : ai.model(primaryModelId),
                messages: [
                  {
                    content: editPrompt,
                    role: 'user',
                  },
                ],
              };
            }

            if (toolName === 'generate') {
              const generatePrompt = getGeneratePrompt(editor, {
                isSelecting,
                messages: messagesRaw,
              });

              return {
                ...step,
                activeTools: [],
                messages: [
                  {
                    content: generatePrompt,
                    role: 'user',
                  },
                ],
                model: ai.model(primaryModelId),
              };
            }
          },
        });

        writer.merge(stream.toUIMessageStream({ sendFinish: false }));
      },
    });

    return createUIMessageStreamResponse({ stream });
  } catch {
    return failedAiRequest();
  }
}

const getCommentTool = (
  editor: SlateEditor,
  {
    messagesRaw,
    model,
    writer,
  }: {
    messagesRaw: ChatMessage[];
    model: LanguageModel;
    writer: UIMessageStreamWriter<ChatMessage>;
  },
) =>
  tool({
    description: 'Comment on the content',
    inputSchema: z.object({}),
    strict: true,
    execute: async () => {
      const commentSchema = z.object({
        blockId: z
          .string()
          .describe(
            'The id of the starting block. If the comment spans multiple blocks, use the id of the first block.',
          ),
        comment: z
          .string()
          .describe('A brief comment or explanation for this fragment.'),
        content: z
          .string()
          .describe(
            String.raw`The original document fragment to be commented on.It can be the entire block, a small part within a block, or span multiple blocks. If spanning multiple blocks, separate them with two \n\n.`,
          ),
      });

      const { partialOutputStream } = streamText({
        model,
        output: Output.array({ element: commentSchema }),
        prompt: getCommentPrompt(editor, {
          messages: messagesRaw,
        }),
      });

      let lastLength = 0;

      for await (const partialArray of partialOutputStream) {
        for (let i = lastLength; i < partialArray.length; i++) {
          const comment = partialArray[i];
          const commentDataId = nanoid();

          writer.write({
            id: commentDataId,
            data: {
              comment,
              status: 'streaming',
            },
            type: 'data-comment',
          });
        }

        lastLength = partialArray.length;
      }

      writer.write({
        id: nanoid(),
        data: {
          comment: null,
          status: 'finished',
        },
        type: 'data-comment',
      });
    },
  });

const getTableTool = (
  editor: SlateEditor,
  {
    messagesRaw,
    model,
    writer,
  }: {
    messagesRaw: ChatMessage[];
    model: LanguageModel;
    writer: UIMessageStreamWriter<ChatMessage>;
  },
) =>
  tool({
    description: 'Edit table cells',
    inputSchema: z.object({}),
    strict: true,
    execute: async () => {
      const cellUpdateSchema = z.object({
        content: z
          .string()
          .describe(
            String.raw`The new content for the cell. Can contain multiple paragraphs separated by \n\n.`,
          ),
        id: z.string().describe('The id of the table cell to update.'),
      });

      const { partialOutputStream } = streamText({
        model,
        output: Output.array({ element: cellUpdateSchema }),
        prompt: buildEditTableMultiCellPrompt(editor, messagesRaw),
      });

      let lastLength = 0;

      for await (const partialArray of partialOutputStream) {
        for (let i = lastLength; i < partialArray.length; i++) {
          const cellUpdate = partialArray[i];

          writer.write({
            id: nanoid(),
            data: {
              cellUpdate,
              status: 'streaming',
            },
            type: 'data-table',
          });
        }

        lastLength = partialArray.length;
      }

      writer.write({
        id: nanoid(),
        data: {
          cellUpdate: null,
          status: 'finished',
        },
        type: 'data-table',
      });
    },
  });
