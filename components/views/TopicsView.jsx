"use client";
import { useState } from "react";
import { PHASES } from "@/lib/content";
import { DEEP } from "@/lib/content/deepdives";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Icon from "../Icon";

/* Every section of the course on one page. */
export default function TopicsView({ onOpen }) {
  const S = useStore();
  const [phase, setPhase] = useState("all");
  const [q, setQ] = useState("");
  const shown = PHASES.filter((p) => phase === "all" || p.id === phase);
  const match = (u) => !q || (u.title + " " + u.sub).toLowerCase().includes(q.toLowerCase());

  return (
    <>
      <div className="card">
        <div className="eyebrow">Index</div>
        <h1 style={{ marginBottom: 8 }}>All topics</h1>
        <p className="lede">Every lesson in the course, with what it covers and how far through it you are.
          Each one carries a deep dive: the idea in full, a worked example, the usual mistake and the interview question.</p>
        <input className="ti-in" style={{ marginTop: 16, fontFamily: "var(--f)" }} placeholder="Search topics - try 'join', 'DAX', 'p-value'"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="pill-row">
          <button className={"pill" + (phase === "all" ? " on" : "")} onClick={() => { sfx.tap(); setPhase("all"); }}>All phases</button>
          {PHASES.map((p) => (
            <button key={p.id} className={"pill" + (phase === p.id ? " on" : "")} onClick={() => { sfx.tap(); setPhase(p.id); }}>{p.title}</button>
          ))}
        </div>
      </div>

      {shown.map((p) => {
        const units = p.units.filter(match);
        if (!units.length) return null;
        return (
          <div className="card" key={p.id}>
            <div className="row" style={{ marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>{p.title}</h2>
              <span className="tag">{p.months}</span>
              <span className="sp" />
              <span className="note">{S.phasePct(p)}% complete</span>
            </div>
            <div className="topic-grid">
              {units.map((u, i) => {
                const steps = u.steps.length;
                const done = Math.min(S.stepsDone(u), steps);
                return (
                  <button className="topic" key={u.id} onClick={() => { sfx.tap(); onOpen(u.id); }}>
                    <b>{u.title}</b>
                    <span>{u.sub}</span>
                    <span className="steps">
                      {Array.from({ length: steps }).map((_, k) => <i key={k} className={k < done ? "on" : ""} />)}
                    </span>
                    <span className="row" style={{ marginTop: 9, gap: 8 }}>
                      <span className="note" style={{ fontSize: "12px" }}>{done}/{steps} steps · {u.mins} min</span>
                      <span className="sp" />
                      {DEEP[u.id] ? <Icon name="book" className="ico-sm" style={{ stroke: "var(--acc)" }} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
