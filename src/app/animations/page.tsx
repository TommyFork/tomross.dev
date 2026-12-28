import type { Metadata } from "next";
import MachineBench from "@/components/MachineBench";

/** For reviewing the background machines. Nothing links here, and search engines skip it. */
export const metadata: Metadata = {
  title: "Animations",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function AnimationsPage() {
  return <MachineBench />;
}
