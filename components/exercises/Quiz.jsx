"use client";
import { useMemo, useState } from "react";
import { sfx } from "@/lib/sfx";

export default function Quiz({ step, disabled, onAnswer }) {
  const order = useMemo(() => shuffle(step.opts.map((_, i) => i)), [step]);
  const [sel, setSel] = useState(null);
  const [shown, setShown] = useState(false);
  const pick = (i) => { if (disabled || shown) return; sfx.select(); setSel(i); };
  const check = () => {
    if (sel === null) return;
    setShown(true);
    onAnswer(sel === step.a);
  };
  return (
    <>
      <div className="opts">
        {order.map((ix, pos) => {
          let cls = "opt";
          if (shown && ix === step.a) cls += " right";
          else if (shown && ix === sel) cls += " wrong";
          else if (sel === ix) cls += " sel";
          return (
            <button key={ix} className={cls} onClick={() => pick(ix)}>
              <span className="key">{"ABCD"[pos]}</span>
              <span>{step.opts[ix]}</span>
            </button>
          );
        })}
      </div>
      {!shown && (
        <div className="act">
          <button className="btn" onClick={check} disabled={sel === null}>Check</button>
        </div>
      )}
    </>
  );
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
