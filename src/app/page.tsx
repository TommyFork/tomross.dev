import Image from "next/image";
import type { ReactNode } from "react";
import BrightBookGraphic from "@/components/BrightBookGraphic";
import EmailLink from "@/components/EmailLink";

type Project = {
  id: string;
  name: string;
  description: string;
  href?: string;
  preview: ReactNode;
};

const PROJECTS: Project[] = [
  {
    id: "brightbook",
    name: "BrightBook",
    description: "Lessons that adapt to each student. Acquired in 2025.",
    preview: <BrightBookGraphic />,
  },
  {
    id: "stumped",
    name: "Stumped",
    description: "A school-wide scavenger hunt for teacher trading cards.",
    preview: (
      <Image
        src="/projects/stumped.webp"
        alt="A hand holding three Stumped cards, each with a staff member's photo and a riddle"
        width={1400}
        height={1426}
      />
    ),
  },
  {
    id: "textdrop",
    name: "textdrop.sh",
    description: "Share text with a link that can burn after reading.",
    href: "https://textdrop.sh",
    preview: (
      <Image
        src="/projects/textdrop.webp"
        alt="The textdrop.sh editor with a short note typed in"
        width={1800}
        height={1244}
      />
    ),
  },
  {
    id: "zenpad",
    name: "Zenpad",
    description: "A calm, offline place to write.",
    href: "https://zenpad.pages.dev",
    preview: (
      <Image
        src="/projects/zenpad.webp"
        alt="Zenpad open on its welcome note"
        width={1800}
        height={1244}
      />
    ),
  },
];

export default function Home() {
  return (
    <main>
      <h1>Tommy Ross</h1>
      <div className="bio">
        <p>
          I&rsquo;m a software engineer and builder based in Boston. I work at{" "}
          <a href="https://belisar.com/">Belisar</a>, where I build AI-native software for federal
          defense procurement. Before that I was at <a href="https://www.vendr.com/">Vendr</a>.
        </p>
        <p>
          I started coding in middle school by building Minecraft plugins for my friends. I also
          love my dog, getting out in nature, and trying new food.
        </p>
      </div>

      <ul className="projects">
        {PROJECTS.map(({ id, name, description, href, preview }) => {
          const label = (
            <>
              <h2>{name}</h2>
              <p>{description}</p>
            </>
          );
          return (
            <li key={id} id={id}>
              {href ? (
                <a className="label" href={href}>
                  {label}
                </a>
              ) : (
                <div className="label">{label}</div>
              )}
              <div className="preview">{preview}</div>
            </li>
          );
        })}
      </ul>

      <nav aria-label="Contact" className="flex flex-wrap gap-x-[22px]">
        <EmailLink />
        <a href="https://github.com/TommyFork">GitHub</a>
        <a href="https://www.linkedin.com/in/rosstommy/">LinkedIn</a>
      </nav>
    </main>
  );
}
