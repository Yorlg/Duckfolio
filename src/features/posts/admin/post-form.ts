import { toDatetimeLocal } from './post-dates';

export interface PostFormState {
  content: string;
  date: string;
  description: string;
  draft: boolean;
  slug: string;
  tags: string;
  title: string;
}

export function createEmptyPostForm(): PostFormState {
  return {
    content: '',
    date: toDatetimeLocal(),
    description: '',
    draft: false,
    slug: '',
    tags: '',
    title: '',
  };
}
