import type { ReactNode } from "react";
import ContactModalLink from "@/components/ContactModalLink";
import { EnvelopeIcon, GitHubIcon, LinkedInIcon } from "@/components/icons/SocialIcons";
import { SOCIAL_LINKS } from "@/lib/social-links";

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="prose-link">
      {children}
    </a>
  );
}

function SocialIconLinks() {
  return (
    <ul className="flex items-center gap-6 pt-3">
      <li>
        <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="icon-link">
          <GitHubIcon width={20} height={20} />
        </a>
      </li>
      <li>
        <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="icon-link">
          <LinkedInIcon width={20} height={20} />
        </a>
      </li>
      <li>
        <ContactModalLink href="#contact" aria-label="Email" className="icon-link">
          <EnvelopeIcon width={20} height={20} />
        </ContactModalLink>
      </li>
    </ul>
  );
}

export default function Letter() {
  return (
    <div className="letter fade-in max-w-md shrink-0 space-y-4 text-base leading-relaxed sm:space-y-5 sm:text-lg text-muted [animation-delay:600ms]">
      <h1 className="letter-name">Tommy Ross</h1>
      <p>I’m a software engineer in Boston.</p>
      <p>
        I work at <ExternalLink href="https://belisar.com/">Belisar</ExternalLink>, where I build AI
        software for defense. Most of it runs in secure government environments, so a lot of my work
        is about making it dependable.
      </p>
      <p>
        Before that, I built AI that negotiated enterprise software deals at{" "}
        <ExternalLink href="https://www.vendr.com/">Vendr</ExternalLink>, and founded{" "}
        <ExternalLink href="https://www.bu.edu/innovate/brightbook-is-turning-the-page-on-teacher-burnout-with-help-from-ai/">
          BrightBook
        </ExternalLink>
        , a lesson planning tool piloted in Boston Public Schools and acquired in 2025.
      </p>
      <SocialIconLinks />
    </div>
  );
}
