"use client";

import { useEffect } from "react";

const SWITCH_DELAY = 90;
const CLOSE_DELAY = 400;

/** Must match the side-by-side media query in globals.css. */
export const SIDE_BY_SIDE = "(min-width: 1000px) and (min-height: 560px) and (hover: hover)";

const projectOf = (target: EventTarget | null) => {
  const id = (target as Element | null)
    ?.closest?.("[data-project]")
    ?.getAttribute("data-project");
  return id ? document.getElementById(id) : null;
};

const setOpen = (project: Element | null, open: boolean) => {
  project?.toggleAttribute("data-active", open);
  project?.querySelector(".label")?.setAttribute("aria-expanded", String(open));
};

/**
 * Opens project previews. Side by side, hover or focus opens one at a time, and short delays let
 * the pointer cross other projects on its way to the links inside a preview. On phones and small
 * windows, tapping a project expands it in place.
 */
export default function ProjectHover() {
  useEffect(() => {
    const sideBySide = window.matchMedia(SIDE_BY_SIDE);
    let active: Element | null = null;
    let timer: number | undefined;

    const show = (next: Element | null) => {
      setOpen(active, false);
      setOpen(next, true);
      active = next;
    };

    const onTarget = (event: Event) => {
      if (!sideBySide.matches) return;
      const next = projectOf(event.target);
      window.clearTimeout(timer);
      if (next === active) return;
      if (event.type === "focusin" || (next && !active)) {
        show(next);
      } else {
        timer = window.setTimeout(() => show(next), next ? SWITCH_DELAY : CLOSE_DELAY);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (sideBySide.matches || event.metaKey || event.ctrlKey) return;
      const trigger = (event.target as Element).closest(".label, .bio [data-project]");
      const project = projectOf(trigger);
      if (!trigger || !project) return;
      if (trigger.matches(".label")) {
        event.preventDefault();
        setOpen(project, !project.hasAttribute("data-active"));
      } else {
        setOpen(project, true);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && sideBySide.matches) show(null);
    };

    const onLeave = () => {
      if (!sideBySide.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => show(null), CLOSE_DELAY);
    };

    const reset = () => {
      window.clearTimeout(timer);
      active = null;
      document.querySelectorAll("[data-active]").forEach((project) => setOpen(project, false));
    };

    // Images wait for the first sign of someone there, which is still before a preview can open.
    const interaction = new AbortController();
    const loadImages = () => {
      document.querySelector("main")?.setAttribute("data-images", "");
      interaction.abort();
    };
    for (const type of ["pointermove", "pointerdown", "keydown", "focusin"]) {
      document.addEventListener(type, loadImages, { signal: interaction.signal, passive: true });
    }

    document.addEventListener("pointerover", onTarget);
    document.addEventListener("focusin", onTarget);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.documentElement.addEventListener("pointerleave", onLeave);
    sideBySide.addEventListener("change", reset);
    return () => {
      reset();
      interaction.abort();
      document.removeEventListener("pointerover", onTarget);
      document.removeEventListener("focusin", onTarget);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      sideBySide.removeEventListener("change", reset);
    };
  }, []);

  return null;
}
