"use client";
import { PROJECTS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Diagram from "../Diagram";
import Ring from "../Ring";
import Mascot from "../Mascot";
import Icon from "../Icon";

const ICONS = ["layers", "spark", "target", "user"];

export default function ProjectsView() {
  const S = useStore();
  return (
    <>
      <div className="card">
        <div className="mascot-row" style={{ alignItems: "flex-start" }}>
          <Mascot mood="happy" size={92} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="eyebrow">Phase 4</div>
            <h1>Portfolio projects</h1>
            <p className="lede">Three projects of different shapes beat ten of the same shape. Tick the tasks as you go - this is the phase that actually produces interviews.</p>
          </div>
        </div>
        <Diagram name="projectPipeline" />
      </div>

      {PROJECTS.map((p, pi) => {
        const done = p.tasks.filter((_, ix) => S.state.proj[p.id + "_" + ix]).length;
        const pct = Math.round((100 * done) / p.tasks.length);
        return (
          <div className="card" key={p.id}>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <Icon name={ICONS[pi]} className="ico-lg" style={{ marginTop: 4, stroke: "var(--acc)" }} />
              <div style={{ flex: 1 }}>
                <h2 style={{ marginBottom: 6 }}>{p.t}</h2>
                <span className="tag v">{p.proves}</span>
                <p className="lede" style={{ marginTop: 10 }}>{p.goal}</p>
              </div>
              <Ring pct={pct} size={56} />
            </div>
            <ul className="checks">
              {p.tasks.map((t, ix) => {
                const key = p.id + "_" + ix;
                const on = !!S.state.proj[key];
                return (
                  <li key={key} className={on ? "on" : ""} onClick={() => {
                    sfx.pop();
                    if (!on) { S.addXp(15); S.touchStreak(); if (done + 1 === p.tasks.length) { S.fireConfetti(); sfx.complete(); } }
                    S.toggleProj(key);
                  }}>
                    <span className="box"><Icon name="check" /></span><span className="t">{t}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="card">
        <h2>The README, five questions, under 400 words</h2>
        <ol>
          <li>What question was I answering, and for whom?</li>
          <li>Where did the data come from, and what was wrong with it?</li>
          <li>What did I do to it?</li>
          <li>What did I find, with the number?</li>
          <li>What would I recommend, and what am I still unsure about?</li>
        </ol>
        <p className="note">That last clause matters. Stating your uncertainty reads as experience; claiming certainty on thin data reads as a beginner.</p>
      </div>
    </>
  );
}
