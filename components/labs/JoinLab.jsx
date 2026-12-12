"use client";
import { useMemo, useState } from "react";
import { ORDERS, CUSTOMERS, fmt } from "@/lib/sample-data";
import LabFrame, { Seg, Toggle, Table } from "./LabFrame";

/* Change the join type and watch the row count change with it. */
export default function JoinLab() {
  const [kind, setKind] = useState("LEFT");
  const [dupe, setDupe] = useState(false);

  const right = useMemo(() => (dupe
    ? [...ORDERS, { order_id: "A9", customer_id: 1, city: "Pune", amount: 500, status: "paid", month: "Jun" }]
    : ORDERS), [dupe]);

  const out = useMemo(() => {
    const rows = [];
    CUSTOMERS.forEach((c) => {
      const m = right.filter((o) => o.customer_id === c.customer_id);
      if (m.length) m.forEach((o) => rows.push([c.name, o.order_id, fmt(o.amount), "match"]));
      else if (kind === "LEFT" || kind === "FULL") rows.push([c.name, "NULL", "NULL", "left only"]);
    });
    if (kind === "RIGHT" || kind === "FULL") {
      right.forEach((o) => {
        if (!CUSTOMERS.some((c) => c.customer_id === o.customer_id)) rows.push(["NULL", o.order_id, fmt(o.amount), "right only"]);
      });
    }
    return rows;
  }, [kind, right]);

  const matched = out.filter((r) => r[3] === "match").length;
  const extra = out.length - matched;
  const perCustomer = {};
  right.forEach((o) => { perCustomer[o.customer_id] = (perCustomer[o.customer_id] || 0) + 1; });
  const fanned = Object.values(perCustomer).filter((n) => n > 1).length;

  return (
    <LabFrame title="Join explorer" blurb="5 customers, 8 orders. The row count is the thing to watch."
      controls={
        <>
          <Seg label="Join" options={["INNER", "LEFT", "RIGHT", "FULL"]} value={kind} onChange={setKind} />
          <Toggle on={dupe} onChange={setDupe}>Give Asha a second order</Toggle>
        </>
      }
      footnote="A join multiplies rows whenever the right side has several matches per key. That is a fan-out, and it is the most common silent error in analyst work.">
      <div className="lab-stat-row">
        <div className="lab-stat"><b>{CUSTOMERS.length}</b><span>customers</span></div>
        <div className="lab-stat"><b>{right.length}</b><span>orders</span></div>
        <div className="lab-stat accent"><b>{out.length}</b><span>rows out</span></div>
        <div className="lab-stat"><b>{matched}</b><span>matched</span></div>
        <div className="lab-stat"><b>{extra}</b><span>kept with NULLs</span></div>
      </div>
      <Table cols={["name", "order_id", "amount", "why it is here"]} rows={out}
        note={fanned > 0
          ? `${fanned} customer${fanned > 1 ? "s have" : " has"} more than one order, so ${kind} JOIN returns more rows than there are customers.`
          : "Every customer has at most one order, so no fan-out."} />
    </LabFrame>
  );
}
