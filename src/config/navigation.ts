export const HOME_DESTINATIONS = [
  { name: 'links', href: '/links' },
  { name: 'blog', href: '/posts' },
  { name: 'projects', href: '/projects' },
  { name: 'photos', href: '/photos' },
] as const;

export const SITE_NAVIGATION = [
  { name: 'profile', href: '/' },
  ...HOME_DESTINATIONS,
] as const;

export const DUCKFOLIO_URL = 'https://github.com/Yorlg/Duckfolio';
