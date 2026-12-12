"use client";
import { useMemo, useState } from "react";
import { normalise } from "@/lib/highlight";
import { sfx } from "@/lib/sfx";

/* Tap the pieces of a query into the right order. */
export default function Build({ step, disabled, onAnswer }) {
  const bank = useMemo(() => shuffle(step.tokens.map((_, i) => i)), [step]);
  const [chosen, setChosen] = useState([]);
  const [shown, setShown] = useState(false);
  const add = (i) => { if (disabled || shown) return; sfx.tap(); setChosen((c) => [...c, i]); };
  const remove = (pos) => { if (disabled || shown) return; sfx.tap(); setChosen((c) => c.filter((_, i) => i !== pos)); };
  const check = () => {
    setShown(true);
    onAnswer(normalise(chosen.map((i) => step.tokens[i]).join(" ")) === normalise(step.a), step.a);
  };
  return (
    <>
      <div className="slot">
        {chosen.length === 0 ? <span className="ph">Tap the pieces in the right order</span>
          : chosen.map((ix, pos) => (
            <button key={pos} className="tok" onClick={() => remove(pos)}>{step.tokens[ix]}</button>
          ))}
      </div>
      <div className="bank">
        {bank.map((ix) => (
          <button key={ix} className={"tok" + (chosen.includes(ix) ? " used" : "")} onClick={() => add(ix)}>
            {step.tokens[ix]}
          </button>
        ))}
      </div>
      {!shown && (
        <div className="act">
          <button className="btn" onClick={check} disabled={chosen.length === 0}>Check</button>
          <span className="note">{chosen.length} of {step.tokens.length} placed</span>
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
