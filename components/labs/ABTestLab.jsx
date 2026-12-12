"use client";
import { useMemo, useState } from "react";
import LabFrame, { Slider } from "./LabFrame";

/* Move the sliders and watch the interval - and the verdict - move with them. */
function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}
const pFromZ = (z) => 2 * (1 - 0.5 * (1 + erf(Math.abs(z) / Math.SQRT2)));

export default function ABTestLab() {
  const [n, setN] = useState(5000);
  const [a, setA] = useState(4.0);
  const [b, setB] = useState(4.6);

  const r = useMemo(() => {
    const pa = a / 100, pb = b / 100;
    const se = Math.sqrt((pa * (1 - pa)) / n + (pb * (1 - pb)) / n);
    const z = se === 0 ? 0 : (pb - pa) / se;
    const p = pFromZ(z);
    const ciA = 1.96 * Math.sqrt((pa * (1 - pa)) / n) * 100;
    const ciB = 1.96 * Math.sqrt((pb * (1 - pb)) / n) * 100;
    const lift = pa === 0 ? 0 : ((pb - pa) / pa) * 100;
    return { p, z, ciA, ciB, lift, overlap: (a + ciA) > (b - ciB) };
  }, [n, a, b]);

  const sig = r.p < 0.05;
  const lo = Math.min(a - r.ciA, b - r.ciB) - 0.3, hi = Math.max(a + r.ciA, b + r.ciB) + 0.3;
  const pos = (v) => ((v - lo) / (hi - lo)) * 100;

  return (
    <LabFrame title="A/B test, decided live" blurb="Change the traffic or the rates. The interval and the verdict update as you go."
      controls={
        <>
          <Slider label="Users per group" value={n} min={500} max={40000} step={500} onChange={setN} />
          <Slider label="Control" value={a} min={1} max={10} step={0.1} onChange={setA} suffix="%" />
          <Slider label="Variant" value={b} min={1} max={10} step={0.1} onChange={setB} suffix="%" />
        </>
      }
      footnote="Decide the sample size and the stop date before you start. Dragging the slider until p drops below 0.05 is exactly what peeking does to a real test.">
      <div className="ci-chart">
        {[{ l: "Control", v: a, ci: r.ciA, c: "var(--dim)" }, { l: "Variant", v: b, ci: r.ciB, c: "var(--acc)" }].map((row) => (
          <div className="ci-row" key={row.l}>
            <span className="ci-lab">{row.l}</span>
            <span className="ci-track">
              <span className="ci-bar" style={{ left: pos(row.v - row.ci) + "%", width: (pos(row.v + row.ci) - pos(row.v - row.ci)) + "%", background: row.c }} />
              <span className="ci-dot" style={{ left: pos(row.v) + "%", background: row.c }} />
            </span>
            <span className="ci-val">{row.v.toFixed(1)}%</span>
          </div>
        ))}
        <div className="ci-axis"><span>{lo.toFixed(1)}%</span><span>{hi.toFixed(1)}%</span></div>
      </div>
      <div className="lab-stat-row">
        <div className="lab-stat"><b>{r.lift > 0 ? "+" : ""}{r.lift.toFixed(1)}%</b><span>relative lift</span></div>
        <div className="lab-stat"><b>{r.p < 0.001 ? "<0.001" : r.p.toFixed(3)}</b><span>p-value</span></div>
        <div className={"lab-stat " + (sig ? "accent" : "warn")}><b>{sig ? "Call it" : "Not yet"}</b><span>{sig ? "p below 0.05" : "chance explains this"}</span></div>
        <div className="lab-stat"><b>{(n * 2).toLocaleString("en-IN")}</b><span>users in the test</span></div>
      </div>
      <div className="qlab-says">
        {sig
          ? `At ${n.toLocaleString("en-IN")} users a side, a ${Math.abs(b - a).toFixed(1)} point difference is hard to explain by chance. You would ship it, and say the interval is ${(b - r.ciB).toFixed(1)}% to ${(b + r.ciB).toFixed(1)}%.`
          : `The intervals still overlap, so you cannot tell these two apart. Either run longer, or accept that a difference this small needs far more traffic to detect.`}
      </div>
    </LabFrame>
  );
}
