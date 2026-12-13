export interface AvatarTheme {
  avatar: string;
  primary: string;
  secondary: string;
}

export function validAvatarTheme(
  theme: AvatarTheme | undefined,
  avatar: string,
): theme is AvatarTheme {
  return Boolean(
    theme &&
    theme.avatar === avatar &&
    /^#[\da-f]{6}$/i.test(theme.primary) &&
    /^#[\da-f]{6}$/i.test(theme.secondary),
  );
}
