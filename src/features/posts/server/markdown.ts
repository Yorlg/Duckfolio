import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkHtml from 'remark-html';

export async function renderMarkdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm)
    .use(remarkHtml, { sanitize: true })
    .process(markdown);

  return result.toString();
}

export async function get404Content(): Promise<{ htmlContent: string }> {
  try {
    const source = await fs.readFile(
      path.join(process.cwd(), 'posts', '404.md'),
      'utf8',
    );
    return { htmlContent: await renderMarkdownToHtml(matter(source).content) };
  } catch {
    return { htmlContent: '<h1>404</h1><p>页面未找到</p>' };
  }
}
