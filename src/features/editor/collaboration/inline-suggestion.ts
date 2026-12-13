import { BaseSuggestionPlugin } from '@platejs/suggestion';
import {
  KEYS,
  TextApi,
  type SlateEditor,
  type TElement,
  type TSuggestionText,
} from 'platejs';

export const inlineSuggestionTargets = [
  KEYS.date,
  KEYS.inlineEquation,
  KEYS.link,
  KEYS.mention,
];

export function getInlineSuggestionData(
  editor: SlateEditor,
  element: TElement,
) {
  const suggestion = editor.getApi(BaseSuggestionPlugin).suggestion;
  const data = suggestion.suggestionData(element);
  if (data) return data;

  for (const child of element.children) {
    if (!TextApi.isText(child)) continue;
    const latest = suggestion.dataList(child as TSuggestionText).at(-1);
    if (latest) return latest;
  }
}
