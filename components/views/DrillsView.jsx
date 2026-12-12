"use client";
import { useState } from "react";
import { DRILLS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { highlight, normalise } from "@/lib/highlight";
import Mascot from "../Mascot";
import Icon from "../Icon";

const SCHEMA = `orders(order_id, customer_id, city, amount, status, order_date)
customers(customer_id, name, city, signup_date)
order_items(order_id, product, qty, price)
product_sales(category, product, revenue)
employees(emp_id, name, manager_id)`;

export default function DrillsView() {
  const S = useStore();
  const [open, setOpen] = useState(null);
  const [fb, setFb] = useState(null);
  const solved = DRILLS.filter((d) => S.state.drills[d.id] === "ok").length;

  const check = (d) => {
    const v = S.state.drillText[d.id] || "";
    const ok = d.a.some((x) => normalise(x) === normalise(v));
    if (ok) {
      sfx.correct(); S.setDrill(d.id, "ok"); S.addXp(25); S.touchStreak(); S.fireConfetti();
      setFb({ id: d.id, ok: true });
    } else { sfx.wrong(); setFb({ id: d.id, ok: false, show: true }); }
  };

  return (
    <>
      <div className="card tint">
        <div className="mascot-row" style={{ alignItems: "flex-start" }}>
          <Mascot mood="think" size={92} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="eyebrow">Write real SQL</div>
            <h1>SQL drills</h1>
            <p className="lede">Thirteen interview-grade questions, easy to hard. Write the query yourself first - being stuck for two minutes is the point. Postgres syntax.</p>
            <div className="pill-row" style={{marginTop:14}}><span className="tag a">{solved} of {DRILLS.length} solved</span></div>
          </div>
        </div>
        <div className="pre"><pre>{SCHEMA}</pre></div>
        <p className="note">The same five tables are used in every drill. Create them in your own Postgres and these become real practice.</p>
      </div>

      {DRILLS.map((d) => {
        const isOpen = open === d.id;
        const done = S.state.drills[d.id] === "ok";
        return (
          <div className="card" key={d.id}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <span className={"tag " + (d.lv === "Easy" ? "a" : d.lv === "Medium" ? "g" : "w")}>{d.lv}</span>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, display: "flex", gap: 8, alignItems: "center" }}>{d.t}{done ? <Icon name="check" className="ico-sm" style={{ stroke: "var(--acc)" }} /> : null}</h3>
                <p className="note" style={{ margin: "6px 0 0" }}>{d.q}</p>
              </div>
              {!isOpen ? (
                <button className={"btn sm" + (done ? " sec" : "")} style={{ flex: "0 0 auto" }}
                  onClick={() => { sfx.tap(); setOpen(d.id); setFb(null); }}>
                  {done ? "Again" : "Open"}
                </button>
              ) : null}
            </div>
            {isOpen ? (
              <>
                <textarea className="ti-in" rows={5} style={{ marginTop: 14 }} placeholder="SELECT ..."
                  value={S.state.drillText[d.id] || ""}
                  onChange={(e) => S.setDrillText(d.id, e.target.value)} />
                <div className="act">
                  <button className="btn sm acc" onClick={() => check(d)}>Check</button>
                  <button className="btn sm sec" onClick={() => { sfx.tap(); setFb({ id: d.id, hint: true }); }}>Hint</button>
                  <button className="btn sm sec" onClick={() => { sfx.tap(); setFb({ id: d.id, show: true }); }}>Show answer</button>
                  <button className="btn sm sec" onClick={() => { sfx.tap(); setOpen(null); setFb(null); }}>Close</button>
                </div>
                {fb && fb.id === d.id && (
                  <div className={"feedback " + (fb.ok ? "ok" : fb.hint ? "info" : "no")}>
                    <Icon name={fb.ok ? "check" : fb.hint ? "spark" : "eye"} className="ico-sm" />
                    <div>
                      <b>{fb.ok ? "That matches the model answer" : fb.hint ? "Hint" : "Not an exact match"}</b>
                      {fb.hint ? d.hint : null}
                      {!fb.ok && !fb.hint ? (
                        <>
                          SQL has many right answers, so compare yours with the model and mark it yourself.
                          <div className="pre" style={{ marginTop: 10 }}>
                            <pre dangerouslySetInnerHTML={{ __html: highlight(d.a[0], "sql") }} />
                          </div>
                          {d.ex}
                          <div className="act">
                            <button className="btn sm" onClick={() => { sfx.pop(); if (!done) { S.setDrill(d.id, "ok"); S.addXp(15); S.touchStreak(); } setFb({ id: d.id, ok: true }); }}>
                              Mine works too
                            </button>
                          </div>
                        </>
                      ) : null}
                      {fb.ok ? d.ex : null}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        );
      })}
    </>
  );
}
