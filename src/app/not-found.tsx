"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          router.replace("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <main className="fade-in mx-auto w-full max-w-xl px-6 py-24 font-serif text-xl leading-relaxed text-muted sm:py-40">
      <h1 className="mb-10 text-foreground">Nothing here.</h1>
      <p>
        Taking you <Link href="/" className="prose-link">home</Link> in{" "}
        <span className="tabular-nums">{countdown}</span>.
      </p>
    </main>
  );
}
