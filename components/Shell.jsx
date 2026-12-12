"use client";
import { useStore } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import Confetti from "./Confetti";
import CountUp from "./CountUp";
import Icon from "./Icon";

export const NAV = [
  { id: "today",     label: "Today",          icon: "homework", group: "Study" },
  { id: "path",      label: "Learning path",  icon: "path",     group: "Study" },
  { id: "topics",    label: "All topics",     icon: "grid",     group: "Study" },
  { id: "labs",      label: "Live labs",      icon: "flask",    group: "Study" },
  { id: "practice",  label: "Practice",       icon: "practice", group: "Drill" },
  { id: "cards",     label: "Flashcards",     icon: "cards",    group: "Drill" },
  { id: "quiz",      label: "Quizzes",        icon: "quiz",     group: "Drill" },
  { id: "drill",     label: "SQL drills",     icon: "database", group: "Drill" },
  { id: "projects",  label: "Projects",       icon: "layers",   group: "Get hired" },
  { id: "interview", label: "Interview prep", icon: "target",   group: "Get hired" },
  { id: "progress",  label: "Progress",       icon: "chart",    group: "You" },
  { id: "plan",      label: "Weekly plan",    icon: "clock",    group: "You" },
  { id: "library",   label: "Library",        icon: "book",     group: "You" }
];
const TABS = ["today", "path", "labs", "practice", "cards", "progress"];
const TAB_LABEL = { today: "Today", path: "Path", labs: "Labs", practice: "Practice", cards: "Cards", progress: "You" };

export default function Shell({ view, onGo, children }) {
  const S = useStore();
  let lastGroup = "";
  return (
    <>
      <div className="app">
        <aside className="side">
          <div className="brand">
            <Logo />
            <div><b>AnalystPath</b><span>Data analyst, from zero</span></div>
          </div>
          <nav className="nav">
            {NAV.map((n) => {
              const head = n.group !== lastGroup ? ((lastGroup = n.group), n.group) : null;
              return (
                <div key={n.id}>
                  {head ? <div className="nav-lab">{head}</div> : null}
                  <button className={view === n.id ? "on" : ""} onClick={() => { sfx.tap(); onGo(n.id); }}>
                    <Icon name={n.icon} />
                    <span>{n.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="main">
          <StatsBar />
          {children}
        </main>
      </div>

      <nav className="tabs">
        {TABS.map((id) => {
          const n = NAV.find((x) => x.id === id);
          return (
            <button key={id} className={view === id ? "on" : ""} onClick={() => { sfx.tap(); onGo(id); }}>
              <Icon name={n.icon} /><span>{TAB_LABEL[id]}</span>
            </button>
          );
        })}
      </nav>

      {S.toast ? <div className="toast" key={S.toast.id}><Icon name={S.toast.icon || "check"} />{S.toast.msg}</div> : null}
      <Confetti trigger={S.burst} />
    </>
  );
}

function StatsBar() {
  const S = useStore();
  return (
    <div className="stats">
      <span className={"stat" + (S.state.streak.n > 0 ? " on" : "")}><Icon name="flame" className="ico-sm" /><b>{S.state.streak.n}</b> day streak</span>
      <span className="stat"><Icon name="bolt" className="ico-sm" /><b><CountUp value={S.state.xp} /></b> XP</span>
      <span className="stat"><Icon name="star" className="ico-sm" />Level <b>{S.level}</b> · {S.levelName}</span>
      <span className="stat">
        <span className="mini-bar"><i style={{ width: S.totalPct() + "%" }} /></span>
        <b><CountUp value={S.totalPct()} suffix="%" /></b>
      </span>
      <span className="sp" />
      <button className="icon-btn" title={S.state.muted ? "Sound off" : "Sound on"}
        onClick={() => { S.setMuted(!S.state.muted); if (S.state.muted) setTimeout(() => sfx.pop(), 30); }}>
        <Icon name={S.state.muted ? "mute" : "sound"} className="ico-sm" />
      </button>
    </div>
  );
}

export function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <rect x="1" y="11" width="5" height="10" rx="1.5" fill="#C7CBD2" />
      <rect x="9.5" y="6" width="5" height="15" rx="1.5" fill="#9BA2AD" />
      <rect x="18" y="1.5" width="5" height="19.5" rx="1.5" fill="#2F7A63" />
    </svg>
  );
}
