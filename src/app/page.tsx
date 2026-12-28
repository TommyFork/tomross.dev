import Image from "next/image";
import type { ReactNode } from "react";
import EmailLink from "@/components/EmailLink";
import { getEmailAddress, scramble } from "@/lib/email";
import Machines from "@/components/Machines";
import ProjectHover from "@/components/ProjectHover";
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

/** A link that shows the company's logo and a one-line summary on hover or focus. */
function Company({
  name,
  href,
  logo,
  project,
  children,
}: {
  name: string;
  href: string;
  logo: { src: string; width: number; height: number };
  /** Also opens this project's preview. */
  project?: string;
  children: ReactNode;
}) {
  const id = `about-${name.toLowerCase()}`;
  return (
    <span className="company">
      <a href={href} aria-describedby={id} data-project={project}>
        {name}
      </a>
      <span className="popover" role="tooltip" id={id}>
        <Image {...logo} alt="" />
        {children}
      </span>
    </span>
  );
}

export default function Home() {
  return (
    <main>
      <Machines />
      <h1>Tommy Ross</h1>
      <div className="bio">
        <p>I&rsquo;m a software engineer and product builder in Boston.</p>
        <p>
          I work at{" "}
          <Company
            name="Belisar"
            href="https://belisar.com/"
            logo={{ src: "/logos/belisar.svg", width: 103, height: 26 }}
          >
            An AI-native CRM for companies that sell to the government.
          </Company>
          , where I build AI-native software for the Pentagon. My work centers on Belisar&rsquo;s government product, an AI-native
          acquisition suite for federal procurement.
        </p>
        <p>
          Before that, I built AI agents at{" "}
          <Company
            name="Vendr"
            href="https://www.vendr.com/"
            logo={{ src: "/logos/vendr.svg", width: 96, height: 26 }}
          >
            Helps companies see fair prices for software and negotiate better deals.
          </Company>{" "}
          that autonomously negotiated enterprise software deals. In college, I founded{" "}
          <Company
            name="BrightBook"
            href="#brightbook"
            logo={{ src: "/logos/brightbook.svg", width: 121, height: 26 }}
            project="brightbook"
          >
            Helped teachers give every student the right amount of support. Acquired in 2025.
          </Company>
          , a platform that personalizes lessons for each student, which was piloted in Boston Public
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
              <span className="name">{name}</span>
              <span className="summary">{description}</span>
            </>
          );
          return (
            <li key={id} id={id}>
              {href ? (
                <a className="label" href={href} data-project={id} aria-expanded={false}>
                  {label}
                </a>
              ) : (
                <button type="button" className="label" data-project={id} aria-expanded={false}>
                  {label}
                </button>
              )}
              <div className="preview">
                <div data-project={id}>{preview}</div>
              </div>
            </li>
          );
        })}
      </ul>

      <nav aria-label="Contact" className="flex flex-wrap gap-x-[22px]">
        <EmailLink scrambled={scramble(getEmailAddress())} />
        <a href="https://github.com/TommyFork">GitHub</a>
        <a href="https://www.linkedin.com/in/rosstommy/">LinkedIn</a>
      </nav>
      <ProjectHover />
    </main>
  );
}
