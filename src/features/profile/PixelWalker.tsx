'use client';

import { useEffect, useRef } from 'react';

const visitors = ['duck', 'chick', 'puppy', 'farmer', 'sprout'];

export function PixelWalker() {
  const walker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const actor = walker.current;
    const meadow = actor?.parentElement;
    const home = meadow?.closest('.profile-home');
    if (!actor || !meadow || !home) return;

    const sprite = actor.querySelector('use')!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const events = new AbortController();
    const { signal } = events;
    let hovered: HTMLAnchorElement | null = null;
    let focused: HTMLAnchorElement | null = null;
    let crossing: Animation | undefined;
    let release: number | undefined;
    let visible = false;
    let right = true;
    let visitor = -1;

    function changeVisitor() {
      // Pick any visitor on arrival, then a different one at each turn.
      const offset =
        1 +
        Math.floor(Math.random() * (visitors.length - Number(visitor >= 0)));
      visitor = (visitor + offset) % visitors.length;
      sprite.setAttribute('href', `/profile-pixels.svg#${visitors[visitor]}`);
    }

    const move = () => {
      const target = focused ?? hovered;
      if (!visible || document.hidden) {
        crossing?.pause();
        return;
      }

      const lawn = meadow.getBoundingClientRect();
      const current = actor.getBoundingClientRect();
      const start = current.left - lawn.left;
      const end = lawn.width - current.width;
      const margin = lawn.width * 0.06;
      let goal = right ? end - margin : margin;
      crossing?.cancel();
      if (target) {
        const link = target.getBoundingClientRect();
        goal = Math.max(
          0,
          Math.min(
            end,
            link.left - lawn.left + (link.width - current.width) / 2,
          ),
        );
        actor.dataset.look = target.hasAttribute('data-route') ? 'up' : 'down';
        actor.dataset.label =
          target.getAttribute('aria-label') || target.textContent.trim();
      } else {
        delete actor.dataset.look;
        delete actor.dataset.label;
      }
      actor.toggleAttribute('data-left', goal < start);
      if (!motion.matches) {
        actor.style.transform = `translateX(${margin}px)`;
        actor.removeAttribute('data-flip');
        return;
      }
      if (visitor < 0) changeVisitor();
      actor.toggleAttribute('data-flip', goal > end / 2);
      const transform = `translateX(${goal}px)`;
      actor.style.transform = transform;
      const distance = Math.abs(goal - start);
      crossing = actor.animate(
        [{ transform: `translateX(${start}px)` }, { transform }],
        {
          duration: target
            ? Math.min(500, distance * 2)
            : (distance / lawn.width) * 11000,
          easing: target ? 'ease-out' : 'linear',
        },
      );
      if (!target) {
        crossing.onfinish = () => {
          right = !right;
          changeVisitor();
          move();
        };
      }
    };

    home
      .querySelectorAll<HTMLAnchorElement>(
        'a[data-route], .profile-social-link',
      )
      .forEach((link) => {
        const leave = () => {
          if (hovered !== link) return;
          hovered = null;
          move();
        };
        const enter = () => {
          window.clearTimeout(release);
          hovered = link;
          move();
        };
        link.addEventListener(
          'pointerenter',
          (event) => {
            if (event.pointerType !== 'touch') enter();
          },
          { signal },
        );
        link.addEventListener(
          'pointerleave',
          (event) => {
            if (event.pointerType !== 'touch') leave();
          },
          { signal },
        );
        link.addEventListener(
          'pointerdown',
          (event) => {
            if (event.pointerType === 'touch') enter();
          },
          { signal },
        );
        link.addEventListener(
          'pointerup',
          (event) => {
            if (event.pointerType === 'touch')
              release = window.setTimeout(leave, 850);
          },
          { signal },
        );
        link.addEventListener('pointercancel', leave, { signal });
        link.addEventListener(
          'focus',
          () => {
            if (!link.matches(':focus-visible')) return;
            focused = link;
            move();
          },
          { signal },
        );
        link.addEventListener(
          'blur',
          () => {
            focused = null;
            move();
          },
          { signal },
        );
      });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      move();
    });
    observer.observe(meadow);
    window.addEventListener('resize', move, { signal });
    document.addEventListener('visibilitychange', move, { signal });
    motion.addEventListener('change', move, { signal });
    return () => {
      events.abort();
      window.clearTimeout(release);
      observer.disconnect();
      crossing?.cancel();
    };
  }, []);

  return (
    <div className="pixel-walk" ref={walker}>
      <svg viewBox="0 0 18 16">
        <use href="/profile-pixels.svg#duck" />
      </svg>
    </div>
  );
}
