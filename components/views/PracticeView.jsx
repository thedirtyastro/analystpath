"use client";
import { useMemo, useState } from "react";
import { practicePool, PRACTICE_KINDS, seededShuffle } from "@/lib/study";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Build from "../exercises/Build";
import Order from "../exercises/Order";
import Fill from "../exercises/Fill";
import Match from "../exercises/Match";
import Quiz from "../exercises/Quiz";
import Icon from "../Icon";
import Mascot from "../Mascot";

/* Practice - every hands-on exercise in the course, outside its lesson. */
export default function PracticeView({ onGo }) {
  const S = useStore();
  const [kind, setKind] = useState("all");
  const [seed, setSeed] = useState(11);
  const [i, setI] = useState(0);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const pool = useMemo(() => seededShuffle(practicePool(kind), seed), [kind, seed]);
  const item = pool[i % Math.max(pool.length, 1)];
  const solved = pool.filter((p) => S.state.practice[p.id]).length;

  const answer = (ok, model) => {
    if (ok) { sfx.correct(); S.addXp(attempt > 0 ? 8 : 15); S.markPractice(item.id); S.touchStreak(); }
    else sfx.wrong();
    setResult({ ok, model });
  };
  const next = () => {
    sfx.tap(); setResult(null); setAttempt(0); setI((n) => (n + 1) % pool.length);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="card">
        <div className="mascot-row">
          <Mascot mood={result ? (result.ok ? "happy" : "sad") : "think"} size={60} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="eyebrow">Drill</div>
            <h1 style={{ marginBottom: 6 }}>Practice</h1>
            <p className="lede">Every hands-on exercise from the course, shuffled and out of order - which is how an
              interview asks them. {pool.length} in this set, {solved} solved.</p>
          </div>
        </div>
        <div className="pill-row">
          {PRACTICE_KINDS.map((k) => (
            <button key={k.id} className={"pill" + (k.id === kind ? " on" : "")}
              onClick={() => { sfx.tap(); setKind(k.id); setI(0); setResult(null); }}>{k.label}</button>
          ))}
          <button className="pill" onClick={() => { sfx.tap(); setSeed(Math.floor(Math.random() * 9999)); setI(0); setResult(null); }}>
            Shuffle
          </button>
        </div>
      </div>

      {item ? (
        <div className="card">
          <div className="row" style={{ marginBottom: 12 }}>
            <span className="tag">{item.phaseTitle}</span>
            <span className="note">{item.unit}</span>
            <span className="sp" />
            <span className="note">{(i % pool.length) + 1} / {pool.length}</span>
          </div>
          <div className="ex-q">{item.q}</div>
          <div key={item.id + "-" + attempt}>
            {item.t === "build" && <Build step={item} disabled={!!result} onAnswer={answer} />}
            {item.t === "order" && <Order step={item} disabled={!!result} onAnswer={answer} />}
            {item.t === "fill" && <Fill step={item} disabled={!!result} onAnswer={answer} />}
            {item.t === "num" && <Fill step={item} disabled={!!result} onAnswer={answer} numeric />}
            {item.t === "match" && <Match step={item} onAnswer={answer} />}
            {item.t === "quiz" && <Quiz step={item} disabled={!!result} onAnswer={answer} />}
          </div>
          {result ? (
            <>
              <div className={"feedback " + (result.ok ? "ok" : "no")}>
                <Icon name={result.ok ? "check" : "spark"} className="ico-sm" />
                <div>
                  <b>{result.ok ? "Correct" : "Not quite"}</b>
                  {!result.ok && result.model ? (
                    <div style={{ margin: "6px 0 8px" }}>
                      <code style={{ whiteSpace: "pre-wrap", display: "block", padding: "9px 11px" }}>{result.model}</code>
                    </div>
                  ) : null}
                  {item.ex}
                </div>
              </div>
              <div className="btn-row" style={{ marginTop: 8 }}>
                <button className="btn acc" onClick={next}>Next exercise</button>
                {!result.ok ? <button className="btn sec" onClick={() => { sfx.tap(); setResult(null); setAttempt(attempt + 1); }}>Try again</button> : null}
              </div>
            </>
          ) : null}
        </div>
      ) : <div className="card">Nothing in this set yet.</div>}

      <div className="card quiet">
        <div className="row">
          <Icon name="database" className="ico-sm" />
          <span className="note">Want to write real SQL instead? The drills give you a schema and a blank editor.</span>
          <span className="sp" />
          <button className="btn sm sec" onClick={() => { sfx.tap(); onGo("drill"); }}>SQL drills</button>
        </div>
      </div>
    </>
  );
}
