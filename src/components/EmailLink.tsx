"use client";

import { useState } from "react";
import { getEmailAddress } from "@/lib/email";

const focusOnMount = (el: HTMLAnchorElement | null) => el?.focus();

/** Keeps the address out of the served HTML: it only renders after a click. */
export default function EmailLink() {
  const [email, setEmail] = useState<string | null>(null);

  if (email) {
    return (
      <a href={`mailto:${email}`} ref={focusOnMount}>
        {email}
      </a>
    );
  }

  return (
    <button type="button" className="cursor-pointer" onClick={() => setEmail(getEmailAddress())}>
      Email
    </button>
  );
}
