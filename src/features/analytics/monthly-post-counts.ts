import type { AdminPostSummary } from '@/features/posts/types';

export function getMonthlyPostCounts(
  posts: AdminPostSummary[],
  language: 'zh-CN' | 'en',
) {
  const now = new Date();
  const firstMonth = now.getFullYear() * 12 + now.getMonth() - 5;
  const months = Array.from({ length: 6 }, (_, index) => ({
    count: 0,
    label: new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1,
    ).toLocaleDateString(language, { month: 'short' }),
  }));

  for (const post of posts) {
    const date = new Date(post.date);
    const index = date.getFullYear() * 12 + date.getMonth() - firstMonth;
    if (index >= 0 && index < months.length) months[index].count++;
  }
  return months;
}
