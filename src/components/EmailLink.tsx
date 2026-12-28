"use client";

import { useState } from "react";
import { unscramble } from "@/lib/email";

const focusOnMount = (el: HTMLAnchorElement | null) => el?.focus();

/** Keeps the address out of the served files: it is only put together after a click. */
export default function EmailLink({ scrambled }: { scrambled: string }) {
  const [email, setEmail] = useState<string | null>(null);

  if (email) {
    return (
      <a href={`mailto:${email}`} ref={focusOnMount}>
        {email}
      </a>
    );
  }

  return (
    <button type="button" className="cursor-pointer" onClick={() => setEmail(unscramble(scrambled))}>
      Email
    </button>
  );
}
