"use client";

import { useEffect } from "react";

const SWITCH_DELAY = 90;
const CLOSE_DELAY = 400;

/**
 * Opens a project's preview when its label, or any `data-project` link, is hovered or focused.
 * Short delays let the pointer cross other projects on its way to the links inside a preview.
 */
export default function ProjectHover() {
  useEffect(() => {
    let active: Element | null = null;
    let timer: number | undefined;

    const show = (next: Element | null) => {
      active?.removeAttribute("data-active");
      next?.setAttribute("data-active", "");
      active = next;
    };

    const onTarget = (event: Event) => {
      const target = event.target as Element;
      const id = target.closest?.("[data-project]")?.getAttribute("data-project");
      const next = id ? document.getElementById(id) : null;
      window.clearTimeout(timer);
      if (next === active) return;
      if (event.type === "focusin") {
        show(next);
      } else if (next && !active) {
        show(next);
      } else {
        timer = window.setTimeout(() => show(next), next ? SWITCH_DELAY : CLOSE_DELAY);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") show(null);
    };

    const onLeave = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => show(null), CLOSE_DELAY);
    };

    document.addEventListener("pointerover", onTarget);
    document.addEventListener("focusin", onTarget);
    document.addEventListener("keydown", onKey);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearTimeout(timer);
      show(null);
      document.removeEventListener("pointerover", onTarget);
      document.removeEventListener("focusin", onTarget);
      document.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
