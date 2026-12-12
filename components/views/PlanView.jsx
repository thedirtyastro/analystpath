"use client";
import { PLANNER } from "@/lib/content";
import { useStore } from "@/lib/store";
import { DataTable } from "../StepContent";
import Diagram from "../Diagram";
import Mascot from "../Mascot";

export default function PlanView() {
  const S = useStore();
  const hrs = S.state.hours || 15;
  const months = Math.max(3, Math.round((6 * 15 / hrs) * 10) / 10);
  const end = new Date(); end.setMonth(end.getMonth() + Math.ceil(months));
  const endTxt = end.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <>
      <div className="card">
        <div className="mascot-row" style={{ alignItems: "flex-start" }}>
          <Mascot mood="idle" size={92} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="eyebrow">Your schedule</div>
            <h1>Weekly plan</h1>
            <p className="lede">The six-month timeline assumes about 15 hours a week. Adjust the calendar, not the sequence.</p>
          </div>
        </div>
        <label className="note" style={{ fontWeight: 800, display: "block", marginTop: 8 }}>
          Hours you can really give per week: <b style={{ color: "var(--mint-i)", fontSize: "1.25rem" }}>{hrs}</b>
        </label>
        <input className="slider" type="range" min="5" max="40" value={hrs}
          onChange={(e) => S.setHours(Number(e.target.value))} />
        <div className="grid g3" style={{ marginTop: 10 }}>
          <div className="card quiet"><div className="kpi">{months}</div><div className="kpi-l">months to job-ready</div></div>
          <div className="card quiet"><div className="kpi" style={{ fontSize: "1.4rem" }}>{endTxt}</div><div className="kpi-l">if you start this week</div></div>
          <div className="card quiet"><div className="kpi">{Math.round(hrs * 4.3)}</div><div className="kpi-l">hours a month</div></div>
        </div>
        <p className="note" style={{ marginTop: 12 }}>Then add 2-4 months of applying. Plan for 8-10 months end to end.</p>
      </div>

      <div className="card">
        <h2>What other people manage</h2>
        <DataTable t={{ cols: ["Your situation", "Hours/week", "Realistic timeline"], rows: PLANNER.pace.map((r) => [r.sit, r.hrs, r.tl]) }} />
      </div>

      <div className="card">
        <h2>A 15-hour week, split</h2>
        <DataTable t={{ cols: ["Block", "Hours", "What"], rows: PLANNER.week.map((r) => [r.b, String(r.h), r.w]) }} />
        <h3 style={{ marginTop: 20 }}>Three rules that matter more than the split</h3>
        <ol>{PLANNER.rules.map((r, i) => <li key={i}>{r}</li>)}</ol>
      </div>

      <div className="card"><Diagram name="roadmap" /></div>
    </>
  );
}
