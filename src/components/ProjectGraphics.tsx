import Image from "next/image";
import { Geist, Inter, JetBrains_Mono, Lato, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import TextdropDemo from "@/components/TextdropDemo";
import ZenpadDemo from "@/components/ZenpadDemo";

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

const SUPPORT_LEVELS = ["No hints", "Some support", "Full support"];

/** The taxi problem on a page from BrightBook's worksheet editor, under a meter of how much help it gives. */
function Worksheet({
  title,
  support,
  children,
}: {
  title: string;
  support: 0 | 1 | 2;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="bb-support">
        <span aria-hidden>
          {[0, 1, 2].map((bar) => (
            <i key={bar} className={bar <= support ? "on" : undefined} />
          ))}
        </span>
        {SUPPORT_LEVELS[support]}
      </p>
      <div className="bb-sheet">
        <p className="bb-name">
          <span>Name</span>
          <span>Date</span>
        </p>
        <p className="bb-heading">{title}</p>
        <p>
          A taxi costs $5 to get in, plus $3 for every mile. Your ride cost $17. How many miles did
          you go?
        </p>
        {children}
        <p className="bb-answer">Miles:</p>
      </div>
    </div>
  );
}

/** Cost against miles. The line is started, and the student carries it on up to $17. */
function RideGraph() {
  const x = (miles: number) => 30 + miles * 32;
  const y = (cost: number) => 126 - cost * 6;
  return (
    <svg className="bb-graph" viewBox="0 0 200 156" role="img" aria-label="Graph of cost by miles">
      {[1, 2, 3, 4, 5].map((miles) => (
        <path key={miles} className="grid" d={`M${x(miles)} ${y(0)}V${y(20)}`} />
      ))}
      {[5, 10, 15, 20].map((cost) => (
        <path key={cost} className="grid" d={`M${x(0)} ${y(cost)}H${x(5)}`} />
      ))}
      <path className="axis" d={`M${x(0)} ${y(20)}V${y(0)}H${x(5)}`} />
      <path className="goal" d={`M${x(0)} ${y(17)}H${x(5)}`} />
      <path className="line" d={`M${x(0)} ${y(5)}L${x(2)} ${y(11)}`} />
      {[0, 1, 2].map((miles) => (
        <circle key={miles} cx={x(miles)} cy={y(5 + 3 * miles)} r="3.5" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((miles) => (
        <text key={miles} x={x(miles)} y={y(0) + 13} textAnchor="middle">
          {miles}
        </text>
      ))}
      <text x={x(0) - 5} y={y(5) + 3} textAnchor="end">
        $5
      </text>
      <text className="total" x={x(0) - 5} y={y(17) + 3} textAnchor="end">
        $17
      </text>
      <text x={x(2.5)} y={y(0) + 27} textAnchor="middle">
        Miles
      </text>
    </svg>
  );
}

export function BrightBookGraphic() {
  return (
    <Graphic
      caption="The same problem, with a different way to start it"
      title="Helping kids get from 0 to 1"
      about={
        <>
          <p>
            BrightBook helped teachers scaffold their lessons, so every student got the right amount
            of support. It was acquired and merged into DesignMy Education in September 2025.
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
        <Worksheet title="Word problem" support={0}>
          <div className="bb-lines">
            <hr />
            <hr />
            <hr />
            <hr />
            <hr />
          </div>
        </Worksheet>
        <Worksheet title="With a table" support={1}>
          <table>
            <thead>
              <tr>
                <th>Miles (x)</th>
                <th>Cost (y)</th>
              </tr>
            </thead>
            <tbody>
              {[
                [0, "$5"],
                [1, "$8"],
                [2, "$11"],
                [3, ""],
                ["", "$17"],
              ].map(([miles, cost]) => (
                <tr key={`${miles}${cost}`}>
                  <td>{miles}</td>
                  <td>{cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Worksheet>
        <Worksheet title="With a graph" support={2}>
          <RideGraph />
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
      caption="No account, and it can delete itself after one read"
      title="Paste text, get a link"
      about={
        <p>
          textdrop.sh is a pastebin that encrypts your text in the browser, so the server never sees
          it. <a href="https://textdrop.sh">Open textdrop.sh</a>
        </p>
      }
    >
      <TextdropDemo className={jetBrainsMono.className} />
    </Graphic>
  );
}

export function ZenpadGraphic() {
  return (
    <Graphic
      caption="No account, and it works offline"
      title="Save it once, use it in any note"
      about={
        <p>
          Zenpad is a writing app that lives entirely in your browser. I built it for writing AI
          prompts, so text you reuse can be saved once and dropped into any note.{" "}
          <a href="https://zenpad.pages.dev">Open Zenpad</a>
        </p>
      }
    >
      <ZenpadDemo className={inter.className} serif={newsreader.className} />
    </Graphic>
  );
}
