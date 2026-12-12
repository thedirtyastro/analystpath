"use client";
import { useMemo, useState } from "react";
import LabFrame, { Slider } from "./LabFrame";

/* Push one customer's order value up and watch the mean leave the crowd behind. */
const BASE = [240, 310, 180, 420, 260, 350, 290, 500, 220, 380];

/* Dots that would sit on top of each other get stacked, so the shape of the
   distribution is visible instead of one smudge. */
function stack(values, pos) {
  const used = [];
  return values.map((v) => {
    const x = pos(v);
    let level = 0;
    while (used.some((u) => u.level === level && Math.abs(u.x - x) < 2.2)) level++;
    used.push({ x, level });
    return { v, x, level };
  });
}

export default function MeanMedianLab() {
  const [whale, setWhale] = useState(600);
  const data = useMemo(() => [...BASE, whale].sort((a, b) => a - b), [whale]);
  const mean = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
  const median = data[Math.floor(data.length / 2)];
  const max = Math.max(...data, mean) * 1.08;
  const pos = (v) => 4 + (v / max) * 92;

  return (
    <LabFrame title="Why the average lies" blurb="Ten normal orders and one big one. Drag the big one."
      controls={<Slider label="The big order" value={whale} min={300} max={20000} step={100} onChange={setWhale} suffix=" rupees" />}
      footnote="Money, durations and counts are nearly always skewed like this. Report the median, show the spread, and keep 'average' out of the headline.">
      <div className="dot-plot">
        {stack(data, pos).map((d, i) => (
          <span key={i} className={"dp-dot" + (d.v === whale ? " big" : "")}
            style={{ left: d.x + "%", bottom: 2 + d.level * 11 + "px" }} title={d.v.toLocaleString("en-IN")} />
        ))}
        <span className="dp-line median" style={{ left: pos(median) + "%" }}><i>median {median.toLocaleString("en-IN")}</i></span>
        <span className="dp-line mean" style={{ left: pos(mean) + "%" }}><i>mean {mean.toLocaleString("en-IN")}</i></span>
      </div>
      <div className="lab-stat-row">
        <div className="lab-stat accent"><b>{median.toLocaleString("en-IN")}</b><span>median order</span></div>
        <div className="lab-stat warn"><b>{mean.toLocaleString("en-IN")}</b><span>mean order</span></div>
        <div className="lab-stat"><b>{Math.round(((mean - median) / median) * 100)}%</b><span>how far the mean is pulled</span></div>
        <div className="lab-stat"><b>{data.filter((v) => v < mean).length} of 11</b><span>orders below the mean</span></div>
      </div>
      <div className="qlab-says">
        {mean > median * 1.25
          ? `One order is doing all the work: ${data.filter((v) => v < mean).length} of 11 customers sit below the "average". Quoting the mean here would describe nobody.`
          : `The two are still close, so the mean is a fair summary - for now. Push the big order higher and watch it separate.`}
      </div>
    </LabFrame>
  );
}
