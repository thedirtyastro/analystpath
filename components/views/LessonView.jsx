"use client";
import { useEffect, useMemo, useState } from "react";
import { unitById, UNIT_EMOJI } from "@/lib/content";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import StepContent from "../StepContent";
import Mascot from "../Mascot";
import Icon from "../Icon";
import DeepDive from "../DeepDive";
import CountUp from "../CountUp";
import Quiz from "../exercises/Quiz";
import Build from "../exercises/Build";
import Order from "../exercises/Order";
import Fill from "../exercises/Fill";
import Match from "../exercises/Match";

const PRAISE = ["Nice one", "Exactly", "That's it", "Spot on", "Correct"];
const SOFT = ["Not quite", "Close, but no", "Not this time", "Almost"];

export default function LessonView({ unitId, onExit, onOpen }) {
  const S = useStore();
  const found = unitById(unitId);
  const unit = found?.unit;
  const phase = found?.phase;

  const startAt = useMemo(() => {
    const d = (S.state.done[unitId] || []).length;
    return d >= (unit?.steps.length || 0) ? 0 : d;
  }, [unitId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [idx, setIdx] = useState(startAt);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [run, setRun] = useState({ xp: 0, right: 0, asked: 0 });
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if ((S.state.done[unitId] || []).length >= (unit?.steps.length || 0)) S.resetUnit(unitId);
    setIdx(startAt); setResult(null); setRun({ xp: 0, right: 0, asked: 0 }); setFinished(false);
    window.scrollTo(0, 0);
  }, [unitId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!unit) return null;
  const step = unit.steps[idx];
  const pct = Math.round((100 * idx) / unit.steps.length);

  const answer = (ok, model) => {
    const xp = ok ? (attempt > 0 ? 8 : 15) : 0;
    if (ok) { sfx.correct(); S.addXp(xp); setRun((r) => ({ ...r, xp: r.xp + xp, right: r.right + 1, asked: r.asked + 1 })); }
    else { sfx.wrong(); setRun((r) => ({ ...r, asked: r.asked + 1 })); }
    setResult({ ok, model });
  };

  const next = () => {
    sfx.tap();
    S.markStep(unitId, idx);
    S.touchStreak();
    if (step.t === "say") { S.addXp(5); setRun((r) => ({ ...r, xp: r.xp + 5 })); }
    setResult(null); setAttempt(0);
    if (idx + 1 >= unit.steps.length) {
      S.finishUnit(unitId);
      S.addXp(20);
      S.fireConfetti();
      sfx.complete();
      setFinished(true);
    } else {
      setIdx(idx + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const retry = () => { sfx.tap(); setResult(null); setAttempt(attempt + 1); };

  if (finished) {
    const acc = run.asked ? Math.round((100 * run.right) / run.asked) : 100;
    const nx = S.nextUnit();
    return (
      <div className="card done">
        
        <h1>Lesson complete</h1>
        <p className="lede" style={{ margin: "0 auto 14px" }}>{unit.title}</p>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
          <Mascot mood="cheer" size={110} />
        </div>
        <div className="grid g3" style={{ maxWidth: 620, margin: "16px auto 6px" }}>
          <Stat n={<CountUp value={run.xp + 20} prefix="+" />} l="XP earned" />
          <Stat n={<CountUp value={acc} suffix="%" />} l="exercises right" />
          <Stat n={<CountUp value={S.totalPct()} suffix="%" />} l="of the course" />
        </div>
        <div style={{ maxWidth: 720, margin: "0 auto 18px", textAlign: "left" }}>
          <DeepDive unitId={unitId} onRead={() => { S.addXp(10); S.say("book", "Deep dive read, +10 XP"); }} />
        </div>
        <div className="act" style={{ justifyContent: "center" }}>
          {nx ? <button className="btn acc" onClick={() => onOpen(nx.unit.id)}>Next: {nx.unit.title}</button> : null}
          <button className="btn sec" onClick={onExit}>Back to the path</button>
        </div>
        {acc < 60 && <p className="note" style={{ marginTop: 16 }}>Under 60% - worth replaying this one before moving on.</p>}
      </div>
    );
  }

  const isSay = step.t === "say";
  return (
    <>
      <div className="lesson-top">
        <button className="icon-btn" onClick={() => { sfx.tap(); onExit(); }} aria-label="Close lesson"><Icon name="close" className="ico-sm" /></button>
        <div className="steps-bar"><i style={{ width: pct + "%" }} /></div>
        <span className="note" style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{idx + 1}/{unit.steps.length}</span>
      </div>

      <div className="card">
        <div className="eyebrow">Phase {phase.n} · {unit.title}</div>
        <div className="step" key={idx + "-" + attempt}>
          {isSay ? (
            <>
              <StepContent step={step} />
              <div className="act">
                <button className="btn acc" onClick={next}>Continue</button>
                <span className="xp-tag"><Icon name="bolt" className="ico-sm" />+5 XP</span>
              </div>
            </>
          ) : (
            <>
              <div className="mascot-row">
                <Mascot mood={result ? (result.ok ? "happy" : "sad") : "think"} size={76} />
                <div className="speech">
                  <div className="eyebrow v" style={{ marginBottom: 4 }}>Your turn</div>
                  <div style={{ fontSize: "1.08rem", lineHeight: 1.4 }}>{step.q}</div>
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                {step.t === "quiz" && <Quiz key={attempt} step={step} disabled={!!result} onAnswer={answer} />}
                {step.t === "build" && <Build key={attempt} step={step} disabled={!!result} onAnswer={answer} />}
                {step.t === "order" && <Order key={attempt} step={step} disabled={!!result} onAnswer={answer} />}
                {step.t === "fill" && <Fill key={attempt} step={step} disabled={!!result} onAnswer={answer} />}
                {step.t === "num" && <Fill key={attempt} step={step} disabled={!!result} onAnswer={answer} numeric />}
                {step.t === "match" && <Match key={attempt} step={step} onAnswer={answer} />}
              </div>
              {result && (
                <>
                  <div className={"feedback " + (result.ok ? "ok" : "no")}>
                    <Icon name={result.ok ? "check" : "spark"} className="ico-sm" />
                    <div>
                      <b>{result.ok ? PRAISE[idx % PRAISE.length] : SOFT[idx % SOFT.length]}</b>
                      {!result.ok && result.model ? (
                        <div style={{ margin: "6px 0 10px" }}>
                          <div className="note" style={{ marginBottom: 4 }}>The answer:</div>
                          <code style={{ whiteSpace: "pre-wrap", display: "block", padding: "10px 12px" }}>{result.model}</code>
                        </div>
                      ) : null}
                      {step.ex}
                    </div>
                  </div>
                  <div className="act">
                    {result.ok ? (
                      <>
                        <button className="btn acc" onClick={next}>Continue</button>
                        <span className="xp-tag"><Icon name="bolt" className="ico-sm" />+{attempt > 0 ? 8 : 15} XP</span>
                      </>
                    ) : (
                      <>
                        <button className="btn sec" onClick={retry}>Try again</button>
                        <button className="btn acc" onClick={next}>Continue anyway</button>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* The long explanation stays one click away for the whole lesson, not
          only at the end. Hidden during exercises so it cannot leak answers. */}
      {isSay ? <DeepDive unitId={unitId} onRead={() => { S.addXp(10); S.say("book", "Deep dive read, +10 XP"); }} /> : null}
    </>
  );
}

function Stat({ n, l }) {
  return <div className="card flat"><div className="kpi">{n}</div><div className="kpi-l">{l}</div></div>;
}
