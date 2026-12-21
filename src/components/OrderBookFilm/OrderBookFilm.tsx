import { useEffect, useRef, useState } from "react";
import styles from "./OrderBookFilm.module.css";

/**
 * The hero film: a recorded run of the order matching engine, rendered by
 * blender/order_book.py. It plays only while it is on screen, and stays a
 * still picture for readers who ask for less motion.
 *
 * The film opens as a trading session opens, so each time it starts over,
 * a new session begins; onSession lets the headline keep time with it.
 */
export function OrderBookFilm({ onSession }: { onSession: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const lastTime = useRef(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    if (paused) {
      film.pause();
      return;
    }
    const watcher = new IntersectionObserver(([entry]) => {
      // A browser may refuse to autoplay (battery saver); the still then stays up.
      if (entry?.isIntersecting) film.play().catch(() => setPaused(true));
      else film.pause();
    });
    watcher.observe(film);
    return () => watcher.disconnect();
  }, [paused]);

  /** The film loops by itself, so a clock that runs backwards means it started over. */
  const keepTime = () => {
    const time = ref.current?.currentTime ?? 0;
    if (time < lastTime.current) onSession();
    lastTime.current = time;
  };

  return (
    <div className={styles.frame}>
      <video
        ref={ref}
        className={styles.film}
        src="/media/order-book.mp4"
        poster="/media/order-book.webp"
        width={1040}
        height={760}
        loop
        muted
        playsInline
        preload="metadata"
        onTimeUpdate={keepTime}
        aria-label="An order book in motion: navy blocks of buy orders and orange blocks of sell orders, with the price winding between them"
      />
      <button type="button" className={styles.toggle} onClick={() => setPaused(!paused)}>
        {paused ? "play" : "pause"}
      </button>
    </div>
  );
}
