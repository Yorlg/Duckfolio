import {
  BaseCodeBlockPlugin,
  BaseCodeLinePlugin,
  BaseCodeSyntaxPlugin,
} from '@platejs/code-block';
import { lowlight } from './lowlight';

export const BaseCodeBlockKit = [
  BaseCodeBlockPlugin.configure({
    options: { lowlight },
  }),
  BaseCodeLinePlugin,
  BaseCodeSyntaxPlugin,
];
