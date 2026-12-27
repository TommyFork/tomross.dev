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

const SUPPORT_LEVELS = ["No hints", "Some support", "Full support"];

/** A page from BrightBook's worksheet editor, under a meter of how much help it gives. */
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
        {children}
      </div>
    </div>
  );
}

export function BrightBookGraphic() {
  return (
    <Graphic
      caption="One problem, with as much help as each student needs"
      title="3x + 5 = 17"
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
        <Worksheet title="With a picture" support={2}>
          <p className="bb-equation">3x + 5 = 17</p>
          {/* 3x + 5 drawn as blocks, each as wide as its value once x = 4. */}
          <div>
            <div className="bb-blocks">
              <i>x</i>
              <i>x</i>
              <i>x</i>
              <i className="solid">5</i>
            </div>
            <div className="bb-blocks">
              <i className="solid">17</i>
            </div>
          </div>
          <ol>
            <li>
              Take the 5 off both bars.
              <b>17 &minus; 5 = 12</b>
            </li>
            <li>
              Split 12 into 3 equal parts.
              <b>
                12 &divide; 3 = <u />
              </b>
            </li>
          </ol>
          <p className="bb-answer">x =</p>
        </Worksheet>
        <Worksheet title="Step by step" support={1}>
          <p className="bb-equation">3x + 5 = 17</p>
          <ol>
            <li>
              Subtract 5 from both sides.
              <b>
                3x = <u />
              </b>
            </li>
            <li>
              Divide both sides by <u />.
              <b>
                x = <u /> &divide; <u />
              </b>
            </li>
          </ol>
          <p className="bb-hint">
            <b>Hint</b> Undo the + 5 first.
          </p>
          <p className="bb-answer">x =</p>
        </Worksheet>
        <Worksheet title="As a story" support={0}>
          <p>
            A taxi costs $5 to get in, plus $3 for every mile. Your ride came to $17. How many miles
            did you go?
          </p>
          <p>Write an equation, then solve it.</p>
          <div className="bb-lines">
            <hr />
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

/** Icons from Phosphor, which textdrop.sh uses. */
const PHOSPHOR = {
  text: "M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z",
  clock: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z",
  people: "M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z",
  fire: "M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z",
  lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z",
  arrowUp: "M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z",
  copy: "M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z",
  lockFill: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96Z",
};

function Phosphor({ name, size = 18 }: { name: keyof typeof PHOSPHOR; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden>
      <path d={PHOSPHOR[name]} />
    </svg>
  );
}

/** A working QR code for https://textdrop.sh. */
const QR_PATH =
  "M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM12 0h1v1h-1zM13 0h1v1h-1zM15 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM10 1h1v1h-1zM12 1h1v1h-1zM14 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM9 2h1v1h-1zM12 2h1v1h-1zM14 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM12 3h1v1h-1zM13 3h1v1h-1zM14 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM14 4h1v1h-1zM15 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM8 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM19 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM24 8h1v1h-1zM0 9h1v1h-1zM2 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM23 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM10 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM21 10h1v1h-1zM22 10h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM19 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM21 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM0 13h1v1h-1zM1 13h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM16 13h1v1h-1zM17 13h1v1h-1zM20 13h1v1h-1zM23 13h1v1h-1zM3 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM2 15h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM8 15h1v1h-1zM12 15h1v1h-1zM14 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM22 15h1v1h-1zM23 15h1v1h-1zM0 16h1v1h-1zM1 16h1v1h-1zM3 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM21 16h1v1h-1zM22 16h1v1h-1zM8 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM13 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM12 20h1v1h-1zM13 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM21 20h1v1h-1zM22 20h1v1h-1zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM10 21h1v1h-1zM13 21h1v1h-1zM14 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM19 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM16 22h1v1h-1zM18 22h1v1h-1zM21 22h1v1h-1zM23 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM12 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM22 23h1v1h-1zM23 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM11 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM18 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1z";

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
      <div className={`td-screens ${jetBrainsMono.className}`}>
        <div className="td-panel">
          <div className="td-text">
            <p>Notes from today&rsquo;s call</p>
            <p>
              - Ship the import fix Monday
              <br />- Priya is writing the docs
              <br />- Demo moved to 3pm Thursday
            </p>
            <p>
              Anything I missed?
              <i className="caret" />
            </p>
          </div>
          <div className="td-dock">
            <span>
              <Phosphor name="text" />
            </span>
            <span className="td-expiry">
              <Phosphor name="clock" /> 1d
            </span>
            <span>
              <Phosphor name="people" />
            </span>
            <span>
              <Phosphor name="fire" />
            </span>
            <span>
              <Phosphor name="lock" />
            </span>
            <span className="td-drop">
              <Phosphor name="arrowUp" />
            </span>
          </div>
        </div>
        <div className="td-panel td-share">
          <p className="td-title">Ready to share</p>
          <p className="td-link">
            textdrop.sh/V1StGXR8_Z<b>#jXSQ95vQCQsn2hrp</b>
          </p>
          <p className="td-encrypted">
            <Phosphor name="lockFill" size={13} /> Encrypted
          </p>
          <span className="td-copy">
            <Phosphor name="copy" size={16} /> Copy
          </span>
          <svg className="td-qr" viewBox="-2 -2 29 29" role="img" aria-label="QR code for textdrop.sh">
            <path d={QR_PATH} shapeRendering="crispEdges" />
          </svg>
        </div>
      </div>
    </Graphic>
  );
}

/** Zenpad's own icon paths. */
const ZENPAD_ICONS = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  copy: "M9 9.5A1.5 1.5 0 0 1 10.5 8h8A1.5 1.5 0 0 1 20 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 9 18.5zM15 8V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H9",
};

function ZenpadIcon({ name }: { name: keyof typeof ZENPAD_ICONS }) {
  return (
    <svg className="zp-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden>
      <path d={ZENPAD_ICONS[name]} />
    </svg>
  );
}

const ZENPAD_NOTES = [
  { title: "Weekly update", age: "now", start: "The import fix went out on" },
  { title: "Onboarding ideas", age: "2h", start: "One question at a time" },
  { title: "Reading list", age: "5h", start: "Start with the short ones" },
];

export function ZenpadGraphic() {
  return (
    <Graphic
      caption="No account, and it works offline"
      title="Open it and start writing"
      about={
        <p>
          Zenpad is a writing app that lives entirely in your browser. I built it for writing AI
          prompts, so text you reuse can be saved once and dropped into any note.{" "}
          <a href="https://zenpad.pages.dev">Open Zenpad</a>
        </p>
      }
    >
      <div className={`zp-window ${inter.className}`}>
        <div className="zp-sidebar">
          <p className="zp-search">
            <ZenpadIcon name="search" /> Search
          </p>
          <p className="zp-kicker">Notes</p>
          {ZENPAD_NOTES.map(({ title, age, start }) => (
            <p key={title} className="zp-item">
              <b>{title}</b>
              <span>{age}</span>
              <small>{start}</small>
            </p>
          ))}
          <p className="zp-kicker">Snippets</p>
          <p className="zp-snippet">@tone</p>
          <p className="zp-snippet">@sign-off</p>
        </div>
        <div className="zp-editor">
          <p className="zp-bar">
            <span>
              <ZenpadIcon name="eye" /> Preview
            </span>
            <span className="zp-copy">
              <ZenpadIcon name="copy" /> Copy
            </span>
          </p>
          <div className={`zp-note ${newsreader.className}`}>
            <p className="zp-heading">
              <span>#</span> Weekly update
            </p>
            <p>
              The import fix went out on Monday. Two teams have already moved over, and neither
              needed any help.
            </p>
            <p>
              Next is onboarding. I want it to feel like answering one question at a time
              <i className="caret" />
            </p>
            <p>
              <span className={`zp-chip ${inter.className}`}>@sign-off</span>
            </p>
          </div>
        </div>
      </div>
    </Graphic>
  );
}
