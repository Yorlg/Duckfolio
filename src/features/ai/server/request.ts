import 'server-only';
import { z } from 'zod';

// Compatible providers also run on localhost or a literal IP address.
export const providerURL = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/ }));
export const providerSettings = z.object({
  apiKey: z.string().trim().optional(),
  baseURL: z.union([providerURL, z.string().trim().length(0)]).optional(),
  model: z.string().trim().optional(),
});
export type ProviderSettings = z.output<typeof providerSettings>;

export function failedAiRequest() {
  return Response.json(
    { error: 'Failed to process AI request' },
    { status: 500 },
  );
}
