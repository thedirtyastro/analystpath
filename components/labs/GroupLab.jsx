"use client";
import { useMemo, useState } from "react";
import { ORDERS, fmt } from "@/lib/sample-data";
import LabFrame, { Seg, Table } from "./LabFrame";

/* Pick what to group by and which aggregate to run; the collapse happens live. */
export default function GroupLab() {
  const [by, setBy] = useState("city");
  const [agg, setAgg] = useState("SUM");

  const result = useMemo(() => {
    const buckets = {};
    ORDERS.forEach((o) => { (buckets[o[by]] = buckets[o[by]] || []).push(o); });
    return Object.entries(buckets).map(([k, rows]) => {
      const amounts = rows.map((r) => r.amount);
      const value = {
        "SUM": amounts.reduce((a, b) => a + b, 0),
        "COUNT(*)": rows.length,
        "AVG": Math.round(amounts.reduce((a, b) => a + b, 0) / rows.length),
        "MAX": Math.max(...amounts),
        "COUNT(DISTINCT customer_id)": new Set(rows.map((r) => r.customer_id)).size
      }[agg];
      return { k, n: rows.length, value, detail: amounts.map(fmt).join(" + ") };
    });
  }, [by, agg]);

  return (
    <LabFrame title="GROUP BY, live" blurb="8 rows in. How many come out depends entirely on what you group by."
      controls={
        <>
          <Seg label="GROUP BY" options={["city", "status", "month"]} value={by} onChange={setBy} />
          <Seg label="Aggregate" options={["SUM", "COUNT(*)", "AVG", "MAX", { v: "COUNT(DISTINCT customer_id)", l: "COUNT DISTINCT" }]} value={agg} onChange={setAgg} />
        </>
      }
      footnote="The grain of the answer is set by GROUP BY alone. Decide 'one row per what?' before you write the query.">
      <div className="lab-split">
        <div>
          <div className="lab-sub">In · {ORDERS.length} rows</div>
          <Table cols={[by, "amount"]} rows={ORDERS.map((o) => [o[by], fmt(o.amount)])} />
        </div>
        <div>
          <div className="lab-sub">Out · {result.length} rows</div>
          <Table cols={[by, agg === "COUNT(*)" ? "count" : agg.toLowerCase()]} rows={result.map((r) => [r.k, fmt(r.value)])} />
          <div className="lab-note">
            {result.map((r) => <div key={r.k}>{r.k}: {agg === "SUM" ? r.detail + " = " + fmt(r.value) : `${r.n} rows → ${fmt(r.value)}`}</div>)}
          </div>
        </div>
      </div>
    </LabFrame>
  );
}
