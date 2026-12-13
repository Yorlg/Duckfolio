import 'server-only';
import { isPhotoPath } from '@/features/photos/server/paths';
import { z } from 'zod';
import { AdminHttpError } from '@/server/http/error';

export class PhotoRequestError extends AdminHttpError {
  constructor(code: string) {
    super(code, 400, code);
  }
}

export function photoTimestamp(timestamp: unknown): Date {
  if (timestamp === undefined) return new Date();
  if (
    typeof timestamp !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(timestamp)
  ) {
    throw new PhotoRequestError('invalidPhotoTimestamp');
  }
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== timestamp) {
    throw new PhotoRequestError('invalidPhotoTimestamp');
  }
  return date;
}

export function nextPhotoSequence(prefix: string, names: string[]): bigint {
  const pattern = new RegExp(`^${prefix}-(\\d+)(?:\\.|$)`, 'i');
  let next = BigInt(1);
  for (const name of names) {
    const match = name.match(pattern);
    if (!match) continue;
    const sequence = BigInt(match[1]);
    if (sequence >= next) next = sequence + BigInt(1);
  }
  return next;
}

const editsSchema = z
  .array(
    z.object({
      id: z.string().refine(isPhotoPath),
      alt: z.string().max(10000),
      hidden: z.boolean(),
    }),
  )
  .refine((items) => {
    const ids = new Set<string>();
    for (const { id } of items) {
      if (ids.has(id)) return false;
      ids.add(id);
    }
    return true;
  });

export function parsePhotoEdits(input: unknown) {
  const parsed = editsSchema.safeParse(input);
  if (!parsed.success) throw new PhotoRequestError('invalidPhotoList');
  return parsed.data;
}
