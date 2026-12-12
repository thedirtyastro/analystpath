"use client";
import { PHASES, TOTAL_UNITS, TOTAL_STEPS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Icon from "../Icon";
import Mascot from "../Mascot";

export default function PathView({ onOpen, onGo }) {
  const S = useStore();
  const nx = S.nextUnit();
  return (
    <>
      <div className="card">
        <div className="mascot-row">
          <Mascot mood="idle" size={66} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="eyebrow">Six month plan</div>
            <h1 style={{ marginBottom: 8 }}>Become a hireable data analyst</h1>
            <p className="lede" style={{ marginBottom: 16 }}>
              Four phases, {TOTAL_UNITS} lessons, {TOTAL_STEPS} steps. Each lesson has a short teaching run,
              a deep dive, exercises and a gate you have to pass before moving on.
            </p>
            <div className="btn-row" style={{ marginTop: 0 }}>
              {nx ? (
                <button className="btn acc" onClick={() => { sfx.tap(); onOpen(nx.unit.id); }}>
                  {S.stepsDone(nx.unit) > 0 ? "Continue" : "Start"}: {nx.unit.title}
                </button>
              ) : <span className="tag a">Every lesson finished</span>}
              <button className="btn sec" onClick={() => { sfx.tap(); onGo("today"); }}>Today&apos;s homework</button>
            </div>
          </div>
        </div>
      </div>

      {PHASES.map((p) => {
        const pct = S.phasePct(p);
        const doneCount = p.units.filter((u) => S.unitDone(u)).length;
        return (
          <section key={p.id}>
            <div className="phase-head">
              <h2>{p.title}</h2>
              <span className="mo">{p.months}</span>
              <span className="sp" />
              <span className="cnt">{doneCount} of {p.units.length} · {pct}%</span>
            </div>
            <p className="note" style={{ margin: "10px 0 6px", maxWidth: "68ch" }}>{p.intro}</p>

            {p.units.map((u, i) => {
              const locked = S.isLocked(p, i);
              const done = S.unitDone(u);
              const started = S.stepsDone(u) > 0 && !done;
              return (
                <button key={u.id} className={"lesson" + (locked ? " locked" : "") + (started ? " now" : "")}
                  onClick={() => {
                    if (locked) { sfx.wrong(); S.unlock(u.id); S.say("lock", "Finish the one before it, or tap again to jump ahead"); return; }
                    sfx.tap(); onOpen(u.id);
                  }}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mark">
                    {done ? <span className="dot-done"><Icon name="check" /></span>
                      : locked ? <Icon name="lock" className="ico-sm" />
                        : started ? <Icon name="play" className="ico-sm" />
                          : <Icon name="arrowR" className="ico-sm" />}
                  </span>
                  <span className="ti"><b>{u.title}</b><span>{u.sub}</span></span>
                  <span className="meta">{started ? `${S.stepsDone(u)} of ${u.steps.length} steps` : `${u.steps.length} steps · ${u.mins} min`}</span>
                </button>
              );
            })}

            <div className="card gate" style={{ marginTop: 18 }}>
              <h3><Icon name="flag" className="ico-sm" style={{ marginRight: 6 }} />{p.gate.title}</h3>
              <p className="note">Tick these off honestly. A gate is a checklist, not a date.</p>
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
          </section>
        );
      })}
    </>
  );
}
