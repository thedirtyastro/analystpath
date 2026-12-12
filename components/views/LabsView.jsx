"use client";
import { useState } from "react";
import { LABS } from "../Lab";
import Lab from "../Lab";
import Icon from "../Icon";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { unitById } from "@/lib/content";

/* Every live explainer in one place, so you can come back and poke at one
   without hunting for the lesson it sits in. */
export default function LabsView({ onOpen }) {
  const [open, setOpen] = useState("query");
  const S = useStore();
  const keys = Object.keys(LABS);
  const def = LABS[open];
  const unit = def ? unitById(def.unit) : null;

  return (
    <>
      <header className="head">
        <h1>Live labs</h1>
        <p>Eight explainers that recalculate as you change them. Nothing is a video and nothing is a picture — change an input and the numbers move. This is the fastest way to stop guessing what a query, a measure or a test actually does.</p>
      </header>

      <div className="lab-grid" style={{ marginBottom: 22 }}>
        {keys.map((k) => (
          <button key={k} className="lab-card" onClick={() => { sfx.tap(); setOpen(k); window.scrollTo({ top: 260, behavior: "smooth" }); }}
            style={open === k ? { borderColor: "var(--acc)", background: "var(--acc-soft)" } : undefined}>
            <b>{LABS[k].title}</b>
            <p>{LABS[k].blurb}</p>
            <span className="tag">{LABS[k].phase}</span>
          </button>
        ))}
      </div>

      {def ? (
        <>
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 4, flexWrap: "wrap", gap: 8 }}>
            <div className="lab-sub">Open now</div>
            {unit ? (
              <button className="btn ghost sm" onClick={() => { sfx.tap(); onOpen(def.unit); }}>
                <Icon name="play" className="ico-sm" /> <span className="hide-sm">Lesson: </span>{unit.title}
              </button>
            ) : null}
          </div>
          <Lab name={open} />
          <div className="card soft" style={{ marginTop: 16 }}>
            <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
              <Icon name="bolt" />
              <div>
                <b style={{ display: "block", marginBottom: 4 }}>Use it like a lab, not a demo</b>
                <p className="mut" style={{ margin: 0, fontSize: "13px", lineHeight: 1.65 }}>
                  Before you touch a control, say out loud what you think will happen. Then change it. When the answer surprises you, that gap is the thing you did not actually understand — go read the lesson note beside it. Five minutes of this beats an hour of watching someone else type.
                </p>
              </div>
            </div>
            <button className="btn" style={{ marginTop: 14 }} onClick={() => { S.addXp(5, "Lab explored"); sfx.xp(); }}>
              <Icon name="check" className="ico-sm" /> I predicted and checked · +5 XP
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
