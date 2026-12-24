import { DM_Sans } from "next/font/google";

const dmSans = DM_Sans({ subsets: ["latin"] });

/** 3x + 5 drawn as blocks, each as wide as its value once x = 4. */
function Blocks({ x }: { x: string }) {
  return (
    <div className="bb-blocks">
      <i>{x}</i>
      <i>{x}</i>
      <i>{x}</i>
      <i className="bb-five">5</i>
    </div>
  );
}

export default function BrightBookGraphic() {
  return (
    <div className={`bb ${dmSans.className}`}>
      <p className="bb-caption">One problem, taught three ways</p>
      <p className="bb-problem">3x + 5 = 17</p>
      <div className="bb-cards">
        <section className="bg-[#0099ff] text-white">
          <h3>With a picture</h3>
          <Blocks x="x" />
          <div className="bb-blocks mt-[3px]">
            <i className="bb-total">17</i>
          </div>
          <div className="mt-6">
            <Blocks x="4" />
          </div>
          <p className="bb-answer">x = 4</p>
        </section>
        <section className="bg-[#f3f3ef] text-[#16181b]">
          <h3>Step by step</h3>
          <p className="bb-step">
            Subtract 5 from both sides
            <b>3x = 12</b>
          </p>
          <p className="bb-step">
            Divide both sides by 3<b>x = 12 ÷ 3</b>
          </p>
          <p className="bb-answer">x = 4</p>
        </section>
        <section className="bg-[#26282c] text-[#ecebe6]">
          <h3>As a story</h3>
          <p className="bb-story">A taxi costs $5 to get in, plus $3 for every mile.</p>
          <p className="bb-story">Your ride came to $17. How many miles did you go?</p>
          <p className="bb-answer">x = 4</p>
        </section>
      </div>
    </div>
  );
}
