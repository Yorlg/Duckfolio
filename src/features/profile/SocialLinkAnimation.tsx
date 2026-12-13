'use client';
import { useEffect, useRef, type ReactNode } from 'react';
const STROKEABLE_SHAPES =
  'path, line, polyline, polygon, circle, ellipse, rect';

export function SocialLinkAnimation({
  children,
  centered,
}: {
  children: ReactNode;
  centered: boolean;
}) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const animatedShapes: Array<{
      element: SVGElement;
      pathLength: string | null;
      delay: string;
      onEntryAnimationEnd: (event: AnimationEvent) => void;
    }> = [];
    const removeEntryAnimationListeners: Array<() => void> = [];

    nav
      .querySelectorAll<HTMLAnchorElement>('.profile-social-link')
      .forEach((socialLink, linkIndex) => {
        let strokeIndex = 0;
        const entryShapes: SVGElement[] = [];

        socialLink
          .querySelectorAll<SVGElement>(STROKEABLE_SHAPES)
          .forEach((shape) => {
            const style = window.getComputedStyle(shape);

            if (
              style.stroke === 'none' ||
              style.fill !== 'none' ||
              style.strokeDasharray !== 'none'
            )
              return;

            const onEntryAnimationEnd = (event: AnimationEvent) => {
              if (event.animationName === 'profile-social-stroke-entry') {
                shape.removeAttribute('data-profile-social-stroke-entry');
              }
            };

            animatedShapes.push({
              element: shape,
              pathLength: shape.getAttribute('pathLength'),
              delay: shape.style.getPropertyValue(
                '--profile-social-stroke-delay',
              ),
              onEntryAnimationEnd,
            });
            shape.setAttribute('pathLength', '1');
            shape.setAttribute('data-profile-social-stroke', '');
            shape.style.setProperty(
              '--profile-social-stroke-delay',
              `${linkIndex * 120 + strokeIndex * 70}ms`,
            );
            shape.addEventListener('animationend', onEntryAnimationEnd);
            entryShapes.push(shape);
            strokeIndex += 1;
          });

        const cancelEntryAnimation = () => {
          entryShapes.forEach((shape) =>
            shape.removeAttribute('data-profile-social-stroke-entry'),
          );
        };
        socialLink.addEventListener('pointerenter', cancelEntryAnimation);
        socialLink.addEventListener('focusin', cancelEntryAnimation);
        removeEntryAnimationListeners.push(() => {
          socialLink.removeEventListener('pointerenter', cancelEntryAnimation);
          socialLink.removeEventListener('focusin', cancelEntryAnimation);
        });
        entryShapes.forEach((shape) =>
          shape.setAttribute('data-profile-social-stroke-entry', ''),
        );
      });

    return () => {
      removeEntryAnimationListeners.forEach((removeListener) =>
        removeListener(),
      );
      animatedShapes.forEach(
        ({ element, pathLength, delay, onEntryAnimationEnd }) => {
          element.removeEventListener('animationend', onEntryAnimationEnd);
          if (pathLength === null) element.removeAttribute('pathLength');
          else element.setAttribute('pathLength', pathLength);
          element.removeAttribute('data-profile-social-stroke');
          element.removeAttribute('data-profile-social-stroke-entry');
          if (delay)
            element.style.setProperty('--profile-social-stroke-delay', delay);
          else element.style.removeProperty('--profile-social-stroke-delay');
        },
      );
    };
  }, [children]);
  return (
    <nav
      ref={navRef}
      aria-label="Social links"
      className={`profile-social-links flex flex-wrap gap-2 ${centered ? 'justify-center md:justify-start' : '-ml-1 justify-start'}`}
    >
      {children}
    </nav>
  );
}
