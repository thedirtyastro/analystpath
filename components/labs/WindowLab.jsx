"use client";
import { useMemo, useState } from "react";
import { ORDERS, fmt } from "@/lib/sample-data";
import LabFrame, { Seg, Toggle, Table } from "./LabFrame";

/* Build an OVER() clause piece by piece and watch the extra column appear. */
export default function WindowLab() {
  const [fn, setFn] = useState("SUM");
  const [part, setPart] = useState(true);
  const [ord, setOrd] = useState(false);

  const rows = useMemo(() => {
    const base = ORDERS.map((o, i) => ({ ...o, i }));
    const groups = {};
    base.forEach((o) => { const k = part ? o.city : "__all"; (groups[k] = groups[k] || []).push(o); });
    const value = {};
    Object.values(groups).forEach((g) => {
      const list = ord ? [...g].sort((a, b) => b.amount - a.amount) : g;
      let running = 0;
      list.forEach((o, idx) => {
        running += o.amount;
        const all = list.reduce((a, r) => a + r.amount, 0);
        value[o.order_id] = {
          SUM: ord ? running : all,
          ROW_NUMBER: idx + 1,
          RANK: list.filter((r) => r.amount > o.amount).length + 1,
          LAG: idx === 0 ? null : list[idx - 1].amount,
          AVG: Math.round(all / list.length)
        }[fn];
      });
    });
    return base.map((o) => [o.order_id, o.city, fmt(o.amount), fmt(value[o.order_id])]);
  }, [fn, part, ord]);

  const clause = `${fn}(${fn === "ROW_NUMBER" || fn === "RANK" ? "" : "amount"}) OVER (${part ? "PARTITION BY city" : ""}${part && ord ? " " : ""}${ord ? "ORDER BY amount DESC" : ""})`;

  return (
    <LabFrame title="Build a window function" blurb="Every row stays. The last column is what the window adds."
      controls={
        <>
          <Seg label="Function" options={["SUM", "AVG", { v: "ROW_NUMBER", l: "ROW_NUMBER" }, "RANK", "LAG"]} value={fn} onChange={setFn} />
          <Toggle on={part} onChange={setPart}>PARTITION BY city</Toggle>
          <Toggle on={ord} onChange={setOrd}>ORDER BY amount DESC</Toggle>
        </>
      }
      footnote="ORDER BY inside OVER turns SUM into a running total. Take PARTITION BY off and the whole table becomes one window.">
      <div className="qlab-says" style={{ fontFamily: "var(--f-mono)", fontSize: "13px" }}>{clause}</div>
      <Table cols={["order_id", "city", "amount", "window value"]} rows={rows}
        note={part ? "The calculation restarts in every city." : "One window over all 8 rows."} />
    </LabFrame>
  );
}
