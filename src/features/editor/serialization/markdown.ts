import { serializeMd } from '@platejs/markdown';
import type { Value } from 'platejs';

export const emptyValue: Value = [{ children: [{ text: '' }], type: 'p' }];
const transientNodeTypes = new Set(['aiChat']);
const transientPropertyNames = new Set([
  'ai',
  'aiChat',
  'comment',
  'suggestion',
]);

export function safeSerializeEditor(editor: unknown, fallback: string) {
  try {
    const slateEditor = editor as Parameters<typeof serializeMd>[0] & {
      children?: Value;
    };
    const value = Array.isArray(slateEditor.children)
      ? sanitizeValue(slateEditor.children)
      : undefined;

    return serializeMd(slateEditor, {
      preserveEmptyParagraphs: true,
      value,
    }).trimEnd();
  } catch (error) {
    console.error('Plate markdown serialize failed', error);

    return fallback;
  }
}

function sanitizeValue(value: Value): Value {
  const sanitized = value
    .flatMap((node) => sanitizeNode(node))
    .flatMap((node) =>
      isTextNode(node) ? [{ children: [node], type: 'p' }] : [node],
    );

  return sanitized.length ? (sanitized as Value) : emptyValue;
}

function sanitizeNode(node: unknown): unknown[] {
  if (!node || typeof node !== 'object') {
    return [];
  }

  const source = node as Record<string, unknown>;

  const next: Record<string, unknown> = {};

  Object.entries(source).forEach(([key, value]) => {
    if (
      transientPropertyNames.has(key) ||
      key.startsWith('comment_') ||
      key.startsWith('suggestion_')
    ) {
      return;
    }

    next[key] = value;
  });

  if (Array.isArray(source.children)) {
    const children = source.children.flatMap((child) => sanitizeNode(child));
    next.children = children.length ? children : [{ text: '' }];
  }

  if (typeof source.type === 'string' && transientNodeTypes.has(source.type)) {
    const children = Array.isArray(next.children) ? next.children : [];

    if (!children.length) {
      return [];
    }

    return children.flatMap((child) =>
      isTextNode(child) ? [{ children: [child], type: 'p' }] : [child],
    );
  }

  return [next];
}

function isTextNode(node: unknown): node is { text: string } {
  return (
    !!node &&
    typeof node === 'object' &&
    'text' in node &&
    typeof (node as { text?: unknown }).text === 'string'
  );
}
