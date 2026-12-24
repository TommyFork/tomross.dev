import Image from "next/image";
import { Geist, Inter, JetBrains_Mono, Lato, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

// The products' own typefaces, colors and copy, so each graphic looks like the real thing.
const geist = Geist({ subsets: ["latin"], preload: false });
const inter = Inter({ subsets: ["latin"], preload: false });
const lato = Lato({ subsets: ["latin"], weight: ["300", "400", "700"], style: ["normal", "italic"], preload: false });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], preload: false });
const newsreader = Newsreader({ subsets: ["latin"], preload: false });

function Graphic({
  caption,
  title,
  about,
  children,
}: {
  caption: string;
  title: string;
  about: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="graphic">
      <figcaption>
        <span>{caption}</span>
        <strong>{title}</strong>
      </figcaption>
      {children}
      <div className="about">{about}</div>
    </figure>
  );
}

/** A page from BrightBook's worksheet editor. */
function Worksheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bb-sheet">
      <p className="bb-name">
        <span>Name</span>
        <span>Date</span>
      </p>
      <p className="bb-heading">{title}</p>
      <p className="bb-equation">3x + 5 = 17</p>
      {children}
    </div>
  );
}

/** 3x + 5 drawn as blocks, each as wide as its value once x = 4. */
function Blocks({ x }: { x: string }) {
  return (
    <div className="bb-blocks">
      <i>{x}</i>
      <i>{x}</i>
      <i>{x}</i>
      <i className="solid">5</i>
    </div>
  );
}

export function BrightBookGraphic() {
  return (
    <Graphic
      caption="One problem, taught three ways"
      title="3x + 5 = 17"
      about={
        <>
          <p>
            BrightBook helped teachers build lessons that adapted to each student and classroom. It
            was acquired and merged into DesignMy Education in September 2025.
          </p>
          <Image
            src="/projects/brightbook-check.webp"
            alt="Tommy holding a $10,000 check made out to BrightBook at BU's New Venture Competition"
            width={900}
            height={600}
            loading="eager"
          />
          <Image
            src="/projects/brightbook-shanghai.webp"
            alt="Tommy speaking on a panel in Shanghai"
            width={900}
            height={600}
            loading="eager"
          />
          <ul>
            <li>
              <a href="https://www.bu.edu/innovate/success-at-innovators-night-2025-80k-in-prize-money-student-awards-and-a-visit-from-president-gilliam/">
                2nd of 160 startups
              </a>{" "}
              in BU&rsquo;s 2025 New Venture Competition
            </li>
            <li>Over $20K in non-dilutive funding</li>
            <li>NYU Shanghai panel on AI in education</li>
            <li>
              Press:{" "}
              <a href="https://www.bu.edu/articles/2025/25-years-of-new-venture-competition/">
                BU Today
              </a>
              ,{" "}
              <a href="https://www.bu.edu/innovate/brightbook-is-turning-the-page-on-teacher-burnout-with-help-from-ai/">
                Innovate@BU
              </a>
            </li>
          </ul>
        </>
      }
    >
      <div className={`panels ${geist.className}`}>
        <Worksheet title="With a picture">
          <p>Both bars are the same length. How long is each x?</p>
          <div>
            <Blocks x="x" />
            <div className="bb-blocks">
              <i className="solid">17</i>
            </div>
          </div>
          <p className="bb-answer">x =</p>
        </Worksheet>
        <Worksheet title="Step by step">
          <ol>
            <li>
              Subtract 5 from both sides.
              <b>3x = 12</b>
            </li>
            <li>
              Divide both sides by 3.
              <b>x = 12 ÷ 3</b>
            </li>
          </ol>
          <p className="bb-answer">x =</p>
        </Worksheet>
        <Worksheet title="As a story">
          <p>
            A taxi costs $5 to get in, plus $3 for every mile. Your ride came to $17. How many miles
            did you go?
          </p>
          <div className="bb-lines">
            <hr />
            <hr />
            <hr />
          </div>
          <p className="bb-answer">x =</p>
        </Worksheet>
      </div>
    </Graphic>
  );
}

// Sample names and scores.
const LEADERBOARD = [
  { name: "Maya R.", points: 140 },
  { name: "Jordan K.", points: 130 },
  { name: "You", points: 120 },
  { name: "Sam T.", points: 110 },
  { name: "Priya S.", points: 90 },
  { name: "Leo M.", points: 80 },
];

export function StumpedGraphic() {
  return (
    <Graphic
      caption="Riddles, trading cards and a school leaderboard"
      title="Guess the teacher"
      about={
        <>
          <Image
            className="about-logo"
            src="/logos/nyssba.svg"
            alt="New York State School Boards Association"
            width={240}
            height={112}
            loading="eager"
          />
          <div>
            <p>
              Stumped turned a school&rsquo;s faculty into collectible cards. Students guessed the
              teacher behind each riddle, earned points and competed on a school-wide leaderboard.
            </p>
            <ul>
              <li>Named Champions of Change by the New York State School Boards Association</li>
              <li>Over 700 students reached</li>
              <li>Over 5,000 cards produced</li>
            </ul>
          </div>
        </>
      }
    >
      <div className={`st-cards ${lato.className}`}>
        <div className="st-frame">
          <div className="st-card st-panel">
            <p className="st-heading">Riddle</p>
            <p className="st-question">
              This teacher rolls with a horn on her cart, and she teaches about body parts.
            </p>
            <p className="st-guess">
              <span>Your guess</span>
              Mrs. Gomez
            </p>
            <p className="st-button">Guess</p>
          </div>
        </div>
        <div className="st-frame">
          {/* Every position and size here is measured from the original card. */}
          <div className="st-card st-gomez">
            <Image
              className="st-photo"
              src="/projects/stumped-gomez.webp"
              alt=""
              width={720}
              height={570}
              loading="eager"
            />
            <span className="st-points">10</span>
            <p className="st-name">Mrs. Gomez</p>
            <p className="st-role">Science</p>
            <p className="st-riddle">
              This teacher rolls with a horn on her cart, and she teaches about body parts. You can
              hear her from down the hall, we...
            </p>
            <span className="st-beta">BETA 2020</span>
            <Image
              className="st-logo"
              src="/projects/stumped-logo.webp"
              alt="Stumped"
              width={480}
              height={136}
            />
            <span className="st-code">XyO6gM</span>
          </div>
        </div>
        <div className="st-frame">
          <div className="st-card st-panel">
            <p className="st-heading">Leaderboard</p>
            <ol className="st-ranks">
              {LEADERBOARD.map(({ name, points }, index) => (
                <li key={name} className={name === "You" ? "st-you" : undefined}>
                  <span>{index + 1}</span>
                  {name}
                  <b>{points}</b>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Graphic>
  );
}

const SECRET =
  "Hey! The offer came through. I start in March, and they said yes to remote. Don’t tell Sam yet, I want to do it over dinner on Friday. The booking is at eight, under my name. Bring the good wine, the one from Lisbon. If anyone asks, we’re celebrating your birthday. Yes, I know it’s in June. Just go with it. I’ve told my mum, so assume the whole street knows by now. Parking is behind the church, not in front of it. The code for the gate is 4471. See you there, and please act surprised when I tell you again.";

/** Text that looks encrypted. Seeded, so every build renders the same characters. */
function scramble(length: number) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let seed = 7;
  return Array.from({ length }, () => {
    seed = (seed * 48271) % 2147483647;
    return alphabet[seed % alphabet.length];
  }).join("");
}

export function TextdropGraphic() {
  return (
    <Graphic
      caption="What the server stores, and what your link reveals"
      title="Only your link can read it"
      about={
        <p>
          textdrop.sh is a pastebin that encrypts your text in the browser, so the server never sees
          it. There&rsquo;s no account, and a drop can delete itself after one read.
        </p>
      }
    >
      {/* The lens from textdrop.sh's own page: scrambled text with the message underneath. */}
      <div className={`td-stage ${jetBrainsMono.className}`}>
        <p className="td-cipher" aria-hidden>
          {scramble(1300)}
        </p>
        <p className="td-lens">{SECRET}</p>
        <p className="td-link">
          <span>
            textdrop.sh/V1StGXR8_Z<b>#jXSQ95vQCQsn2hrp</b>
          </span>
          <svg width="18" height="18" viewBox="0 0 256 256" role="img" aria-label="Burns after read">
            <path
              fill="currentColor"
              d="M143.38,17.85a8,8,0,0,0-12.63,3.41l-22,60.41L84.59,58.26a8,8,0,0,0-11.93.89C51,87.53,40,116.08,40,144a88,88,0,0,0,176,0C216,84.55,165.21,36,143.38,17.85Zm40.51,135.49a57.6,57.6,0,0,1-46.56,46.55A7.65,7.65,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"
            />
          </svg>
        </p>
      </div>
    </Graphic>
  );
}

type MapNode = { x: number; y: number; note?: boolean };

// Zenpad's snippet map: snippets are circles, notes are squares.
const NODES: Record<string, MapNode> = {
  "@tone": { x: 262, y: 206 },
  "@system": { x: 142, y: 226 },
  "@format": { x: 128, y: 84 },
  "@persona": { x: 62, y: 310 },
  "@review-pr": { x: 232, y: 66 },
  "@test-plan": { x: 44, y: 160 },
  "@sign-off": { x: 318, y: 336 },
  "Bug triage": { x: 40, y: 40, note: true },
  "Sync review": { x: 196, y: 142, note: true },
  "Offline plan": { x: 34, y: 236, note: true },
  "Thread summary": { x: 300, y: 134, note: true },
  "Launch email": { x: 236, y: 300, note: true },
};

const EDGES = [
  ["Thread summary", "@tone"],
  ["Launch email", "@tone"],
  ["@system", "@tone"],
  ["Sync review", "@system"],
  ["Offline plan", "@system"],
  ["@system", "@persona"],
  ["Bug triage", "@format"],
  ["@review-pr", "@format"],
  ["@test-plan", "@format"],
  ["Sync review", "@review-pr"],
  ["Offline plan", "@test-plan"],
  ["Launch email", "@sign-off"],
];

const SNIPPETS = [
  {
    name: "@tone",
    usage: "Used in 2 notes and 1 snippet",
    body: "Be direct and concise. Lead with the answer, then only the detail that matters.",
  },
  {
    name: "@format",
    usage: "Used in 1 note and 2 snippets",
    body: "Reply in Markdown: a summary, then issues, most severe first.",
  },
  {
    name: "@system",
    usage: "Used in 2 notes",
    body: (
      <>
        <span className={`zp-chip ${inter.className}`}>@persona</span>{" "}
        <span className={`zp-chip ${inter.className}`}>@tone</span>
      </>
    ),
  },
];

function MapLayer({ edges, active }: { edges: string[][]; active?: string }) {
  const names = active ? [...new Set(edges.flat())] : Object.keys(NODES);
  return (
    <>
      {edges.map(([from, to]) => (
        <line
          key={from + to}
          x1={NODES[from].x}
          y1={NODES[from].y}
          x2={NODES[to].x}
          y2={NODES[to].y}
        />
      ))}
      {names.map((name) => {
        const { x, y, note } = NODES[name];
        const size = name === "@tone" || name === "@format" || name === "@system" ? 8 : 6.5;
        return (
          <g key={name} className={`${note ? "zp-note" : ""} ${name === active ? "zp-on" : ""}`}>
            {note ? (
              <rect x={x - 4.5} y={y - 4.5} width="9" height="9" rx="2" />
            ) : (
              <circle cx={x} cy={y} r={size} />
            )}
            <text x={x + size + 6} y={y + 4}>
              {name}
            </text>
          </g>
        );
      })}
    </>
  );
}

export function ZenpadGraphic() {
  return (
    <Graphic
      caption="Edit a snippet once and every note that uses it updates"
      title="Reusable snippets"
      about={
        <p>
          Zenpad is a writing app that runs entirely in your browser, with no account and no server.
          I built it for writing AI prompts, where the same text comes up again and again.
        </p>
      }
    >
      <div className={`zp-window ${inter.className}`}>
        <div className="zp-pages">
          {SNIPPETS.map(({ name, usage, body }) => (
            <div key={name} className="zp-page">
              <p className="zp-kicker">Snippet</p>
              <p className="zp-name">
                <span>@</span>
                {name.slice(1)}
              </p>
              <p className="zp-meta">{usage}</p>
              <p className={`zp-body ${newsreader.className}`}>{body}</p>
            </div>
          ))}
        </div>
        <svg className="zp-map" viewBox="0 0 430 370" aria-hidden>
          <g className="zp-base">
            <MapLayer edges={EDGES} />
          </g>
          {SNIPPETS.map(({ name }) => (
            <g key={name} className="zp-lit">
              <MapLayer edges={EDGES.filter((edge) => edge.includes(name))} active={name} />
            </g>
          ))}
        </svg>
      </div>
    </Graphic>
  );
}
