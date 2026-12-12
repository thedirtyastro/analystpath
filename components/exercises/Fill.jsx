"use client";
import { useState } from "react";
import { highlight, normalise } from "@/lib/highlight";

/* Type the missing keyword. */
export default function Fill({ step, disabled, onAnswer, numeric }) {
  const [v, setV] = useState("");
  const [shown, setShown] = useState(false);
  const check = () => {
    if (v.trim() === "") return;
    setShown(true);
    const ok = numeric ? Number(v) === Number(step.a) : step.a.some((x) => normalise(x) === normalise(v));
    onAnswer(ok, numeric ? String(step.a) : step.a[0]);
  };
  return (
    <>
      {step.pre ? (
        <div className="pre"><pre dangerouslySetInnerHTML={{ __html: highlight(step.pre, "sql") }} /></div>
      ) : null}
      <input
        className={"ti" + (numeric ? " sm" : "")}
        type={numeric ? "number" : "text"}
        value={v}
        disabled={disabled || shown}
        placeholder={numeric ? "a number" : "type your answer"}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") check(); }}
        autoComplete="off"
      />
      {!shown && (
        <div className="act"><button className="btn" onClick={check} disabled={v.trim() === ""}>Check</button></div>
      )}
    </>
  );
}
