"use client";
import { useMemo, useState } from "react";
import { sfx } from "@/lib/sfx";

/* Put the steps in the right order. */
export default function Order({ step, disabled, onAnswer }) {
  const bank = useMemo(() => shuffle(step.items.map((_, i) => i)), [step]);
  const [chosen, setChosen] = useState([]);
  const [shown, setShown] = useState(false);
  const add = (i) => { if (disabled || shown) return; sfx.tap(); setChosen((c) => [...c, i]); };
  const remove = (pos) => { if (disabled || shown) return; sfx.tap(); setChosen((c) => c.filter((_, i) => i !== pos)); };
  const check = () => {
    setShown(true);
    const ok = chosen.length === step.items.length && chosen.every((ix, pos) => ix === pos);
    onAnswer(ok, step.items.map((t, i) => `${i + 1}. ${t}`).join("\n"));
  };
  return (
    <>
      <div className="slot" style={{ display: "grid", gap: 9 }}>
        {chosen.length === 0 ? <span className="ph">Tap them in the right order</span>
          : chosen.map((ix, pos) => (
            <button key={pos} className="opt" onClick={() => remove(pos)}>
              <span className="key">{pos + 1}</span><span>{step.items[ix]}</span>
            </button>
          ))}
      </div>
      <div className="opts" style={{ marginTop: 14 }}>
        {bank.map((ix) => (
          <button key={ix} className="opt" style={{ opacity: chosen.includes(ix) ? 0.3 : 1 }}
            disabled={chosen.includes(ix)} onClick={() => add(ix)}>
            <span className="key">+</span><span>{step.items[ix]}</span>
          </button>
        ))}
      </div>
      {!shown && (
        <div className="act"><button className="btn" onClick={check} disabled={chosen.length !== step.items.length}>Check</button></div>
      )}
    </>
  );
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
