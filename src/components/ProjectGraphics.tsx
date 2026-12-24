import Image from "next/image";
import { DM_Sans, JetBrains_Mono, Lato, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

// Each graphic is set in its product's own typeface.
const dmSans = DM_Sans({ subsets: ["latin"] });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"] });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"] });
const newsreader = Newsreader({ subsets: ["latin"] });

type GraphicProps = { font: string; caption: string; title: string; children: ReactNode };

/** One idea as a headline, then three cards that walk through it. */
function Graphic({ font, caption, title, children }: GraphicProps) {
  return (
    <div className={`graphic ${font}`}>
      <p className="graphic-caption">{caption}</p>
      <p className="graphic-title">{title}</p>
      <div className="graphic-cards">{children}</div>
    </div>
  );
}

type CardProps = { title: string; color: string; end?: ReactNode; children: ReactNode };

function Card({ title, color, end, children }: CardProps) {
  return (
    <section className={color}>
      <h3>{title}</h3>
      {children}
      {end && <p className="graphic-end">{end}</p>}
    </section>
  );
}

/** 3x + 5 drawn as blocks, each as wide as its value once x = 4. */
function Blocks({ x }: { x: string }) {
  return (
    <div className="blocks">
      <i>{x}</i>
      <i>{x}</i>
      <i>{x}</i>
      <i className="solid">5</i>
    </div>
  );
}

export function BrightBookGraphic() {
  return (
    <Graphic font={dmSans.className} caption="One problem, taught three ways" title="3x + 5 = 17">
      <Card title="With a picture" color="bg-[#0099ff] text-white" end="x = 4">
        <Blocks x="x" />
        <div className="blocks mt-[3px]">
          <i className="solid">17</i>
        </div>
        <div className="mt-6">
          <Blocks x="4" />
        </div>
      </Card>
      <Card title="Step by step" color="bg-[#f3f3ef] text-[#16181b]" end="x = 4">
        <p className="step">
          Subtract 5 from both sides
          <b>3x = 12</b>
        </p>
        <p className="step">
          Divide both sides by 3<b>x = 12 ÷ 3</b>
        </p>
      </Card>
      <Card title="As a story" color="bg-[#26282c] text-[#ecebe6]" end="x = 4">
        <p>A taxi costs $5 to get in, plus $3 for every mile.</p>
        <p>Your ride came to $17. How many miles did you go?</p>
      </Card>
    </Graphic>
  );
}

export function StumpedGraphic() {
  return (
    <Graphic font={lato.className} caption="Every teacher, hidden in a riddle" title="Who is it?">
      <Card title="Solve the riddle" color="bg-[#26282c] text-[#ecebe6]" end="???">
        <p>This teacher rolls with a horn on her cart, and she teaches about body parts.</p>
        <p>You can hear her from down the hall&hellip;</p>
      </Card>
      <Card title="Find the teacher" color="bg-[#0099f0] text-white" end="Mrs. Gomez">
        <Image
          src="/projects/stumped-gomez.webp"
          alt="Mrs. Gomez, a science teacher"
          width={520}
          height={520}
        />
      </Card>
      <Card title="Collect the card" color="bg-[#d93d12] text-white" end="+10 points">
        <p>Enter the code on her card.</p>
        <p className="code">XyO6gM</p>
      </Card>
    </Graphic>
  );
}

export function TextdropGraphic() {
  return (
    <Graphic
      font={jetBrainsMono.className}
      caption="A secret that can’t be read twice"
      title="One link, one read"
    >
      <Card title="Write it" color="bg-[#141c33] text-[#dfe6fa]" end="Encrypted">
        <p>The gate code is 4471.</p>
        <p>Use the side door, not the front.</p>
      </Card>
      <Card title="Send the link" color="bg-[#2f62f0] text-white" end="Opened">
        <p>
          textdrop.sh/
          <wbr />
          k7Qm#x9Tf2b
        </p>
        <p>The part after # unlocks it, and never reaches the server.</p>
      </Card>
      <Card
        title="It’s gone"
        color="border border-dashed border-[#4a4e5c] text-[#8d92a3]"
        end="Deleted"
      >
        <p>Anyone who tries the link again finds nothing.</p>
      </Card>
    </Graphic>
  );
}

export function ZenpadGraphic() {
  const snippet = "Be direct and concise. Lead with the answer, then only the detail that matters.";
  return (
    <Graphic font={`${newsreader.className} graphic-serif`} caption="Write it once, reuse it anywhere" title="@tone">
      <Card title="Save a snippet" color="bg-[#f5f3ec] text-[#2a2824]" end="@tone">
        <p>{snippet}</p>
      </Card>
      <Card title="Drop it in a note" color="bg-[#2b2924] text-[#ece8de]" end="Type @">
        <p>Summarize this thread for the team.</p>
        <p>
          <span className="chip">@tone</span>
        </p>
      </Card>
      <Card title="Copy it filled in" color="bg-[#a9c4f2] text-[#14213b]" end="⌘ Enter">
        <p>Summarize this thread for the team.</p>
        <p>{snippet}</p>
      </Card>
    </Graphic>
  );
}
