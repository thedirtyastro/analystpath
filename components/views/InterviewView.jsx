"use client";
import { useState } from "react";
import { FLASHCARDS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Diagram from "../Diagram";
import Mascot from "../Mascot";
import Icon from "../Icon";



export default function InterviewView() {
  const S = useStore();
  const rounds = [...new Set(FLASHCARDS.map((c) => c.r))];
  const [round, setRound] = useState(rounds[0]);
  const [flipped, setFlipped] = useState({});
  const cards = FLASHCARDS.filter((c) => c.r === round);

  return (
    <>
      <div className="card tint">
        <div className="mascot-row" style={{ alignItems: "flex-start" }}>
          <Mascot mood="idle" size={92} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="eyebrow">Get hired</div>
            <h1>Interview prep</h1>
            <p className="lede">The loop is usually four rounds. Most candidates prepare only for the first and lose in the third.</p>
          </div>
        </div>
        <Diagram name="interviewRounds" />
      </div>

      <div className="card">
        <h2>Round-by-round cards</h2>
        <p className="note">Answer out loud before you flip. Speaking is the skill being tested, not recognition.</p>
        <div className="pill-row">
          {rounds.map((r) => (
            <button key={r} className={"pill" + (r === round ? " on" : "")} onClick={() => { sfx.tap(); setRound(r); }}>
              {r}
            </button>
          ))}
        </div>
        <div className="grid g2">
          {cards.map((c, ix) => {
            const key = round + ix;
            const on = !!flipped[key];
            return (
              <div key={key} className="flash" onClick={() => { sfx.pop(); setFlipped((f) => ({ ...f, [key]: !f[key] })); }}>
                <div className="q"><Icon name={on ? "eye" : "quiz"} className="ico-sm" style={{ marginTop: 3 }} /><span>{c.q}</span></div>
                {on ? <div className="a">{c.a}</div> : <div className="hint">tap to see a strong answer</div>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2>The case round, step by step</h2>
        <Diagram name="funnelDecomp" caption="Decompose before you theorise" />
        <ol>
          <li>Clarify: which region, which product, against what baseline, is it seasonal?</li>
          <li>Decompose: sales = traffic × conversion × average order value. Which part moved?</li>
          <li>Say what data you would pull, in what order.</li>
          <li>Give one hypothesis and the test that would kill it.</li>
          <li>Say what you would tell the stakeholder, and what you would caveat.</li>
        </ol>
        <div className="why"><b>Remember. </b>They are testing structure, not knowledge. You are not expected to know the answer - you are expected to not panic and not guess.</div>
      </div>

      <div className="card">
        <h2>Before the first real interview</h2>
        <ul className="checks">
          {["Five mock interviews done out loud",
            "I can walk through each project in five minutes with no notes",
            "I have four behavioural stories ready, under 90 seconds each",
            "I have my AI-tools answer rehearsed",
            "I have four questions to ask them"].map((x, ix) => {
            const key = "iv_" + ix;
            const on = !!S.state.gates[key];
            return (
              <li key={key} className={on ? "on" : ""} onClick={() => { sfx.pop(); if (!on) S.addXp(10); S.toggleGate(key); }}>
                <span className="box"><Icon name="check" /></span><span className="t">{x}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
