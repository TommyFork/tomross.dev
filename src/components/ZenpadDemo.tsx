"use client";

import { Pointer, Typed } from "@/components/DemoParts";
import { useDemo, type Step } from "@/components/useDemo";

/** Zenpad's own icon paths. */
const ICONS = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8",
  copy: "M9 9.5A1.5 1.5 0 0 1 10.5 8h8A1.5 1.5 0 0 1 20 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 9 18.5zM15 8V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H9",
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="zp-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

const SNIPPET = "Keep it short. No buzzwords. Sound like a person.";
const NOTES = [
  { title: "Launch email", text: "Write a launch email for our new app." },
  { title: "Bug reply", text: "Tell Sam the import bug is fixed." },
  { title: "Release post", text: "Turn this week’s changes into a post." },
];

const SELECT = 1;
const NAME = 2;
/** Each note's steps start here. The first note also makes the snippet. */
const WRITING = [0, 5, 9];
const LINKED = [3, 7, 11];
const COPIED = [4, 8, 12];

const STEPS: Step[] = [
  { ms: 900 }, // The first note, with text worth keeping
  { ms: 1500, click: "make" }, // Select it and make a snippet
  { ms: 1000 }, // Name it
  { ms: 1300, click: "copy" }, // It becomes a chip
  { ms: 1400 },
  { ms: 1500 }, // The second note, typed
  { ms: 700 }, // Pick the snippet from the @ list
  { ms: 900, click: "copy" },
  { ms: 1200 },
  { ms: 1500 }, // The third note, typed
  { ms: 700 },
  { ms: 900, click: "copy" },
  { ms: 3600 }, // All three copies
];

export default function ZenpadDemo({ className, serif }: { className: string; serif: string }) {
  const { demo, pointer, step } = useDemo(STEPS, STEPS.length - 1);
  const current = WRITING.findLastIndex((start) => step >= start);
  const { title, text } = NOTES[current];
  const linked = step >= LINKED[current];
  const copied = step >= COPIED[current];

  return (
    <div
      ref={demo}
      className={`demo zp-demo ${className}`}
      role="img"
      aria-label={`In Zenpad, the text “${SNIPPET}” is saved as a snippet called @tone, then used in three notes. Each note is copied with the full text filled in.`}
    >
      <div className="zp-window">
        <div className="zp-sidebar">
          <p className="zp-search">
            <Icon name="search" /> Search
          </p>
          <p className="zp-kicker">Notes</p>
          {NOTES.map((note, i) => (
            <p key={note.title} className="zp-item" data-current={i === current || undefined}>
              {note.title}
            </p>
          ))}
          <p className="zp-kicker">Snippets</p>
          {step >= LINKED[0] && <p className="zp-snippet">@tone</p>}
        </div>
        <div className="zp-editor">
          <p className="zp-bar">
            <span data-at="copy" className="zp-copy">
              <Icon name="copy" /> {copied ? "Copied" : "Copy"}
            </span>
          </p>
          <div key={current} className={`zp-note ${serif}`}>
            <p className="zp-heading">
              <span>#</span> {title}
            </p>
            <p>{current > 0 && step === WRITING[current] ? <Typed text={text} /> : text}</p>
            <div className="zp-line">
              {linked ? (
                <span className={`zp-chip ${className}`}>@tone</span>
              ) : current === 0 ? (
                <span className={step >= SELECT ? "zp-selected" : undefined}>{SNIPPET}</span>
              ) : (
                step > WRITING[current] && (
                  <>
                    @to
                    <i className="caret" />
                  </>
                )
              )}
              {step === SELECT && (
                <span data-at="make" className={`zp-pop ${className}`}>
                  Make a snippet
                </span>
              )}
              {step === NAME && (
                <span className={`zp-pop zp-name ${className}`}>
                  @<Typed text="tone" />
                </span>
              )}
              {current > 0 && !linked && step > WRITING[current] && (
                <span className={`zp-pop zp-list ${className}`}>
                  <b>@tone</b> {SNIPPET}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <ol className="zp-copies">
        {NOTES.map((note, i) => (
          <li key={note.title}>
            {step >= COPIED[i] && (
              <p>
                {note.text} <mark>{SNIPPET}</mark>
              </p>
            )}
          </li>
        ))}
      </ol>
      <Pointer ref={pointer} />
    </div>
  );
}
