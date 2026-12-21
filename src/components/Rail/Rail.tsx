import { useEffect, useRef } from "react";
import styles from "./Rail.module.css";

/**
 * The site's axis: a scale down the left edge, from "build" at the
 * top to "run" at the bottom. The marker follows scroll progress.
 */
export function Rail() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", (range > 0 ? window.scrollY / range : 0).toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={styles.rail} ref={ref} aria-hidden="true">
      <span>build</span>
      <i className={styles.marker} />
      <span>run</span>
    </div>
  );
}
