'use client';

import * as React from 'react';

import { demoDocument } from '@/features/editor/demo/document';
import { Plate, usePlateEditor } from 'platejs/react';

import { EditorKit } from '@/features/editor/editor-kit';
import { Editor, EditorContainer } from './Editor';

export function PlateEditor() {
  const editor = usePlateEditor({
    plugins: EditorKit,
    value: demoDocument,
  });

  return (
    <Plate editor={editor}>
      <EditorContainer>
        <Editor variant="demo" />
      </EditorContainer>
    </Plate>
  );
}
