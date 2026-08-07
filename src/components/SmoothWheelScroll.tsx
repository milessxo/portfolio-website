"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const WHEEL_MULTIPLIER = 0.68;
const INERTIA_MS = 260;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function hasScrollableParent(target: EventTarget | null, deltaY: number) {
  let element = target instanceof HTMLElement ? target : null;

  while (element && element !== document.body) {
    const style = getComputedStyle(element);
    const scrollable = /(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight;
    if (scrollable) {
      const canMoveDown = deltaY > 0 && element.scrollTop + element.clientHeight < element.scrollHeight - 1;
      const canMoveUp = deltaY < 0 && element.scrollTop > 1;
      if (canMoveDown || canMoveUp) return true;
    }
    element = element.parentElement;
  }

  return false;
}

export function SmoothWheelScroll() {
  const reduced = useReducedMotion();
  const frame = useRef<number | null>(null);
  const current = useRef(0);
  const target = useRef(0);
  const previousTime = useRef(0);

  useEffect(() => {
    if (reduced || !matchMedia("(pointer: fine)").matches) return;

    const cancelAnimation = () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      current.current = scrollY;
      target.current = scrollY;
      previousTime.current = 0;
    };

    const animate = (time: number) => {
      const elapsed = previousTime.current ? Math.min(32, time - previousTime.current) : 16;
      previousTime.current = time;
      const ease = 1 - Math.exp(-elapsed / INERTIA_MS);
      current.current += (target.current - current.current) * ease;

      if (Math.abs(target.current - current.current) < 0.45) {
        window.scrollTo({ top: target.current, behavior: "auto" });
        frame.current = null;
        previousTime.current = 0;
        return;
      }

      window.scrollTo({ top: current.current, behavior: "auto" });
      frame.current = requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        document.querySelector(".opening") ||
        hasScrollableParent(event.target, event.deltaY)
      ) return;

      event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? innerHeight
          : 1;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);

      if (frame.current === null) {
        current.current = scrollY;
        target.current = scrollY;
      }

      target.current = clamp(
        target.current + event.deltaY * unit * WHEEL_MULTIPLIER,
        0,
        maxScroll,
      );

      if (frame.current === null) frame.current = requestAnimationFrame(animate);
    };

    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", cancelAnimation);
    addEventListener("touchstart", cancelAnimation, { passive: true });
    addEventListener("pointerdown", cancelAnimation, { passive: true });

    return () => {
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", cancelAnimation);
      removeEventListener("touchstart", cancelAnimation);
      removeEventListener("pointerdown", cancelAnimation);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [reduced]);

  return null;
}
