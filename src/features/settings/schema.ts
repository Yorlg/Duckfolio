import { z } from 'zod';
import { validAvatarTheme } from '@/lib/avatar-theme';
// Settings previously accepted loosely typed fields and omitted lists. Normalize
// those values instead of coercing null to the literal string "null".
const text = z
  .unknown()
  .transform((value) => String(value || ''))
  .default('');
const optionalText = z
  .unknown()
  .transform((value) => (value ? String(value) : undefined))
  .optional();
const themeSchema = z.object({
  avatar: z.string(),
  primary: z.string(),
  secondary: z.string(),
});
const profileSchema = z
  .object({
    avatar: text,
    bio: text,
    name: text,
    style: z
      .unknown()
      .transform((value) =>
        value === 'minimal' ? ('minimal' as const) : ('classic' as const),
      )
      .default('classic'),
    theme: z
      .unknown()
      .transform((value) => {
        const theme = themeSchema.safeParse(value);
        return theme.success ? theme.data : undefined;
      })
      .optional(),
  })
  .transform((profile) => ({
    ...profile,
    theme: validAvatarTheme(profile.theme, profile.avatar)
      ? profile.theme
      : undefined,
  }));

function list<T extends z.ZodType>(item: T) {
  return z.preprocess((value) => value || [], z.array(item)).default([]);
}

const projectSchema = z.object({
  description: optionalText,
  icon: optionalText,
  id: text,
  title: text,
  url: text,
});
export const settingsSchema = z.object({
  profile: z
    .preprocess(
      (profile) => (profile && typeof profile === 'object' ? profile : {}),
      profileSchema,
    )
    .prefault({}),
  projectSections: list(
    z.object({ id: text, projects: list(projectSchema), title: text }),
  ),
  socialLinks: list(
    z.object({ icon: text, id: text, platform: text, url: text }),
  ),
  websiteLinks: list(
    z.object({ description: optionalText, id: text, title: text, url: text }),
  ),
});

export function parseSettings(input: unknown) {
  const result = settingsSchema.safeParse(input);
  if (!result.success) throw new Error('配置保存失败。');
  return result.data;
}
