import { KEYS, type AnySlatePlugin, type NodeComponents } from 'platejs';

import { BaseEditorKit } from './editor-base-kit';
import { BlockquoteElementStatic } from '@/features/editor/nodes/static/BlockquoteNodeStatic';
import {
  H1ElementStatic,
  H2ElementStatic,
  H3ElementStatic,
  H4ElementStatic,
  H5ElementStatic,
  H6ElementStatic,
} from '@/features/editor/nodes/static/HeadingNodeStatic';
import { HrElementStatic } from '@/features/editor/nodes/static/HrNodeStatic';
import { ParagraphElementStatic } from '@/features/editor/nodes/static/ParagraphNodeStatic';
import { CodeLeafStatic } from '@/features/editor/nodes/static/CodeNodeStatic';
import { HighlightLeafStatic } from '@/features/editor/nodes/static/HighlightNodeStatic';
import { KbdLeafStatic } from '@/features/editor/nodes/static/KbdNodeStatic';
import { CalloutElementStatic } from '@/features/editor/nodes/static/CalloutNodeStatic';
import {
  CodeBlockElementStatic,
  CodeLineElementStatic,
  CodeSyntaxLeafStatic,
} from '@/features/editor/nodes/static/CodeBlockNodeStatic';
import {
  ColumnElementStatic,
  ColumnGroupElementStatic,
} from '@/features/editor/nodes/static/ColumnNodeStatic';
import { CommentLeafStatic } from '@/features/editor/nodes/static/CommentNodeStatic';
import { DateElementStatic } from '@/features/editor/nodes/static/DateNodeStatic';
import {
  FootnoteDefinitionElementStatic,
  FootnoteReferenceElementStatic,
} from '@/features/editor/nodes/static/FootnoteNodeStatic';
import { LinkElementStatic } from '@/features/editor/nodes/static/LinkNodeStatic';
import { BlockListStatic } from '@/features/editor/nodes/static/BlockListStatic';
import {
  EquationElementStatic,
  InlineEquationElementStatic,
} from '@/features/editor/nodes/static/EquationNodeStatic';
import { AudioElementStatic } from '@/features/editor/nodes/static/MediaAudioNodeStatic';
import { FileElementStatic } from '@/features/editor/nodes/static/MediaFileNodeStatic';
import { ImageElementStatic } from '@/features/editor/nodes/static/MediaImageNodeStatic';
import { VideoElementStatic } from '@/features/editor/nodes/static/MediaVideoNodeStatic';
import { MentionElementStatic } from '@/features/editor/nodes/static/MentionNodeStatic';
import {
  SuggestionLeafStatic,
  VoidRemoveSuggestionOverlayStatic,
} from '@/features/editor/nodes/static/SuggestionNodeStatic';
import {
  TableCellElementStatic,
  TableCellHeaderElementStatic,
  TableElementStatic,
  TableRowElementStatic,
} from '@/features/editor/nodes/static/TableNodeStatic';
import { TocElementStatic } from '@/features/editor/nodes/static/TocNodeStatic';
import { ToggleElementStatic } from '@/features/editor/nodes/static/ToggleNodeStatic';

const components: NodeComponents = {
  [KEYS.p]: ParagraphElementStatic,
  [KEYS.h1]: H1ElementStatic,
  [KEYS.h2]: H2ElementStatic,
  [KEYS.h3]: H3ElementStatic,
  [KEYS.h4]: H4ElementStatic,
  [KEYS.h5]: H5ElementStatic,
  [KEYS.h6]: H6ElementStatic,
  [KEYS.blockquote]: BlockquoteElementStatic,
  [KEYS.hr]: HrElementStatic,
  [KEYS.code]: CodeLeafStatic,
  [KEYS.highlight]: HighlightLeafStatic,
  [KEYS.kbd]: KbdLeafStatic,
  [KEYS.callout]: CalloutElementStatic,
  [KEYS.codeLine]: CodeLineElementStatic,
  [KEYS.codeSyntax]: CodeSyntaxLeafStatic,
  [KEYS.columnGroup]: ColumnGroupElementStatic,
  [KEYS.column]: ColumnElementStatic,
  [KEYS.comment]: CommentLeafStatic,
  [KEYS.date]: DateElementStatic,
  [KEYS.footnoteReference]: FootnoteReferenceElementStatic,
  [KEYS.footnoteDefinition]: FootnoteDefinitionElementStatic,
  [KEYS.link]: LinkElementStatic,
  [KEYS.inlineEquation]: InlineEquationElementStatic,
  [KEYS.equation]: EquationElementStatic,
  [KEYS.img]: ImageElementStatic,
  [KEYS.video]: VideoElementStatic,
  [KEYS.audio]: AudioElementStatic,
  [KEYS.file]: FileElementStatic,
  [KEYS.mention]: MentionElementStatic,
  [KEYS.table]: TableElementStatic,
  [KEYS.tr]: TableRowElementStatic,
  [KEYS.td]: TableCellElementStatic,
  [KEYS.th]: TableCellHeaderElementStatic,
  [KEYS.toc]: TocElementStatic,
  [KEYS.toggle]: ToggleElementStatic,
};

// HTML and DOCX add renderers; AI uses only the headless plugin definitions.
export const StaticEditorKit = BaseEditorKit.map((plugin: AnySlatePlugin) => {
  switch (plugin.key) {
    case KEYS.codeBlock:
      return plugin.extend({ node: { component: CodeBlockElementStatic } });
    case KEYS.list:
      return plugin.extend({ render: { belowNodes: BlockListStatic } });
    case KEYS.suggestion:
      return plugin.withComponent(SuggestionLeafStatic).extend({
        render: { belowRootNodes: VoidRemoveSuggestionOverlayStatic },
      });
    default: {
      const component = components[plugin.key];
      return component ? plugin.withComponent(component) : plugin;
    }
  }
});
