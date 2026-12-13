import { BaseSuggestionPlugin } from '@platejs/suggestion';
import {
  getInlineSuggestionData,
  inlineSuggestionTargets,
} from '@/features/editor/collaboration/inline-suggestion';

export const BaseSuggestionKit = [
  BaseSuggestionPlugin.configure({
    inject: {
      isElement: true,
      nodeProps: {
        nodeKey: '',
        styleKey: 'cssText',
        transformProps: ({ editor, element, props }) => {
          if (!element) return props;

          const suggestionData = getInlineSuggestionData(editor, element);

          if (!suggestionData) return props;

          return {
            ...props,
            'data-inline-suggestion': suggestionData.type,
          };
        },
        transformStyle: () => ({}) as CSSStyleDeclaration,
      },
      targetPlugins: inlineSuggestionTargets,
    },
  }),
];
