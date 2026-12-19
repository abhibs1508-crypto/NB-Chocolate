import { useEffect, useRef, useState } from 'react';
import { useDeviceCapabilities } from './useDeviceCapabilities.js';

/**
 * Lightweight IntersectionObserver hook for unified, restrained HTML section
 * entry transitions without adding extra scroll listeners or GSAP conflicts.
 *
 * @param {number} [threshold=0.12]
 * @returns {{ ref: React.MutableRefObject<HTMLElement | null>, isVisible: boolean }}
 */
export function useSectionVisibility(threshold = 0.12) {
  const ref = useRef(null);
  const { prefersReducedMotion } = useDeviceCapabilities();
  const [isVisible, setIsVisible] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, prefersReducedMotion]);

  return { ref, isVisible };
}

export default useSectionVisibility;
