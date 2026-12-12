"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { LABS } from "../Lab";
import { dailyPlan, HW_STEPS } from "@/lib/study";
import Icon from "../Icon";
import Mascot from "../Mascot";

/* Today - the daily homework that drives the streak. */
export default function TodayView({ onOpen, onGo }) {
  const S = useStore();
  const today = S.todayKey();
  const plan = useMemo(() => dailyPlan(today, S), [today, S.state.done, S.state.drills]); // eslint-disable-line
  const hw = S.state.hw[today] || {};
  const doneCount = HW_STEPS.filter((s) => hw[s.id]).length;
  const [showCards, setShowCards] = useState(false);
  const week = S.lastDays(7);

  const tick = (step) => {
    if (hw[step.id]) return;
    sfx.pop();
    S.markHw(today, step.id);
    S.addXp(step.xp);
    S.touchStreak();
    if (doneCount + 1 === HW_STEPS.length) { S.fireConfetti(); sfx.complete(); S.say("star", "Homework done for today"); }
  };

  const go = (step) => {
    if (step.id === "lesson" && plan.lesson) onOpen(plan.lesson.id);
    else if (step.id === "drills") onGo("drill");
    else if (step.id === "cards") onGo("cards");
    else if (step.id === "quiz") onGo("quiz");
  };

  return (
    <>
      <div className="card">
        <div className="mascot-row">
          <Mascot mood={doneCount === HW_STEPS.length ? "happy" : "idle"} size={64} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="eyebrow">Today · {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</div>
            <h1 style={{ marginBottom: 6 }}>
              {doneCount === HW_STEPS.length ? "Homework done" : `${doneCount} of ${HW_STEPS.length} done`}
            </h1>
            <p className="lede" style={{ marginBottom: 14 }}>
              About 45 minutes: one lesson, two drills, eight cards, a short quiz and five minutes of writing.
              Finish all five and the day counts towards your streak.
            </p>
            <div className="streak-row">
              {week.map((d) => {
                const is = S.state.hwDays.includes(d);
                const isToday = d === today;
                return <i key={d} className={(is ? "on " : "") + (isToday ? "today" : "")} title={d}>{d.slice(8)}</i>;
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>The plan</h2>
        {HW_STEPS.map((step) => {
          const on = !!hw[step.id];
          let detail = "";
          if (step.id === "lesson") detail = plan.lesson ? `${plan.lessonPhase.title} · ${plan.lesson.title}` : "Every lesson is finished - do a quiz instead";
          if (step.id === "drills") detail = plan.drills.map((d) => d.t).join("  ·  ");
          if (step.id === "cards") detail = "A mixed set across SQL, BI, Python, statistics and career";
          if (step.id === "quiz") detail = `Five questions from ${plan.lessonPhase ? plan.lessonPhase.title : "Phase 1"}`;
          if (step.id === "write") detail = plan.writing;
          return (
            <div className={"hw" + (on ? " done" : "")} key={step.id}>
              <button className="box bx" aria-label={"Mark " + step.label} onClick={() => tick(step)}>
                <Icon name="check" />
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{step.label}</b>
                <span>{detail}</span>
              </div>
              {step.id !== "write" ? (
                <button className="btn sm sec" onClick={() => { sfx.tap(); go(step); }}>Open</button>
              ) : <span className="tag">+{step.xp} XP</span>}
            </div>
          );
        })}
        <div className="btn-row">
          <button className="btn acc" onClick={() => { HW_STEPS.forEach((s) => { if (!hw[s.id]) tick(s); }); }}
            disabled={doneCount === HW_STEPS.length}>
            Mark everything done
          </button>
          <span className="note">{doneCount === HW_STEPS.length ? "Come back tomorrow" : `${HW_STEPS.filter((s) => !hw[s.id]).reduce((a, s) => a + s.xp, 0)} XP left today`}</span>
        </div>
      </div>

      <div className="card">
        <div className="row">
          <h2 style={{ margin: 0 }}>Today&apos;s eight cards</h2>
          <span className="sp" />
          <button className="btn sm ghost" onClick={() => { sfx.tap(); setShowCards(!showCards); }}>
            {showCards ? "Hide" : "Show"} <Icon name={showCards ? "arrowL" : "arrowR"} className="ico-sm" />
          </button>
        </div>
        {showCards ? (
          <div className="kv" style={{ marginTop: 12 }}>
            {plan.cards.map((c) => (
              <div className="r" key={c.id} style={{ display: "block" }}>
                <b style={{ color: "var(--ink)", fontSize: "14.5px" }}>{c.q}</b>
                <div className="note" style={{ marginTop: 4 }}>{c.a}</div>
              </div>
            ))}
          </div>
        ) : <p className="note" style={{ margin: "8px 0 0" }}>Open them as a deck in Flashcards, or read them here.</p>}
      </div>

      <div className="card">
        <div className="eyebrow">Five minutes, hands on</div>
        <h2 style={{ margin: "0 0 6px" }}>Poke at a live lab</h2>
        <p className="mut" style={{ marginTop: 0 }}>
          Eight explainers that recalculate as you change them. Predict what will happen, then move a control. The gap between those two is the part you had not understood yet.
        </p>
        <div className="lab-grid">
          {Object.keys(LABS).slice(0, 4).map((k) => (
            <button key={k} className="lab-card" onClick={() => { sfx.tap(); onGo("labs"); }}>
              <b>{LABS[k].title}</b>
              <p>{LABS[k].blurb}</p>
              <span className="tag">{LABS[k].phase}</span>
            </button>
          ))}
        </div>
        <div className="btn-row">
          <button className="btn ghost sm" onClick={() => { sfx.tap(); onGo("labs"); }}>
            All eight labs <Icon name="arrowR" className="ico-sm" />
          </button>
        </div>
      </div>
    </>
  );
}
