"use client";
/* The shell every lab sits in: title, what it shows, controls, live output. */
import Icon from "../Icon";

export default function LabFrame({ title, blurb, controls, children, footnote }) {
  return (
    <div className="lab">
      <div className="lab-head">
        <Icon name="spark" className="ico-sm" />
        <div>
          <b>{title}</b>
          {blurb ? <span>{blurb}</span> : null}
        </div>
        <span className="tag a" style={{ marginLeft: "auto", whiteSpace: "nowrap" }}>live</span>
      </div>
      {controls ? <div className="lab-controls">{controls}</div> : null}
      <div className="lab-body">{children}</div>
      {footnote ? <div className="lab-foot">{footnote}</div> : null}
    </div>
  );
}

export function Seg({ options, value, onChange, label }) {
  return (
    <div className="seg-wrap">
      {label ? <span className="seg-label">{label}</span> : null}
      <div className="seg">
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.v;
          const l = typeof o === "string" ? o : o.l;
          return (
            <button key={v} className={"seg-btn" + (value === v ? " on" : "")} onClick={() => onChange(v)}>{l}</button>
          );
        })}
      </div>
    </div>
  );
}

export function Toggle({ on, onChange, children }) {
  return (
    <button className={"toggle" + (on ? " on" : "")} onClick={() => onChange(!on)}>
      <span className="knob" />{children}
    </button>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, suffix = "" }) {
  return (
    <label className="lab-slider">
      <span>{label} <b>{value}{suffix}</b></span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Table({ cols, rows, dim = [], highlight = [], note }) {
  return (
    <div className="lab-table">
      <table>
        <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={dim.includes(i) ? "dim" : highlight.includes(i) ? "hi" : ""}>
              {r.map((c, j) => <td key={j}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {note ? <div className="lab-note">{note}</div> : null}
      {rows.length === 0 ? <div className="lab-note">No rows left.</div> : null}
    </div>
  );
}
