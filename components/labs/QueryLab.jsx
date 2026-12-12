"use client";
import { useMemo, useState } from "react";
import { ORDERS, fmt } from "@/lib/sample-data";
import LabFrame, { Seg, Table } from "./LabFrame";

/* Walk a query through the order the database runs it in, one clause at a time. */
const STAGES = [
  { id: 0, k: "FROM",     line: "FROM orders",                      says: "Every row is in play: 8 orders." },
  { id: 1, k: "WHERE",    line: "WHERE status = 'paid'",            says: "Rows are thrown away one at a time. No groups exist yet, so an aggregate here would be meaningless." },
  { id: 2, k: "GROUP BY", line: "GROUP BY city",                    says: "Surviving rows are collected into buckets. From here on the database works with buckets, not rows." },
  { id: 3, k: "HAVING",   line: "HAVING SUM(amount) > 400",         says: "Whole buckets are dropped. This is the only place a condition can see a SUM." },
  { id: 4, k: "SELECT",   line: "SELECT city, SUM(amount) AS revenue", says: "Only now are the output columns built - which is why an alias cannot be used in WHERE." },
  { id: 5, k: "ORDER BY", line: "ORDER BY revenue DESC",            says: "The surviving buckets are sorted. ORDER BY can use the alias, because SELECT has already run." }
];

export default function QueryLab() {
  const [stage, setStage] = useState(1);
  const view = useMemo(() => {
    const kept = ORDERS.filter((o) => (stage >= 1 ? o.status === "paid" : true));
    if (stage < 2) {
      return {
        cols: ["order_id", "city", "amount", "status"],
        rows: ORDERS.map((o) => [o.order_id, o.city, fmt(o.amount), o.status]),
        dim: stage >= 1 ? ORDERS.map((o, i) => (o.status === "paid" ? -1 : i)).filter((i) => i >= 0) : [],
        count: stage >= 1 ? `${kept.length} rows kept, ${ORDERS.length - kept.length} dropped` : `${ORDERS.length} rows`
      };
    }
    const byCity = {};
    kept.forEach((o) => { (byCity[o.city] = byCity[o.city] || []).push(o); });
    let groups = Object.entries(byCity).map(([city, rows]) => ({
      city, n: rows.length, sum: rows.reduce((a, r) => a + r.amount, 0)
    }));
    const beforeHaving = groups.length;
    if (stage >= 3) groups = groups.filter((g) => g.sum > 400);
    if (stage >= 5) groups.sort((a, b) => b.sum - a.sum);
    if (stage === 2) {
      return {
        cols: ["city", "rows in bucket", "amounts"],
        rows: groups.map((g) => [g.city, g.n, byCity[g.city].map((r) => fmt(r.amount)).join(", ")]),
        dim: [], count: `${groups.length} buckets from ${kept.length} rows`
      };
    }
    return {
      cols: stage >= 4 ? ["city", "revenue"] : ["city", "rows in bucket", "SUM(amount)"],
      rows: groups.map((g) => (stage >= 4 ? [g.city, fmt(g.sum)] : [g.city, g.n, fmt(g.sum)])),
      dim: [],
      count: stage === 3 ? `${groups.length} of ${beforeHaving} buckets survive` : `${groups.length} rows out`
    };
  }, [stage]);

  return (
    <LabFrame title="Watch the query run" blurb="Step through the order the database uses, not the order you typed."
      footnote="Read any confusing query bottom-up and it stops being confusing.">
      <div className="qlab-code">
        {STAGES.map((s) => (
          <button key={s.id} className={"qlab-line" + (stage === s.id ? " on" : stage > s.id ? " past" : "")}
            onClick={() => setStage(s.id)}>
            <span className="qlab-n">{s.id + 1}</span>
            <code>{s.line}</code>
          </button>
        ))}
      </div>
      <div className="qlab-says">{STAGES[stage].says}</div>
      <Table cols={view.cols} rows={view.rows} dim={view.dim} note={view.count} />
      <div className="lab-controls" style={{ marginTop: 12 }}>
        <Seg label="Stage" options={STAGES.map((s) => ({ v: s.id, l: s.k }))} value={stage} onChange={setStage} />
      </div>
    </LabFrame>
  );
}
