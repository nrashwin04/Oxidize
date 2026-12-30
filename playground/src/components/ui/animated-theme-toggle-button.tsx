// Horizontal reveal adapted from @arunachalam's Animated Theme Toggle Button (21st.dev).
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

function PixelThemeIcon({ light }: { light: boolean }) {
  return (
    <svg
      viewBox="0 0 14 14"
      width="28"
      height="28"
      shapeRendering="crispEdges"
      className={light ? "pixel-sun" : "pixel-moon"}
      aria-hidden="true"
    >
      {light ? (
        <>
          <path
            fill="#b34b09"
            d="M6 0h2v2H6zM6 12h2v2H6zM0 6h2v2H0zM12 6h2v2h-2zM2 2h2v2H2zM10 2h2v2h-2zM2 10h2v2H2zM10 10h2v2h-2zM5 3h4v1h1v1h1v4h-1v1H9v1H5v-1H4V9H3V5h1V4h1z"
          />
          <path fill="#ff9b21" d="M5 4h4v1h1v4H9v1H5V9H4V5h1z" />
          <path fill="#ffdc43" d="M5 4h4v4H8v1H4V5h1z" />
          <path fill="#fff4ae" d="M5 5h2v1H6v1H5z" />
        </>
      ) : (
        <>
          <path
            fill="#8aafe4"
            d="M5 1h3v1H7v2H6v2h1v2h2v1h3V8h1v2h-1v1h-1v1H9v1H5v-1H3v-1H2V9H1V5h1V3h1V2h2z"
          />
          <path
            fill="#e2efff"
            d="M5 1h2v1H6v2H5v3h1v1h1v1h2v1h2v1H9v1H5v-1H3V9H2V5h1V3h2z"
          />
          <path fill="#fff" d="M3 4h1v2H3zM4 3h1v1H4z" />
          <path
            fill="#ffd343"
            d="M10 1h1v1h1v1h-1v1h-1V3H9V2h1zM8 5h1v1H8zM12 6h1v1h-1z"
          />
        </>
      )}
    </svg>
  );
}
export function AnimatedThemeToggleButton({ still }: { still: boolean }) {
  const root = document.documentElement;
  const [light, setLight] = useState(root.dataset.theme === "light");
  const reduced = useReducedMotion();
  const instant = still || reduced;
  const moving = useRef(false);
  const label = light ? "Switch to dark mode" : "Switch to light mode";

  async function toggle() {
    if (moving.current) return;
    const theme = light ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = theme;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", light ? "#21252b" : "#ffffff");
      try {
        localStorage.setItem("oxidise.theme", theme);
      } catch {
        /* Keep the tab preference. */
      }
      flushSync(() => setLight(!light));
    };
    if (instant || !document.startViewTransition) return apply();
    moving.current = true;
    const transition = document.startViewTransition(apply);
    try {
      await transition.ready;
      root.animate(
        { clipPath: ["inset(50% 0 50% 0)", "inset(0 0 0 0)"] },
        {
          duration: 700,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
      await transition.finished;
    } catch {
      // A hidden document can skip the transition while still applying the change.
      await transition.updateCallbackDone;
    } finally {
      moving.current = false;
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      title={label}
      aria-label={label}
    >
      <AnimatePresence initial={false}>
        <motion.span
          aria-hidden="true"
          key={String(light)}
          initial={{ scale: 0.4, opacity: 0, rotate: light ? -25 : 25 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: instant ? 0 : 0.33 }}
        >
          <PixelThemeIcon light={light} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
