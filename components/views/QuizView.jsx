"use client";
import { useMemo, useState } from "react";
import { PHASES } from "@/lib/content";
import { buildQuiz, quizPool } from "@/lib/study";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Icon from "../Icon";
import Mascot from "../Mascot";

/* Scored quizzes, built from the quiz steps inside the lessons. */
export default function QuizView() {
  const S = useStore();
  const [phase, setPhase] = useState("p1");
  const [run, setRun] = useState(null);     /* { qs, i, picked, marks } */
  const pool = quizPool(phase === "mix" ? null : phase).length;

  const start = (n) => {
    sfx.unlock();
    setRun({ qs: buildQuiz(phase === "mix" ? null : phase, n, Math.floor(Math.random() * 99999)), i: 0, picked: null, marks: [] });
  };

  if (!run) {
    return (
      <>
        <div className="card">
          <div className="eyebrow">Check yourself</div>
          <h1 style={{ marginBottom: 8 }}>Quizzes</h1>
          <p className="lede">Questions pulled from the lessons themselves, shuffled. Ten questions takes about five minutes;
            your best score per phase is kept.</p>
          <div className="pill-row">
            {PHASES.map((p) => (
              <button key={p.id} className={"pill" + (phase === p.id ? " on" : "")} onClick={() => { sfx.tap(); setPhase(p.id); }}>{p.title}</button>
            ))}
            <button className={"pill" + (phase === "mix" ? " on" : "")} onClick={() => { sfx.tap(); setPhase("mix"); }}>Everything</button>
          </div>
          <div className="btn-row">
            <button className="btn acc" onClick={() => start(10)} disabled={pool < 1}>Start 10 questions</button>
            <button className="btn sec" onClick={() => start(5)} disabled={pool < 1}>Quick five</button>
            <span className="note">{pool} questions available</span>
          </div>
        </div>

        <div className="card">
          <h2>Best scores</h2>
          <div className="kv">
            {PHASES.map((p) => {
              const best = S.state.quiz[p.id] || 0;
              return (
                <div className="r" key={p.id}>
                  <span>{p.title}</span>
                  <span className="row" style={{ gap: 10 }}>
                    <span className="mini-bar" style={{ width: 140 }}><i style={{ width: best + "%" }} /></span>
                    <b style={{ color: best >= 80 ? "var(--acc)" : "var(--ink)", minWidth: 40, textAlign: "right" }}>{best ? best + "%" : "-"}</b>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="note" style={{ marginTop: 14 }}>Eighty per cent on a phase quiz is a fair sign you can pass that round of an interview.</p>
        </div>
      </>
    );
  }

  const q = run.qs[run.i];
  const finished = run.i >= run.qs.length;

  if (finished) {
    const right = run.marks.filter(Boolean).length;
    const score = Math.round((100 * right) / run.qs.length);
    return (
      <div className="card done-wrap">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
          <Mascot mood={score >= 80 ? "happy" : score >= 50 ? "idle" : "sad"} size={76} />
        </div>
        <h1 style={{ marginBottom: 4 }}>{right} out of {run.qs.length}</h1>
        <p className="lede" style={{ margin: "0 auto 18px" }}>
          {score >= 80 ? "Strong. This phase is holding." : score >= 50 ? "Half there - go back over the ones you missed." : "Worth replaying the lessons in this phase before moving on."}
        </p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <button className="btn acc" onClick={() => { setRun(null); }}>Back to quizzes</button>
          <button className="btn sec" onClick={() => start(run.qs.length)}>Try another set</button>
        </div>
      </div>
    );
  }

  const answer = (ix) => {
    if (run.picked !== null) return;
    const ok = ix === q.a;
    if (ok) { sfx.correct(); S.addXp(10); } else sfx.wrong();
    setRun({ ...run, picked: ix, marks: [...run.marks, ok] });
    S.touchStreak();
  };
  const next = () => {
    const done = run.i + 1 >= run.qs.length;
    if (done) {
      const right = run.marks.filter(Boolean).length;
      const score = Math.round((100 * right) / run.qs.length);
      S.saveQuiz(phase === "mix" ? "mix" : phase, score);
      if (score >= 80) { S.fireConfetti(); sfx.complete(); }
    }
    sfx.tap();
    setRun({ ...run, i: run.i + 1, picked: null });
  };

  return (
    <div className="card">
      <div className="qz-head">
        <button className="icon-btn" onClick={() => { sfx.tap(); setRun(null); }} aria-label="Leave quiz"><Icon name="close" className="ico-sm" /></button>
        <div className="qz-dots">
          {run.qs.map((_, k) => (
            <i key={k} className={k < run.marks.length ? (run.marks[k] ? "on" : "bad") : k === run.i ? "cur" : ""} />
          ))}
        </div>
        <span className="sp" />
        <span className="note">{run.i + 1} of {run.qs.length}</span>
      </div>

      <div className="eyebrow n">{q.unit}</div>
      <div className="ex-q">{q.q}</div>
      <div className="opts">
        {q.opts.map((o, ix) => {
          let cls = "opt";
          if (run.picked !== null && ix === q.a) cls += " right";
          else if (run.picked === ix) cls += " wrong";
          return (
            <button key={ix} className={cls} onClick={() => answer(ix)}>
              <span className="key">{"ABCD"[ix]}</span><span>{o}</span>
            </button>
          );
        })}
      </div>
      {run.picked !== null ? (
        <>
          <div className={"feedback " + (run.picked === q.a ? "ok" : "no")}>
            <Icon name={run.picked === q.a ? "check" : "spark"} className="ico-sm" />
            <div><b>{run.picked === q.a ? "Correct" : "Not quite"}</b>{q.ex}</div>
          </div>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <button className="btn acc" onClick={next}>{run.i + 1 >= run.qs.length ? "See score" : "Next question"}</button>
          </div>
        </>
      ) : null}
    </div>
  );
}
