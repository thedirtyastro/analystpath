"use client";
import { useState } from "react";
import { PHASES, TOTAL_UNITS, DRILLS } from "@/lib/content";
import { ALL_CARDS, practicePool } from "@/lib/study";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Icon from "../Icon";
import Mascot from "../Mascot";

export default function ProgressView({ onGo }) {
  const S = useStore();
  const [armed, setArmed] = useState(false);
  const lvPct = Math.min(100, Math.round((100 * (S.state.xp - S.prevLevelAt)) / Math.max(1, S.nextLevelAt - S.prevLevelAt)));
  const drillsDone = DRILLS.filter((d) => S.state.drills[d.id] === "ok").length;
  const cardsKnown = ALL_CARDS.filter((c) => S.state.cards[c.id] === "known").length;
  const practiceDone = practicePool("all").filter((p) => S.state.practice[p.id]).length;
  const practiceTotal = practicePool("all").length;
  const hwDays = S.state.hwDays.length;

  const badges = [
    ["spark", "First lesson", S.lessonsDone() >= 1],
    ["database", "SQL phase done", S.phasePct(PHASES[0]) === 100],
    ["chart", "Power BI phase done", S.phasePct(PHASES[1]) === 100],
    ["python", "Stats phase done", S.phasePct(PHASES[2]) === 100],
    ["rocket", "Portfolio phase done", S.phasePct(PHASES[3]) === 100],
    ["flame", "7 day streak", S.state.streak.n >= 7],
    ["homework", "7 days of homework", hwDays >= 7],
    ["database", "All 13 drills", drillsDone >= 13],
    ["cards", "100 cards known", cardsKnown >= 100],
    ["quiz", "80% on a quiz", Object.values(S.state.quiz).some((v) => v >= 80)],
    ["practice", "50 exercises solved", practiceDone >= 50],
    ["star", "Level 5", S.level >= 5]
  ];

  return (
    <>
      <div className="card">
        <div className="mascot-row">
          <Mascot mood={S.totalPct() > 50 ? "happy" : "idle"} size={60} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="eyebrow">You</div>
            <h1 style={{ marginBottom: 4 }}>Level {S.level} · {S.levelName}</h1>
            <p className="note" style={{ marginBottom: 10 }}>{Math.max(0, S.nextLevelAt - S.state.xp)} XP to level {S.level + 1}</p>
            <span className="mini-bar" style={{ width: "100%", maxWidth: 420, height: 6 }}><i style={{ width: lvPct + "%" }} /></span>
          </div>
        </div>
        <div className="grid g4" style={{ marginTop: 20 }}>
          <div className="card quiet" style={{ marginBottom: 0 }}><div className="kpi">{S.totalPct()}<span>%</span></div><div className="kpi-l">course complete</div></div>
          <div className="card quiet" style={{ marginBottom: 0 }}><div className="kpi">{S.lessonsDone()}<span>/{TOTAL_UNITS}</span></div><div className="kpi-l">lessons finished</div></div>
          <div className="card quiet" style={{ marginBottom: 0 }}><div className="kpi">{S.state.xp}</div><div className="kpi-l">XP earned</div></div>
          <div className="card quiet" style={{ marginBottom: 0 }}><div className="kpi">{hwDays}</div><div className="kpi-l">days of homework</div></div>
        </div>
      </div>

      <div className="card">
        <h2>Study tools</h2>
        <div className="kv">
          <Row icon="cards" label="Flashcards known" value={cardsKnown} total={ALL_CARDS.length} onGo={() => onGo("cards")} />
          <Row icon="practice" label="Practice exercises solved" value={practiceDone} total={practiceTotal} onGo={() => onGo("practice")} />
          <Row icon="database" label="SQL drills solved" value={drillsDone} total={DRILLS.length} onGo={() => onGo("drill")} />
          <Row icon="quiz" label="Best quiz score" value={Math.max(0, ...Object.values(S.state.quiz).concat(0))} total={100} suffix="%" onGo={() => onGo("quiz")} />
        </div>
      </div>

      <div className="card">
        <h2>By phase</h2>
        {PHASES.map((p) => {
          const gd = p.gate.items.filter((_, ix) => S.state.gates[p.id + "_" + ix]).length;
          const pct = S.phasePct(p);
          return (
            <div key={p.id} className="hw">
              <div style={{ flex: 1 }}>
                <b>{p.title}</b>
                <span>{p.units.filter((u) => S.unitDone(u)).length}/{p.units.length} lessons · gate {gd}/{p.gate.items.length} · quiz best {S.state.quiz[p.id] || 0}%</span>
              </div>
              <span className="mini-bar" style={{ width: 120 }}><i style={{ width: pct + "%" }} /></span>
              <span className="note" style={{ minWidth: 36, textAlign: "right" }}>{pct}%</span>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2>Badges</h2>
        <div className="badges">
          {badges.map((b) => (
            <div key={b[1]} className={"badge " + (b[2] ? "on" : "")}>
              <Icon name={b[0]} /><div>{b[1]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>All four gates</h2>
        {PHASES.map((p) => (
          <div key={p.id}>
            <h3 style={{ marginTop: 16, fontSize: "14.5px" }}>{p.gate.title}</h3>
            <ul className="checks">
              {p.gate.items.map((it, ix) => {
                const key = p.id + "_" + ix;
                const on = !!S.state.gates[key];
                return (
                  <li key={key} className={on ? "on" : ""} onClick={() => { sfx.pop(); if (!on) S.addXp(10); S.toggleGate(key); }}>
                    <span className="box"><Icon name="check" /></span><span className="t">{it}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="card quiet">
        <h3>Saved on this device only</h3>
        <p className="note">Progress lives in this browser. It is not sent anywhere and will not follow you to another device.</p>
        <div className="btn-row">
          <button className="btn sm sec" onClick={() => {
            sfx.tap();
            if (armed) { S.resetAll(); S.say("repeat", "Progress cleared"); setArmed(false); }
            else { setArmed(true); S.say("spark", "Tap again to confirm - this cannot be undone"); }
          }}>{armed ? "Tap again to erase everything" : "Reset all progress"}</button>
        </div>
      </div>
    </>
  );
}

function Row({ icon, label, value, total, suffix = "", onGo }) {
  const pct = Math.round((100 * value) / Math.max(total, 1));
  return (
    <div className="r">
      <span className="row" style={{ gap: 10 }}><Icon name={icon} className="ico-sm" />{label}</span>
      <span className="row" style={{ gap: 12 }}>
        <span className="mini-bar" style={{ width: 120 }}><i style={{ width: pct + "%" }} /></span>
        <b style={{ color: "var(--ink)", minWidth: 62, textAlign: "right" }}>{value}{suffix || " / " + total}</b>
        <button className="btn sm ghost" onClick={onGo}><Icon name="arrowR" className="ico-sm" /></button>
      </span>
    </div>
  );
}
