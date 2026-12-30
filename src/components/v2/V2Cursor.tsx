"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

function stateFor(target: Element) {
  if (!target.closest(".v2") || target.closest("input, textarea")) return "hidden";
  if (target.closest(".v2-card")) return "view";
  if (target.closest("a, button")) return "link";
  if (target.closest(".v2-note-stage")) return "drag";
  return "idle";
}

/**
 * A red dot on the pointer with a ring that trails and stretches behind it.
 * The system cursor is only hidden once a real mouse has moved, so touch
 * screens and pages without JavaScript keep their normal pointer.
 */
export function V2Cursor({ view }: { view: string }) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const dot = dotRef.current;
    const page = dot?.closest<HTMLElement>(".v2");
    if (!ring || !dot || !page) return;

    let active = false;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;

    const setState = (state: string) => {
      ring.dataset.state = state;
      dot.dataset.state = state;
    };

    const follow = (_time: number, delta: number) => {
      if (!active) return;
      const k = 1 - Math.exp(-delta / 75);
      ringX += (x - ringX) * k;
      ringY += (y - ringY) * k;
      const dx = x - ringX;
      const dy = y - ringY;
      const stretch = Math.min(Math.hypot(dx, dy) / 160, 0.45);
      const angle = Math.atan2(dy, dx);
      ring.style.transform = `translate(${ringX}px, ${ringY}px) rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * 0.6})`;
    };

    const stop = () => {
      active = false;
      delete page.dataset.cursor;
      setState("hidden");
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        if (active) stop();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = `translate(${x}px, ${y}px)`;
      if (active) return;
      active = true;
      ringX = x;
      ringY = y;
      page.dataset.cursor = "on";
      if (event.target instanceof Element) setState(stateFor(event.target));
    };

    const onOver = (event: PointerEvent) => {
      if (active && event.target instanceof Element) setState(stateFor(event.target));
    };
    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) setState("hidden");
    };
    const onDown = () => ring.classList.add("down");
    const onUp = () => ring.classList.remove("down");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    gsap.ticker.add(follow);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      gsap.ticker.remove(follow);
      stop();
    };
  }, []);

  return (
    <>
      <div className="v2-cursor-ring" data-state="hidden" ref={ringRef} aria-hidden="true" />
      <div className="v2-cursor-dot" data-state="hidden" ref={dotRef} aria-hidden="true">
        <span>{view}</span>
        <svg viewBox="0 0 96 14" fill="none" strokeWidth="1.6">
          <path d="M8 2 3 7l5 5M88 2l5 5-5 5" />
        </svg>
      </div>
    </>
  );
}
