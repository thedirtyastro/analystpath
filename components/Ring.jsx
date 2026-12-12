"use client";
/* A small progress ring used on lesson tiles and phase headers. */
export default function Ring({ pct, size = 52, stroke = 6, showNumber = true }) {
  const r = size / 2 - stroke / 2 - 1;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`${pct}% complete`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={pct >= 100 ? "var(--acc)" : "var(--acc-mid)"} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset .7s cubic-bezier(.2,.9,.3,1)" }} />
      {showNumber ? (
        <text x="50%" y="50%" textAnchor="middle" dy="4"
          style={{ font: "600 11px var(--f)", fill: "var(--ink)" }}>{pct}</text>
      ) : null}
    </svg>
  );
}
