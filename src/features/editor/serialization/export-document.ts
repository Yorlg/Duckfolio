import type { PlateEditor } from 'platejs/react';
import { MarkdownPlugin } from '@platejs/markdown';
import type { SlatePlugin } from 'platejs';
import { createSlateEditor } from 'platejs';

const siteUrl = 'https://platejs.org';

async function getCanvas(editor: PlateEditor) {
  const { default: html2canvas } = await import('html2canvas-pro');

  const style = document.createElement('style');
  document.head.append(style);

  const canvas = await html2canvas(editor.api.toDOMNode(editor)!, {
    onclone: (document: Document) => {
      const editorElement = document.querySelector('[contenteditable="true"]');
      if (editorElement) {
        Array.from(editorElement.querySelectorAll('*')).forEach((element) => {
          const existingStyle = element.getAttribute('style') || '';
          element.setAttribute(
            'style',
            `${existingStyle}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important`,
          );
        });
      }
    },
  });
  style.remove();

  return canvas;
}

async function downloadFile(url: string, filename: string) {
  const response = await fetch(url);

  const blob = await response.blob();
  const blobUrl = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();

  // Clean up the blob URL
  window.URL.revokeObjectURL(blobUrl);
}

export async function exportToPdf(editor: PlateEditor) {
  const canvas = await getCanvas(editor);

  const PDFLib = await import('pdf-lib');
  const pdfDoc = await PDFLib.PDFDocument.create();
  const page = pdfDoc.addPage([canvas.width, canvas.height]);
  const imageEmbed = await pdfDoc.embedPng(canvas.toDataURL('PNG'));
  const { height, width } = imageEmbed.scale(1);
  page.drawImage(imageEmbed, {
    height,
    width,
    x: 0,
    y: 0,
  });
  const pdfBase64 = await pdfDoc.saveAsBase64({ dataUri: true });

  await downloadFile(pdfBase64, 'plate.pdf');
}

export async function exportToImage(editor: PlateEditor) {
  const canvas = await getCanvas(editor);
  await downloadFile(canvas.toDataURL('image/png'), 'plate.png');
}

export async function exportToHtml(editor: PlateEditor) {
  const [{ StaticEditorKit }, { EditorStatic }, { serializeHtml }] =
    await Promise.all([
      import('@/features/editor/editor-static-kit'),
      import('@/features/editor/components/EditorStatic'),
      import('platejs/static'),
    ]);
  const editorStatic = createSlateEditor({
    plugins: StaticEditorKit,
    value: editor.children,
  });

  const editorHtml = await serializeHtml(editorStatic, {
    editorComponent: EditorStatic,
    props: { style: { padding: '0 calc(50% - 350px)', paddingBottom: '' } },
  });

  const tailwindCss = `<link rel="stylesheet" href="${siteUrl}/tailwind.css">`;
  const katexCss = `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.18.2/dist/katex.css" integrity="sha384-gtZgq+8Xs10c0UCkYn8zS7zh/6gZofDt98n6YnFsQ+3AfIyk0MupSclHb4kKV6D9" crossorigin="anonymous">`;

  const html = `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="color-scheme" content="light dark" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=JetBrains+Mono:wght@400..700&display=swap"
        rel="stylesheet"
      />
      ${tailwindCss}
      ${katexCss}
      <style>
        :root {
          --font-sans: 'Inter', 'Inter Fallback';
          --font-mono: 'JetBrains Mono', 'JetBrains Mono Fallback';
        }
      </style>
    </head>
    <body>
      ${editorHtml}
    </body>
  </html>`;

  const url = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

  await downloadFile(url, 'plate.html');
}

export async function exportToMarkdown(editor: PlateEditor) {
  const md = editor.getApi(MarkdownPlugin).markdown.serialize();
  const url = `data:text/markdown;charset=utf-8,${encodeURIComponent(md)}`;
  await downloadFile(url, 'plate.md');
}

export async function exportToWord(editor: PlateEditor) {
  const [{ exportToDocx }, { StaticEditorKit }, { DocxExportKit }] =
    await Promise.all([
      import('@platejs/docx-io'),
      import('@/features/editor/editor-static-kit'),
      import('@/features/editor/plugins/serialization/docx-export-kit'),
    ]);
  const blob = await exportToDocx(editor.children, {
    editorPlugins: [...StaticEditorKit, ...DocxExportKit] as SlatePlugin[],
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'plate.docx';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
