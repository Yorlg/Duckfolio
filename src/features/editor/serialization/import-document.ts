import type { PlateEditor } from 'platejs/react';
import { MarkdownPlugin } from '@platejs/markdown';
import { getEditorDOMFromHtmlString } from 'platejs/static';
import { toast } from 'sonner';

type ImportType = 'html' | 'markdown';

export async function importDocument(
  editor: PlateEditor,
  file: File,
  format: ImportType | 'docx',
) {
  if (format === 'docx') {
    const [{ importDocx }, data] = await Promise.all([
      import('@platejs/docx-io'),
      file.arrayBuffer(),
    ]);
    const result = await importDocx(editor, data);
    editor.tf.insertNodes(result.nodes as typeof editor.children);
    return;
  }

  const nodes = getFileNodes(editor, await file.text(), format);
  if (nodes.length) editor.tf.insertNodes(nodes);
}

function getFileNodes(editor: PlateEditor, text: string, type: ImportType) {
  if (type === 'html') {
    const editorNode =
      getEditorDOMFromHtmlString(text) ?? getImportableHtmlElement(text);

    if (!editorNode) {
      toast.error('没有找到可导入的 HTML 内容。');

      return [];
    }

    const nodes = editor.api.html.deserialize({
      element: editorNode,
    });

    return nodes;
  }

  if (type === 'markdown') {
    return editor.getApi(MarkdownPlugin).markdown.deserialize(text);
  }

  return [];
}

function getImportableHtmlElement(text: string) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const articleContent = doc.getElementById('article-content');

  if (articleContent && !isLoadingPlaceholder(articleContent)) {
    return articleContent;
  }

  doc
    .querySelectorAll(
      'script, style, link, meta, title, svg, button, input, textarea, select, noscript, [hidden], .skeleton, #image-modal, #share-btn',
    )
    .forEach((element) => element.remove());

  const contentCandidate = doc.querySelector(
    'article, main, [role="main"], .article, .post, .content, #article-content',
  );

  if (contentCandidate && !isLoadingPlaceholder(contentCandidate)) {
    return contentCandidate;
  }

  return doc.body.childElementCount > 0 && !isLoadingPlaceholder(doc.body)
    ? doc.body
    : null;
}

function isLoadingPlaceholder(element: Element) {
  const text = element.textContent?.trim() ?? '';

  return /加载中|评论加载中|暂无内容/.test(text);
}
