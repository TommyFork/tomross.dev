import type { ReactNode } from "react";
import EmailLink from "@/components/EmailLink";
import {
  BrightBookGraphic,
  StumpedGraphic,
  TextdropGraphic,
  ZenpadGraphic,
} from "@/components/ProjectGraphics";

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
    preview: <StumpedGraphic />,
  },
  {
    id: "textdrop",
    name: "textdrop.sh",
    description: "Share text with a link that can burn after reading.",
    href: "https://textdrop.sh",
    preview: <TextdropGraphic />,
  },
  {
    id: "zenpad",
    name: "Zenpad",
    description: "A calm, offline place to write.",
    href: "https://zenpad.pages.dev",
    preview: <ZenpadGraphic />,
  },
];

export default function Home() {
  return (
    <main>
      <h1>Tommy Ross</h1>
      <div className="bio">
        <p>I&rsquo;m a software engineer and product builder in Boston.</p>
        <p>
          I work at <a href="https://belisar.com/">Belisar</a>, where I build AI-native software for
          the Pentagon. My work centers on Belisar&rsquo;s government product, an AI-native
          acquisition suite for federal procurement.
        </p>
        <p>
          Before that, I built AI agents at <a href="https://www.vendr.com/">Vendr</a> that
          autonomously negotiated enterprise software deals. In college, I founded BrightBook, a
          platform that personalizes lessons for each student, which was piloted in Boston Public
          Schools.
        </p>
        <p>
          I think a lot about self-improving software, what changes when compute is abundant, and
          what past technological revolutions can teach us about this one.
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
