import { useSharedValue, useDerivedValue, withSpring } from 'react-native-reanimated';
import { useCallback } from 'react';

const COLLAPSE_THRESHOLD = 50; // Collapse tab bar after 50px scroll

export function useScrollAnimation() {
  const scrollY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);
  const scrollDirection = useSharedValue<'up' | 'down'>('up');

  // Simplified collapsed state - just check if scrolled past threshold
  // and scrolling down (not up)
  const isCollapsed = useDerivedValue(() => {
    const scrollingDown = scrollDirection.value === 'down';
    const pastThreshold = scrollY.value > COLLAPSE_THRESHOLD;

    // Only collapse when actively scrolling down past threshold
    // Show again immediately when scrolling up
    if (scrollDirection.value === 'up' && scrollY.value < COLLAPSE_THRESHOLD * 2) {
      return false;
    }

    return scrollingDown && pastThreshold;
  });

  const onScroll = useCallback((event: any) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;

    // Determine scroll direction with threshold to avoid jitter
    const scrollDelta = currentScrollY - lastScrollY.value;
    if (Math.abs(scrollDelta) > 2) { // Only update direction if significant movement
      if (scrollDelta > 0) {
        scrollDirection.value = 'down';
      } else if (scrollDelta < 0) {
        scrollDirection.value = 'up';
      }
    }

    scrollY.value = Math.max(0, currentScrollY);
    lastScrollY.value = currentScrollY;
  }, [scrollY, lastScrollY, scrollDirection]);

  return {
    scrollY,
    scrollDirection,
    isCollapsed,
    onScroll,
  };
}