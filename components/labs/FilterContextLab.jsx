"use client";
import { useMemo, useState } from "react";
import { ORDERS, fmt } from "@/lib/sample-data";
import LabFrame, { Seg, Table } from "./LabFrame";

/* Click a cell in the matrix and see exactly which rows the measure can see. */
const CITIES = ["Pune", "Delhi", "Goa"];
const MONTHS = ["Apr", "May", "Jun"];

export default function FilterContextLab() {
  const [cell, setCell] = useState({ city: "Pune", month: "Apr" });
  const [measure, setMeasure] = useState("Total Sales");

  const visible = useMemo(() => ORDERS.filter((o) => {
    if (measure === "All City Sales") return o.month === cell.month;
    if (measure === "Grand Total") return true;
    return o.city === cell.city && o.month === cell.month;
  }), [cell, measure]);

  const total = visible.reduce((a, o) => a + o.amount, 0);
  const cellValue = (c, m) => ORDERS.filter((o) => o.city === c && o.month === m).reduce((a, o) => a + o.amount, 0);
  const dax = {
    "Total Sales": "Total Sales = SUM(Sales[amount])",
    "All City Sales": "CALCULATE([Total Sales], ALL(Dim[city]))",
    "Grand Total": "CALCULATE([Total Sales], ALL(Sales))"
  }[measure];

  return (
    <LabFrame title="Filter context, made visible" blurb="Pick a cell. The rows below are the only ones the measure can see."
      controls={<Seg label="Measure" options={["Total Sales", "All City Sales", "Grand Total"]} value={measure} onChange={setMeasure} />}
      footnote="A measure runs once per cell. CALCULATE changes which rows that cell is allowed to see - which is all 'percent of total' really is.">
      <div className="matrix">
        <div className="mx-row mx-head"><span></span>{MONTHS.map((m) => <span key={m}>{m}</span>)}</div>
        {CITIES.map((c) => (
          <div className="mx-row" key={c}>
            <span className="mx-h">{c}</span>
            {MONTHS.map((m) => {
              const on = cell.city === c && cell.month === m;
              const inCtx = measure === "Grand Total" || (measure === "All City Sales" ? m === cell.month : on);
              return (
                <button key={m} className={"mx-cell" + (on ? " on" : "") + (inCtx ? " ctx" : "")}
                  onClick={() => setCell({ city: c, month: m })}>
                  {fmt(cellValue(c, m) || 0)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="qlab-says" style={{ fontFamily: "var(--f-mono)", fontSize: "12.5px" }}>{dax}</div>
      <div className="lab-stat-row">
        <div className="lab-stat"><b>{cell.city} · {cell.month}</b><span>the cell</span></div>
        <div className="lab-stat accent"><b>{fmt(total)}</b><span>what the measure returns</span></div>
        <div className="lab-stat"><b>{visible.length}</b><span>rows in context</span></div>
      </div>
      <Table cols={["order_id", "city", "month", "amount"]}
        rows={visible.map((o) => [o.order_id, o.city, o.month, fmt(o.amount)])} />
    </LabFrame>
  );
}
