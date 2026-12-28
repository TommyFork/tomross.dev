"use client";

import { useEffect, useState, type ReactNode, type Ref } from "react";

export function Pointer({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <i ref={ref} className="demo-pointer">
      <svg width="20" height="22" viewBox="0 0 20 22">
        <path d="M2 1.5v16l4.3-3.9 2.7 6.2 3-1.3-2.7-6.1h5.9z" />
      </svg>
    </i>
  );
}

const TYPING_MS = 30;

/** Types its text out. The rest is there but hidden, so nothing moves as it fills in. */
export function Typed({ text }: { text: string }) {
  const [count, setCount] = useState(0);
  const done = count >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => setCount((n) => n + 1), TYPING_MS);
    return () => window.clearInterval(timer);
  }, [done]);

  return (
    <>
      {text.slice(0, count)}
      <i className="caret" />
      <span className="demo-untyped">{text.slice(count)}</span>
    </>
  );
}

const CIPHER = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const SCRAMBLE_FRAMES = 18;
const SCRAMBLE_MS = 45;

export type Token = { text: string; color?: string };

/** Turns text into ciphertext or back, a few letters at a time. */
export function Scrambled({ tokens, to }: { tokens: Token[]; to: "cipher" | "plain" }) {
  const [frame, setFrame] = useState(0);
  const done = to === "plain" && frame >= SCRAMBLE_FRAMES;

  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => setFrame((n) => n + 1), SCRAMBLE_MS);
    return () => window.clearInterval(timer);
  }, [done]);

  const changed = frame / SCRAMBLE_FRAMES;
  let position = 0;
  return tokens.map(({ text, color }, index) => {
    const letters: ReactNode[] = Array.from(text, (letter) => {
      const seed = position++;
      // Each letter has its own fixed moment to change.
      const flipped = ((seed * 37) % 101) / 101 < changed;
      if (letter.trim() === "" || flipped === (to === "plain")) return letter;
      return CIPHER[(seed * 29 + frame * 17) % CIPHER.length];
    });
    return (
      <span key={index} style={{ color }}>
        {letters.join("")}
      </span>
    );
  });
}
