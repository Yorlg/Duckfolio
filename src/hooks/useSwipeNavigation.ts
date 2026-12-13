'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SITE_NAVIGATION } from '@/config/navigation';
import { useIsMobile } from './useMobile';

/** 检查元素或其祖先是否可水平滚动 */
function isInHorizontalScrollable(el: Element | null): boolean {
  let node = el as HTMLElement | null;
  while (node && node !== document.body) {
    const { overflowX } = getComputedStyle(node);
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth
    ) {
      return true;
    }
    if (node.tagName === 'PRE' || node.tagName === 'CODE') {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

export function useSwipeNavigation(pathname: string) {
  const router = useRouter();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isMobile) return;
    const index = SITE_NAVIGATION.findIndex(({ href }) => href === pathname);
    if (index === -1) return;

    let start: {
      startX: number;
      startY: number;
      startTarget: Element | null;
    } | null = null;
    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (
        e.touches.length !== 1 ||
        target?.closest('[data-no-swipe-navigation]')
      ) {
        start = null;
        return;
      }
      const touch = e.touches[0];
      start = {
        startX: touch.clientX,
        startY: touch.clientY,
        startTarget: document.elementFromPoint(touch.clientX, touch.clientY),
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const state = start;
      if (!state) return;
      start = null;

      // 如果起始于可水平滚动的元素，不触发
      if (isInHorizontalScrollable(state.startTarget)) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - state.startX;
      const deltaY = touch.clientY - state.startY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // 水平位移必须大于垂直位移（确保是横向滑动意图）
      if (absX < absY) return;

      // 水平距离需超过屏幕宽度的 40%
      const threshold = window.innerWidth * 0.4;
      if (absX < threshold) return;

      const next = SITE_NAVIGATION[index + (deltaX < 0 ? 1 : -1)];
      if (next) router.push(next.href);
    };

    document.addEventListener('touchstart', handleTouchStart, {
      passive: true,
    });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isMobile, pathname, router]);
}
