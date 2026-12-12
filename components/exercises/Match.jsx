"use client";
import { useMemo, useState } from "react";
import { sfx } from "@/lib/sfx";

/* Pair each term with its meaning. */
export default function Match({ step, onAnswer }) {
  const right = useMemo(() => shuffle(step.pairs.map((_, i) => i)), [step]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [bad, setBad] = useState(null);

  const pickRight = (i) => {
    if (sel === null) { sfx.wrong(); return; }
    if (i === sel) {
      sfx.pop();
      const next = [...done, i];
      setDone(next); setSel(null);
      if (next.length === step.pairs.length) setTimeout(() => onAnswer(true), 220);
    } else {
      sfx.wrong(); setBad(i); setTimeout(() => setBad(null), 340);
    }
  };
  return (
    <div className="match">
      <div className="col">
        {step.pairs.map((p, i) => (
          <button key={i} className={"m-item" + (done.includes(i) ? " done" : sel === i ? " sel" : "")}
            onClick={() => { if (done.includes(i)) return; sfx.select(); setSel(i); }}>
            {p[0]}
          </button>
        ))}
      </div>
      <div className="col">
        {right.map((i) => (
          <button key={i} className={"m-item" + (done.includes(i) ? " done" : bad === i ? " shake" : "")}
            onClick={() => pickRight(i)}>
            {step.pairs[i][1]}
          </button>
        ))}
      </div>
    </div>
  );
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
