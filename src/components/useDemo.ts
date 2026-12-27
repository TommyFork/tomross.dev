"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type Step = {
  ms: number;
  /** Moves the pointer to the element with this `data-at`, and clicks it as the step ends. */
  click?: string;
};

/** Where an element's middle is inside the demo. Unlike a bounding box, this ignores scaling. */
const middleOf = (element: HTMLElement, demo: HTMLElement) => {
  let x = element.offsetWidth / 2;
  let y = element.offsetHeight / 2;
  for (let at: Element | null = element; at instanceof HTMLElement && at !== demo; at = at.offsetParent) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return `${x}px ${y}px`;
};

/**
 * Loops through the steps of a demo while its project is open, starting over each time it opens.
 * Shows the `still` step before that, without JavaScript, and with reduced motion.
 */
export function useDemo(steps: Step[], still: number) {
  const demo = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLElement>(null);
  const [step, setStep] = useState(still);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const project = demo.current?.closest("li[id]");
    if (!project) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const play = (index: number) => {
      setStep(index);
      timer = window.setTimeout(() => play((index + 1) % steps.length), steps[index].ms);
    };
    const update = () => {
      window.clearTimeout(timer);
      if (reducedMotion.matches) {
        setPlaying(false);
        setStep(still);
      } else if (project.hasAttribute("data-active")) {
        setPlaying(true);
        play(0);
      }
    };

    const observer = new MutationObserver(update);
    observer.observe(project, { attributeFilter: ["data-active"] });
    reducedMotion.addEventListener("change", update);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, [steps, still]);

  useLayoutEffect(() => {
    const { click, ms } = steps[step];
    const target = click && demo.current?.querySelector<HTMLElement>(`[data-at="${click}"]`);
    if (!pointer.current || !demo.current) return;
    pointer.current.toggleAttribute("data-shown", Boolean(target));
    if (!target) return;
    pointer.current.style.translate = middleOf(target, demo.current);
    pointer.current.style.setProperty("--click-at", `${ms - 260}ms`);
  }, [steps, step]);

  return { demo, pointer, step, playing };
}
