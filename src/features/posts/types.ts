export interface PostMetadata {
  date: string;
  description: string;
  draft: boolean;
  slug: string;
  tags: string[];
  title: string;
}

export interface PostSummary extends Omit<PostMetadata, 'draft'> {
  readingTime: string;
}

export interface BlogPost extends PostSummary {
  content: string;
}

export interface AdminPostSummary extends PostMetadata {
  path: string;
  updatedAt?: string;
}

export interface AdminPostDetail extends AdminPostSummary {
  content: string;
}
