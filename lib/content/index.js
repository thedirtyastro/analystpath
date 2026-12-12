import { phase as phase1 } from "./phase1";
import { phase as phase2 } from "./phase2";
import { phase as phase3 } from "./phase3";
import { phase as phase4 } from "./phase4";

/* One emoji per phase and per lesson - the tile art for the whole app. */
export const PHASE_EMOJI = { p1: "🗄️", p2: "📊", p3: "🐍", p4: "🚀" };

export const UNIT_EMOJI = {
  p1u1: "🧭", p1u2: "⚙️", p1u3: "🔍", p1u4: "🧮", p1u5: "🚦", p1u6: "🧩",
  p1u7: "⚠️", p1u8: "🪜", p1u9: "🪟", p1u10: "👻", p1u11: "📅", p1u12: "🏁",
  p2u1: "🧰", p2u2: "🧼", p2u3: "🕸️", p2u4: "⭐", p2u5: "🧪",
  p2u6: "🎛️", p2u7: "⏳", p2u8: "🎨", p2u9: "📗", p2u10: "🎖️",
  p3u1: "🐍", p3u2: "🧱", p3u3: "🪣", p3u4: "🔗", p3u5: "🧹", p3u6: "📈",
  p3u7: "📏", p3u8: "🧠", p3u9: "🎲", p3u10: "🆎", p3u11: "🤖",
  p4u1: "🗂️", p4u2: "🏭", p4u3: "💡", p4u4: "🌶️", p4u5: "📄", p4u6: "🔎",
  p4u7: "📨", p4u8: "🎤", p4u9: "🕵️", p4u10: "💬", p4u11: "🏆"
};

export const PHASES = [phase1, phase2, phase3, phase4];

export const ALL_UNITS = PHASES.flatMap((p) => p.units.map((u) => ({ phase: p, unit: u })));
export const TOTAL_UNITS = ALL_UNITS.length;
export const TOTAL_STEPS = ALL_UNITS.reduce((a, x) => a + x.unit.steps.length, 0);

export function unitById(id) {
  return ALL_UNITS.find((x) => x.unit.id === id) || null;
}

export { DRILLS, FLASHCARDS, PROJECTS, PLANNER, RESOURCES, GLOSSARY } from "./extra";
