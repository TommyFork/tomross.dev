"use client";

import { Pointer, Scrambled, type Token } from "@/components/DemoParts";
import { useDemo, type Step } from "@/components/useDemo";

/** textdrop.sh uses Phosphor icons. */
const PHOSPHOR = {
  text: "M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z",
  clock: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z",
  people: "M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z",
  fire: "M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z",
  lock: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z",
  arrowUp: "M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z",
  copy: "M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z",
  lockFill: "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96Z",
  fireFill: "M143.38,17.85a8,8,0,0,0-12.63,3.41l-22,60.41L84.59,58.26a8,8,0,0,0-11.93.89C51,87.53,40,116.08,40,144a88,88,0,0,0,176,0C216,84.55,165.21,36,143.38,17.85Zm40.51,135.49a57.6,57.6,0,0,1-46.56,46.55A7.65,7.65,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z",
  check: "M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z",
  reload: "M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z",
};

function Phosphor({ name, size = 18 }: { name: keyof typeof PHOSPHOR; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden>
      <path d={PHOSPHOR[name]} />
    </svg>
  );
}

const FILE = "secret-santa.ts";
const KEYWORD = "oklch(0.74 0.14 300)";
const STRING = "oklch(0.8 0.13 155)";
const COMMENT = "oklch(0.6 0.02 265)";
const CODE: Token[] = [
  { text: "const", color: KEYWORD },
  { text: " names = [" },
  { text: '"Ana"', color: STRING },
  { text: ", " },
  { text: '"Ben"', color: STRING },
  { text: ", " },
  { text: '"Kai"', color: STRING },
  { text: "];\n\n" },
  { text: "// Everyone buys for the next person\n", color: COMMENT },
  { text: "const", color: KEYWORD },
  { text: " pairs = names.map((name, i) => [\n  name,\n  names[(i + 1) % names.length],\n]);" },
];

const LINK = "textdrop.sh/V1StGXR8_Z";
const KEY = "#jXSQ95vQCQsn2hrp";

const EMPTY = 0;
const DRAG = 1;
const FILLED = 2;
const BURN_ON = 4;
const ENCRYPT = 5;
const SHARE = 6;
const RECEIVED = 7;
const OPENED = 8;
const GONE = 10;

const STEPS: Step[] = [
  { ms: 700 }, // An empty page
  { ms: 1300 }, // A file is dragged in
  { ms: 1500 }, // and its code fills the page
  { ms: 900, click: "burn" },
  { ms: 900, click: "drop" },
  { ms: 1100 }, // The code turns into ciphertext
  { ms: 1400, click: "copy" },
  { ms: 1900, click: "view" }, // The friend opens the link
  { ms: 3200 }, // and reads it
  { ms: 900, click: "reload" },
  { ms: 2600 }, // It only opens once
];

const Code = () =>
  CODE.map(({ text, color }, i) => (
    <span key={i} style={{ color }}>
      {text}
    </span>
  ));

export default function TextdropDemo({ className }: { className: string }) {
  const { demo, pointer, step, playing } = useDemo(STEPS, OPENED);

  return (
    <div
      ref={demo}
      className={`demo td-screens ${className}`}
      role="img"
      aria-label="A code file is dropped into textdrop.sh, encrypted and shared as a link. A friend opens the link and reads it once, and then it is gone."
    >
      <div>
        <p className="td-who">You</p>
        <div className="td-panel">
          {step < SHARE ? (
            <>
              {step <= DRAG && (
                <p className="td-start" data-hidden={step === DRAG || undefined}>
                  Type <i>&middot;</i> Paste <i>&middot;</i> Upload a file
                </p>
              )}
              {step === DRAG && (
                <>
                  <p className="td-target">Drop one text or code file</p>
                  <p className="td-file">
                    <Phosphor name="text" size={16} /> {FILE}
                  </p>
                </>
              )}
              {step >= FILLED && (
                <pre key={step === ENCRYPT ? "cipher" : "plain"} className="td-code td-arrive">
                  {step === ENCRYPT ? (
                    <Scrambled tokens={CODE} to="cipher" />
                  ) : (
                    <Code />
                  )}
                </pre>
              )}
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
                <span data-at="burn" className={step >= BURN_ON ? "td-burning" : undefined}>
                  <Phosphor name={step >= BURN_ON ? "fireFill" : "fire"} />
                </span>
                <span>
                  <Phosphor name="lock" />
                </span>
                <span data-at="drop" className="td-drop" data-off={step === EMPTY || undefined}>
                  <Phosphor name="arrowUp" />
                </span>
              </div>
            </>
          ) : (
            <div className="td-share">
              <p className="td-title">Ready to share</p>
              <p className="td-link">
                {LINK}
                <b>{KEY}</b>
              </p>
              <p className="td-encrypted">
                <Phosphor name="lockFill" size={13} /> Encrypted
              </p>
              <span data-at="copy" className="td-copy">
                <Phosphor name={step > SHARE ? "check" : "copy"} size={16} />
                {step > SHARE ? "Copied" : "Copy"}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="td-friend" data-waiting={step < RECEIVED || undefined}>
        <p className="td-who">Your friend</p>
        <div className="td-panel">
          <p className="td-address">
            <span data-at="reload">
              <Phosphor name="reload" size={14} />
            </span>
            <em>{step >= RECEIVED && LINK + KEY}</em>
          </p>
          {step === RECEIVED && (
            <div className="td-message td-arrive">
              <i className="td-tile">
                <Phosphor name="fire" size={22} />
              </i>
              <b>Burn after read</b>
              <p>This paste is permanently deleted the moment you view it.</p>
              <span data-at="view" className="td-view">
                View &amp; burn
              </span>
            </div>
          )}
          {step >= OPENED && step < GONE && (
            <>
              <pre className="td-code">
                {playing ? <Scrambled tokens={CODE} to="plain" /> : <Code />}
              </pre>
              <p className="td-meta">
                <b>
                  <Phosphor name="fireFill" size={12} /> burned
                </b>{" "}
                &middot; TypeScript
              </p>
            </>
          )}
          {step >= GONE && (
            <div className="td-message td-arrive">
              <i className="td-tile">
                <Phosphor name="fireFill" size={22} />
              </i>
              <b>Paste not found</b>
              <p>This paste doesn&rsquo;t exist, has expired, or was burned after reading.</p>
            </div>
          )}
        </div>
      </div>
      <Pointer ref={pointer} />
    </div>
  );
}
