/**
 * useReveal — triggers a one-shot visibility flag when the element
 * enters the viewport.  Used by every animated section/card.
 *
 * Returns { ref, isVisible } — attach `ref` to the container div,
 * and use `isVisible` to toggle CSS classes or inline transforms.
 */

import { useEffect, useRef, useState } from "react";

export function useReveal(threshold = 0.15): {
  ref: React.RefObject<HTMLDivElement>;
  isVisible: boolean;
} {
  const ref = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}
