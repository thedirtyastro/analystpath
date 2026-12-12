"use client";
import { GLOSSARY, RESOURCES } from "@/lib/content";
import Diagram from "../Diagram";
import Mascot from "../Mascot";

export default function LibraryView() {
  return (
    <>
      <div className="card">
        <div className="mascot-row" style={{ alignItems: "flex-start" }}>
          <Mascot mood="think" size={92} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div className="eyebrow">Reference</div>
            <h1>Library</h1>
            <p className="lede">Twenty terms you will be expected to use correctly, plus every link worth bookmarking.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Glossary</h2>
        <div className="kv">
          {GLOSSARY.map((g) => (
            <div className="r" key={g.t}>
              <b style={{ flex: "0 0 160px", color: "var(--acc)" }}>{g.t}</b>
              <span style={{ flex: 1 }}>{g.d}</span>
            </div>
          ))}
        </div>
      </div>

      {RESOURCES.map((r) => (
        <div className="card" key={r.g}>
          <h2>{r.g}</h2>
          <div className="kv">
            {r.items.map((it) => (
              <div className="r" key={it.u}>
                <span style={{ flex: 1 }}>
                  <a href={it.u} target="_blank" rel="noopener noreferrer"><b>{it.n}</b></a>
                  <div className="note">{it.d}</div>
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="card">
        <h2>The market, in two charts</h2>
        <Diagram name="seniority" />
        <Diagram name="skillBars" />
        <p className="note">Figures come from the sources above and describe late-2026 postings, so treat the exact percentages as a snapshot, not a law.</p>
      </div>
    </>
  );
}
