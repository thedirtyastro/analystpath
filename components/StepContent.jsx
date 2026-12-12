"use client";
import Diagram from "./Diagram";
import CodeBlock from "./CodeBlock";
import Lab from "./Lab";

/* Renders a teaching step: prose, lists, a diagram, code, annotations, a table. */
export default function StepContent({ step }) {
  return (
    <div className="wrap">
      {step.h ? <h2>{step.h}</h2> : null}
      {step.b ? step.b.map((p, i) => <p key={i}>{p}</p>) : null}
      {step.list ? (
        <ul>{step.list.map((x, i) => <li key={i}>{x}</li>)}</ul>
      ) : null}
      {step.vis ? <Diagram name={step.vis} caption={step.cap} /> : null}
      {step.lab ? <Lab name={step.lab} /> : null}
      {step.code ? <CodeBlock code={step.code} /> : null}
      {step.annot ? (
        <div className="annot">
          {step.annot.map((a, i) => (
            <div key={i}><b>{a[0]}</b><span>{a[1]}</span></div>
          ))}
        </div>
      ) : null}
      {step.table ? <DataTable t={step.table} /> : null}
      {step.why ? <div className="why"><b>Why it matters. </b>{step.why}</div> : null}
      {step.note ? <p className="note">{step.note}</p> : null}
    </div>
  );
}

export function DataTable({ t }) {
  return (
    <div className="tbl-wrap">
      <table className="dt">
        {t.cap ? <caption>{t.cap}</caption> : null}
        <thead><tr>{t.cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>
          {t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
