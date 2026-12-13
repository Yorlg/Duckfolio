import assert from 'node:assert/strict';
import test from 'node:test';
import { isValidElement } from 'react';
import { renderSvgIcon } from '@/features/settings/svg-icon';

function drawingOf(value: unknown): object {
  assert.ok(isValidElement<{ children?: unknown[] }>(value));
  const { children, ...props } = value.props;
  return {
    type: value.type,
    ...props,
    ...(children && { children: children.map(drawingOf) }),
  };
}

test('legacy icons retain grouped strokes without loading active content or external paints', () => {
  const icon = renderSvgIcon(`
    <svg viewBox="0 0 16 16" fill="none" onload="untrusted()">
      <style>body { display: none }</style>
      <foreignObject><div>untrusted</div></foreignObject>
      <g stroke="currentColor" stroke-width="2">
        <path d="M1 1L8 8" fill="url(https://example.org/paint)" style="opacity:0" />
        <script>untrusted()</script>
      </g>
    </svg><div>outside</div>`);
  assert.deepEqual(drawingOf(icon), {
    type: 'svg',
    'aria-hidden': 'true',
    viewBox: '0 0 16 16',
    fill: 'none',
    children: [
      {
        type: 'g',
        stroke: 'currentColor',
        strokeWidth: '2',
        children: [{ type: 'path', d: 'M1 1L8 8' }],
      },
    ],
  });
});

test('unsupported or empty SVG falls back rather than rendering a blank icon', () => {
  assert.equal(
    renderSvgIcon('<svg><use href="https://example.org/sprite"/></svg>'),
    null,
  );
  assert.equal(renderSvgIcon('<svg><g/></svg>'), null);
});
