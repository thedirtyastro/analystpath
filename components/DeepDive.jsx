"use client";
import { useState } from "react";
import { DEEP } from "@/lib/content/deepdives";
import { WALK } from "@/lib/content/walkthrough";
import CodeBlock from "./CodeBlock";
import Icon from "./Icon";
import { sfx } from "@/lib/sfx";

/* The long explanation behind a lesson: the idea, how it works, a worked
   example, the mistake, the interview question and ten minutes of practice. */
/* Some walkthrough entries annotate a line of code and some annotate an idea.
   Only the first kind should be set in a code box. */
function looksLikeCode(t) {
  if (/[(){};=|&]|\[\]|--|\.\w+\(|\bdf\[|\bpd\./.test(t)) return true;
  return /\b(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|JOIN|WITH|CALCULATE|SUM|COUNT|AVG|import|pip)\b/.test(t);
}

export default function DeepDive({ unitId, open: openDefault = false, onRead }) {
  const d = DEEP[unitId];
  const w = WALK[unitId];
  const [open, setOpen] = useState(openDefault);
  const [read, setRead] = useState(false);
  if (!d) return null;

  if (!open) {
    return (
      <button className="card" style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
        onClick={() => { sfx.tap(); setOpen(true); }}>
        <div className="row">
          <Icon name="book" />
          <div style={{ flex: 1 }}>
            <b style={{ color: "var(--ink)", fontSize: "15px" }}>Go deeper on this topic</b>
            <div className="note">The idea in full, a worked example, the usual mistake, and what an interviewer asks.</div>
          </div>
          <Icon name="arrowR" className="ico-sm" />
        </div>
      </button>
    );
  }

  return (
    <div className="card">
      <div className="eyebrow">Deep dive</div>
      <h3 style={{ fontSize: "1.05rem", marginBottom: 10 }}>The idea</h3>
      <p>{d.idea}</p>

      <h3 style={{ fontSize: "1.05rem", margin: "20px 0 8px" }}>How it works</h3>
      <ol>{d.how.map((h, i) => <li key={i}>{h}</li>)}</ol>

      {d.example ? (
        <>
          <h3 style={{ fontSize: "1.05rem", margin: "20px 0 8px" }}>Worked example</h3>
          <CodeBlock code={d.example} />
        </>
      ) : null}

      {w && w.lineByLine ? (
        <>
          <h3 style={{ fontSize: "1.05rem", margin: "22px 0 4px" }}>
            {d.example ? "Line by line" : "Point by point"}
          </h3>
          <p className="note" style={{ marginBottom: 10 }}>
            {d.example
              ? "Nothing above should be magic. Here is every piece of it, and why it is written that way."
              : "The same idea broken into the pieces you can actually act on."}
          </p>
          <ol className="lbl">
            {w.lineByLine.map((r, i) => (
              <li key={i}>
                {looksLikeCode(r[0]) ? <code>{r[0]}</code> : <b className="lbl-h">{r[0]}</b>}
                <span>{r[1]}</span>
              </li>
            ))}
          </ol>
        </>
      ) : null}

      {w && w.atWork ? (
        <div className="card quiet atwork">
          <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
            <Icon name="user" className="ico-sm" style={{ marginTop: 3, stroke: "var(--cy)" }} />
            <div>
              <b style={{ color: "var(--ink)" }}>What this looks like at work</b>
              <div className="note" style={{ marginTop: 5 }}>{w.atWork}</div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid g2" style={{ marginTop: 18 }}>
        <div className="card quiet" style={{ marginBottom: 0 }}>
          <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
            <Icon name="spark" className="ico-sm" style={{ marginTop: 3, stroke: "var(--warn)" }} />
            <div><b style={{ color: "var(--ink)" }}>The mistake</b><div className="note" style={{ marginTop: 4 }}>{d.mistake}</div></div>
          </div>
        </div>
        <div className="card quiet" style={{ marginBottom: 0 }}>
          <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
            <Icon name="target" className="ico-sm" style={{ marginTop: 3, stroke: "var(--acc)" }} />
            <div><b style={{ color: "var(--ink)" }}>In the interview</b><div className="note" style={{ marginTop: 4 }}>{d.interview}</div></div>
          </div>
        </div>
      </div>

      <div className="card acc" style={{ marginTop: 14, marginBottom: 0 }}>
        <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
          <Icon name="clock" className="ico-sm" style={{ marginTop: 3, stroke: "var(--acc)" }} />
          <div><b style={{ color: "var(--acc-ink)" }}>Ten minutes of practice</b>
            <div style={{ marginTop: 4, color: "var(--acc-ink)", fontSize: "14.5px" }}>{d.practice}</div></div>
        </div>
      </div>

      <div className="btn-row">
        {!read ? (
          <button className="btn sm acc" onClick={() => { sfx.pop(); setRead(true); onRead && onRead(); }}>
            Mark as read (+10 XP)
          </button>
        ) : <span className="tag a">Read</span>}
        <button className="btn sm ghost" onClick={() => { sfx.tap(); setOpen(false); }}>Collapse</button>
      </div>
    </div>
  );
}
