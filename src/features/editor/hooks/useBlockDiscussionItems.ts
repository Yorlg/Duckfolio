'use client';

import { useMemo } from 'react';
import { CommentPlugin } from '@platejs/comment/react';
import { SuggestionPlugin } from '@platejs/suggestion/react';
import { ElementApi, type Path } from 'platejs';
import {
  type PlateEditor,
  useEditorRef,
  useEditorVersion,
  usePluginOption,
} from 'platejs/react';

import {
  type BlockDiscussionIndex,
  buildBlockDiscussionIndex,
  getBlockKey,
} from '@/features/editor/collaboration/block-discussion-index';
import type { TDiscussion } from '@/features/editor/collaboration/types';
import { discussionPlugin } from '@/features/editor/plugins/collaboration/discussion-kit';

const discussionIndexCache = new WeakMap<
  PlateEditor,
  {
    discussions: TDiscussion[];
    index: BlockDiscussionIndex;
    version: number;
  }
>();

const getDiscussionIndex = (
  editor: PlateEditor,
  discussions: TDiscussion[],
  version: number,
) => {
  const cached = discussionIndexCache.get(editor);

  if (
    cached &&
    cached.version === version &&
    cached.discussions === discussions
  ) {
    return cached.index;
  }

  const commentApi = editor.getApi(CommentPlugin).comment;
  const suggestionApi = editor.getApi(SuggestionPlugin).suggestion;

  const index = buildBlockDiscussionIndex({
    discussions,
    entries: editor.api.nodes({ at: [], mode: 'all' }),
    getCommentId: (node) => commentApi.nodeId(node),
    getSuggestionData: (node) => suggestionApi.suggestionData(node),
    getSuggestionDataList: (node) => suggestionApi.dataList(node),
    getSuggestionId: (node) => suggestionApi.nodeId(node),
    isBlockSuggestion: (node) =>
      ElementApi.isElement(node) && suggestionApi.isBlockSuggestion(node),
  });

  discussionIndexCache.set(editor, { discussions, index, version });

  return index;
};

export const useBlockDiscussionItems = (blockPath: Path) => {
  const editor = useEditorRef();
  const discussions = usePluginOption(discussionPlugin, 'discussions');
  const version = useEditorVersion() ?? 0;

  return useMemo(() => {
    const index = getDiscussionIndex(editor, discussions, version);
    const blockKey = getBlockKey(blockPath);

    return {
      resolvedDiscussions: index.discussionsByBlock.get(blockKey) ?? [],
      resolvedSuggestions: index.suggestionsByBlock.get(blockKey) ?? [],
    };
  }, [blockPath, discussions, editor, version]);
};
