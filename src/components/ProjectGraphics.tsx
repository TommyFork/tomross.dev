import Image from "next/image";
import { Geist, Inter, JetBrains_Mono, Lato, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

// The products' own typefaces, colors and copy, so each graphic looks like the real thing.
const geist = Geist({ subsets: ["latin"] });
const inter = Inter({ subsets: ["latin"] });
const lato = Lato({ subsets: ["latin"], weight: ["300", "400", "700"], style: ["normal", "italic"] });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"] });
const newsreader = Newsreader({ subsets: ["latin"] });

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

/** A Phosphor icon, as used in textdrop.sh. */
function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  fire: "M143.38,17.85a8,8,0,0,0-12.63,3.41l-22,60.41L84.59,58.26a8,8,0,0,0-11.93.89C51,87.53,40,116.08,40,144a88,88,0,0,0,176,0C216,84.55,165.21,36,143.38,17.85Zm40.51,135.49a57.6,57.6,0,0,1-46.56,46.55A7.65,7.65,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z",
  arrowUp:
    "M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z",
  clock:
    "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z",
  lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96Z",
  copy: "M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z",
  fileDashed:
    "M80,224a8,8,0,0,1-8,8H56a16,16,0,0,1-16-16V184a8,8,0,0,1,16,0v32H72A8,8,0,0,1,80,224ZM216,88v48a8,8,0,0,1-16,0V96H152a8,8,0,0,1-8-8V40H120a8,8,0,0,1,0-16h32a8,8,0,0,1,5.66,2.34l56,56A8,8,0,0,1,216,88Zm-56-8h28.69L160,51.31ZM80,24H56A16,16,0,0,0,40,40V64a8,8,0,0,0,16,0V40H80a8,8,0,0,0,0-16ZM208,168a8,8,0,0,0-8,8v40h-8a8,8,0,0,0,0,16h8a16,16,0,0,0,16-16V176A8,8,0,0,0,208,168ZM48,152a8,8,0,0,0,8-8V104a8,8,0,0,0-16,0v40A8,8,0,0,0,48,152Zm104,64H112a8,8,0,0,0,0,16h40a8,8,0,0,0,0-16Z",
};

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
          <Image
            src="/projects/brightbook-check.webp"
            alt="Tommy holding a $10,000 check made out to BrightBook at BU's New Venture Competition"
            width={1000}
            height={675}
            loading="eager"
          />
          <div>
            <p>
              BrightBook helped teachers build lessons that adapted to each student and classroom.
              It was acquired and merged into DesignMy Education in September 2025.
            </p>
            <ul>
              <li>2nd of 160 startups in BU&rsquo;s 2025 New Venture Competition</li>
              <li>Over $20K raised in non-dilutive funding</li>
              <li>Piloted in Boston Public Schools</li>
              <li>Spoke on an NYU Shanghai panel about the future of AI in education</li>
            </ul>
          </div>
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

export function TextdropGraphic() {
  return (
    <Graphic
      caption="Encrypted text that deletes itself once it’s read"
      title="Burn after read"
      about={
        <p>
          textdrop.sh is a pastebin that encrypts your text in the browser, so the server never sees
          it. There&rsquo;s no account, and a drop can delete itself after one read.
        </p>
      }
    >
      <div className={`panels ${jetBrainsMono.className}`}>
        <div className="td-panel">
          <p className="td-text">
            The gate code is 4471.
            <br />
            Use the side door.
          </p>
          <div className="td-dock">
            <span className="td-expiry">
              <Icon d={ICONS.clock} /> 1d
            </span>
            <span className="td-burn">
              <Icon d={ICONS.fire} size={18} />
            </span>
            <span className="td-drop">
              <Icon d={ICONS.arrowUp} size={18} />
            </span>
          </div>
        </div>
        <div className="td-panel">
          <p className="td-title">Ready to share</p>
          <p className="td-link">
            https://textdrop.sh/ V1StGXR8_Z<b>#jXSQ95vQCQsn2hrp4fA3y7NYNDEwWXwzx9SNmgiX2sE</b>
          </p>
          <p className="td-encrypted">
            <Icon d={ICONS.lock} size={13} /> Encrypted
          </p>
          <span className="td-copy">
            <Icon d={ICONS.copy} /> Copy
          </span>
        </div>
        <div className="td-panel td-missing">
          <span className="td-tile">
            <Icon d={ICONS.fileDashed} size={22} />
          </span>
          <p className="td-status">Paste not found</p>
          <p className="td-note">
            This paste doesn&rsquo;t exist, has expired, or was burned after reading.
          </p>
        </div>
      </div>
    </Graphic>
  );
}

export function ZenpadGraphic() {
  const snippet = "Be direct and concise. Lead with the answer, then only the detail that matters.";
  const ui = inter.className;
  return (
    <Graphic
      caption="Type @ to drop saved text into a note"
      title="Reusable snippets"
      about={
        <p>
          Zenpad is a writing app that runs entirely in your browser, with no account and no server.
          I built it for writing AI prompts, where the same text comes up again and again.
        </p>
      }
    >
      <div className={`panels ${newsreader.className}`}>
        <div className="zp-page">
          <p className={`zp-name ${ui}`}>
            <span>@</span>tone
          </p>
          <p className={`zp-meta ${ui}`}>Used in 1 note.</p>
          <p>{snippet}</p>
        </div>
        <div className="zp-page">
          <p className="zp-heading">
            <span>#</span> Thread summary
          </p>
          <p>Summarize this thread for the team.</p>
          <p>
            <span className={`zp-chip ${ui}`}>@tone</span>
          </p>
        </div>
        <div className="zp-page">
          <p className="zp-heading">Thread summary</p>
          <p>Summarize this thread for the team.</p>
          <p>
            <span className="zp-filled">{snippet}</span>
          </p>
          <span className={`zp-copy ${ui}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
              <path d="M9 9.5A1.5 1.5 0 0 1 10.5 8h8A1.5 1.5 0 0 1 20 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 9 18.5zM15 8V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H9" />
            </svg>
            Copy
          </span>
        </div>
      </div>
    </Graphic>
  );
}
