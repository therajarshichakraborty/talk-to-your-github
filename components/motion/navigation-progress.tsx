"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Navigations that resolve faster than this never show the bar, so instant
// (cached) route changes stay visually silent.
const SHOW_DELAY_MS = 90;

type Phase = "idle" | "loading" | "done";

const START_EVENT = "navigation-progress:start";

/** Start the bar for programmatic navigations (router.push / replace). */
export function startNavigationProgress() {
  window.dispatchEvent(new Event(START_EVENT));
}

function isInternalNavigation(event: MouseEvent): string | null {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }
  const anchor = (event.target as Element | null)?.closest?.("a");
  if (!anchor || !anchor.href) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    return null;
  }
  return url.pathname;
}

/** Slim top loading bar for route transitions. */
export function NavigationProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const showTimer = useRef<number | null>(null);
  const trickle = useRef<number | null>(null);
  const pending = useRef(false);
  const visible = useRef(false);
  const safety = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      if (showTimer.current) window.clearTimeout(showTimer.current);
      if (trickle.current) window.clearInterval(trickle.current);
      if (safety.current) window.clearTimeout(safety.current);
      showTimer.current = null;
      trickle.current = null;
      safety.current = null;
    };

    const start = () => {
      clearTimers();
      pending.current = true;
      showTimer.current = window.setTimeout(() => {
        if (!pending.current) return;
        visible.current = true;
        setPhase("loading");
        setProgress(0.15);
        trickle.current = window.setInterval(() => {
          setProgress((p) => (p < 0.9 ? p + (0.9 - p) * 0.12 : p));
        }, 120);
        // Clicks that never change the pathname (hash links, redirects back
        // to the same page) must not leave the bar hanging.
        safety.current = window.setTimeout(() => {
          pending.current = false;
          visible.current = false;
          if (trickle.current) window.clearInterval(trickle.current);
          setProgress(1);
          setPhase("done");
        }, 8000);
      }, SHOW_DELAY_MS);
    };

    const onClick = (event: MouseEvent) => {
      if (isInternalNavigation(event)) start();
    };
    const onPopState = () => start();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    window.addEventListener(START_EVENT, start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener(START_EVENT, start);
      clearTimers();
    };
  }, []);

  // Route committed: finish the bar.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    if (showTimer.current) window.clearTimeout(showTimer.current);
    if (trickle.current) window.clearInterval(trickle.current);
    if (safety.current) window.clearTimeout(safety.current);
    showTimer.current = null;
    trickle.current = null;
    safety.current = null;

    // State updates are deferred a frame so they don't run synchronously
    // inside the effect body.
    if (!visible.current) return;
    visible.current = false;
    const raf = window.requestAnimationFrame(() => {
      setProgress(1);
      setPhase("done");
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    if (phase !== "done") return;
    const t = window.setTimeout(() => {
      setPhase("idle");
      setProgress(0);
    }, 260);
    return () => window.clearTimeout(t);
  }, [phase]);

  return (
    <div
      aria-hidden
      className='pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5'
      style={{ viewTransitionName: "nav-progress" }}
    >
      <div
        className='h-full origin-left bg-primary shadow-[0_0_8px_var(--color-primary)]'
        style={{
          transform: `scaleX(${progress})`,
          opacity: phase === "idle" ? 0 : 1,
          transition:
            phase === "done"
              ? "transform 160ms ease-out, opacity 220ms ease 120ms"
              : phase === "loading"
                ? "transform 200ms ease-out, opacity 120ms ease"
                : "none",
        }}
      />
    </div>
  );
}
