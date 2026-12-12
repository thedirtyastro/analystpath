"use client";
import { useMemo, useState } from "react";
import { RATINGS, fmt } from "@/lib/sample-data";
import LabFrame, { Slider, Table } from "./LabFrame";

/* Add NULLs and watch which numbers move and which do not. */
export default function NullLab() {
  const [nulls, setNulls] = useState(2);
  const data = useMemo(() => RATINGS.map((r, i) => ({ ...r, rating: i < nulls ? null : (r.rating ?? 4) })), [nulls]);
  const known = data.filter((d) => d.rating !== null);
  const sum = known.reduce((a, d) => a + d.rating, 0);
  const avgSkip = known.length ? (sum / known.length).toFixed(2) : "NULL";
  const avgZero = (sum / data.length).toFixed(2);

  return (
    <LabFrame title="What NULL does to your numbers" blurb="Six ratings. Decide how many are unknown."
      controls={<Slider label="Unknown ratings" value={nulls} min={0} max={6} onChange={setNulls} />}
      footnote="Aggregates ignore NULLs, so the average silently changes meaning. Filling them with zero is a decision - make it out loud, in writing.">
      <div className="lab-split">
        <Table cols={["order_id", "rating"]} rows={data.map((d) => [d.order_id, fmt(d.rating)])}
          dim={data.map((d, i) => (d.rating === null ? i : -1)).filter((i) => i >= 0)} />
        <div className="lab-kv">
          <div><span>COUNT(*)</span><b>{data.length}</b></div>
          <div><span>COUNT(rating)</span><b>{known.length}</b></div>
          <div><span>SUM(rating)</span><b>{known.length ? sum : "NULL"}</b></div>
          <div className="accent"><span>AVG(rating) — NULLs skipped</span><b>{avgSkip}</b></div>
          <div><span>AVG with NULL treated as 0</span><b>{avgZero}</b></div>
          <div><span>WHERE rating = NULL</span><b>0 rows</b></div>
          <div><span>WHERE rating IS NULL</span><b>{nulls} rows</b></div>
        </div>
      </div>
    </LabFrame>
  );
}
