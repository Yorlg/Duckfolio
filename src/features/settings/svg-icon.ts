import { parseDocument, type DomHandler } from 'htmlparser2';
import { createElement, type ReactElement } from 'react';

const shapes: Record<string, true> = {
  g: true,
  path: true,
  circle: true,
  ellipse: true,
  line: true,
  polyline: true,
  polygon: true,
  rect: true,
};
const attributes: Record<string, true> = {
  viewBox: true,
  preserveAspectRatio: true,
  width: true,
  height: true,
  d: true,
  points: true,
  x: true,
  y: true,
  x1: true,
  x2: true,
  y1: true,
  y2: true,
  cx: true,
  cy: true,
  r: true,
  rx: true,
  ry: true,
  transform: true,
  opacity: true,
  fillRule: true,
  fillOpacity: true,
  strokeOpacity: true,
  strokeWidth: true,
  strokeLinecap: true,
  strokeLinejoin: true,
  strokeMiterlimit: true,
  strokeDasharray: true,
  strokeDashoffset: true,
  clipRule: true,
  vectorEffect: true,
  pathLength: true,
};

// Only recreate geometry, not arbitrary markup, event handlers or paint URLs.
function drawing(
  node: DomHandler['dom'][number],
  key: number,
  depth: number,
  className?: string,
): ReactElement | null {
  if (!node || node.type !== 'tag' || depth > 24) return null;
  if (depth === 0 ? node.name !== 'svg' : !Object.hasOwn(shapes, node.name))
    return null;

  const props: Record<string, string | number> = { key };
  if (depth === 0) {
    props['aria-hidden'] = 'true';
    if (className) props.className = className;
  }
  for (const [name, value] of Object.entries(node.attribs)) {
    const prop = name.replace(/-([a-z])/g, (_, letter: string) =>
      letter.toUpperCase(),
    );
    if (prop === 'fill' || prop === 'stroke') {
      if (
        /^(?:[a-z]+|#[\da-f]{3,8}|(?:rgb|hsl)a?\([\d.,% /+-]+\))$/i.test(
          value.trim(),
        )
      ) {
        props[prop] = value;
      }
    } else if (Object.hasOwn(attributes, prop)) {
      props[prop] = value;
    }
  }
  if (node.name !== 'svg' && node.name !== 'g') {
    return createElement(node.name, props);
  }
  const children = node.children
    .map((child, i) => drawing(child, i, depth + 1))
    .filter(Boolean);
  return children.length ? createElement(node.name, props, children) : null;
}

export function renderSvgIcon(icon: string, className?: string) {
  const root = parseDocument(icon.trim(), { xmlMode: true }).children[0];
  return drawing(root, 0, 0, className);
}
