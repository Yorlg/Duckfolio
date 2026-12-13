import { PostList } from '@/features/posts/components/PostList';
import { getAllPosts } from '@/features/posts/server/queries';

export default function PostsPage() {
  return <PostList posts={getAllPosts()} />;
}
