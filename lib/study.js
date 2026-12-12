/* study.js - builds quizzes, practice sets and the daily plan out of the course itself,
   so there is one source of truth for every question. */
import { PHASES, ALL_UNITS, DRILLS, FLASHCARDS } from "./content";
import { TOPIC_CARDS } from "./content/topic-cards";

/* --- a small deterministic shuffle, so "today's plan" is the same all day --- */
export function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seededShuffle(arr, seed) {
  const a = arr.slice();
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* --- every card in the app, as one list with decks --- */
export const ALL_CARDS = [
  ...TOPIC_CARDS.map((c, i) => ({ id: "t" + i, deck: c.d, q: c.q, a: c.a })),
  ...FLASHCARDS.map((c, i) => ({ id: "i" + i, deck: "Interview: " + c.r, q: c.q, a: c.a }))
];
export const DECKS = [...new Set(ALL_CARDS.map((c) => c.deck))];

/* --- quiz questions, harvested from the lessons --- */
export function quizPool(phaseId) {
  const out = [];
  PHASES.forEach((p) => {
    if (phaseId && p.id !== phaseId) return;
    p.units.forEach((u) => {
      u.steps.forEach((s, i) => {
        if (s.t === "quiz") out.push({ id: u.id + "-" + i, phase: p.id, unit: u.title, ...s });
      });
    });
  });
  return out;
}
export function buildQuiz(phaseId, count, seed) {
  return seededShuffle(quizPool(phaseId), seed).slice(0, count);
}

/* --- practice set: every hands-on exercise in the course --- */
const HANDS_ON = ["build", "fill", "num", "order", "match", "quiz"];
export function practicePool(kind) {
  const out = [];
  ALL_UNITS.forEach(({ phase, unit }) => {
    unit.steps.forEach((s, i) => {
      if (!HANDS_ON.includes(s.t)) return;
      if (kind && kind !== "all" && s.t !== kind) return;
      out.push({ id: unit.id + "-" + i, phase: phase.id, phaseTitle: phase.title, unit: unit.title, ...s });
    });
  });
  return out;
}
export const PRACTICE_KINDS = [
  { id: "all", label: "Everything" },
  { id: "build", label: "Build a query" },
  { id: "fill", label: "Fill the blank" },
  { id: "order", label: "Put in order" },
  { id: "match", label: "Match pairs" },
  { id: "num", label: "Predict the number" },
  { id: "quiz", label: "Multiple choice" }
];

/* --- the writing task rotates, because writing is what finds your gaps --- */
const WRITING = [
  "Write five sentences explaining today's topic to someone who has never used SQL.",
  "Write the one-line finding from any chart you have made this week.",
  "Explain, in writing, a mistake you made in a query and how you caught it.",
  "Write the question, method and finding for one project in under 100 words.",
  "Write out loud: why would a GROUP BY return more rows than you expected?",
  "Draft one LinkedIn post about something you learned this week. Two sentences is enough.",
  "Write down three definitions you had to look up today, in your own words."
];

/* --- today's homework, built from where the learner actually is --- */
export function dailyPlan(dateKey, api) {
  const seed = seedFrom(dateKey);
  const next = api.nextUnit();
  const unsolved = DRILLS.filter((d) => api.state.drills[d.id] !== "ok");
  const drills = seededShuffle(unsolved.length ? unsolved : DRILLS, seed).slice(0, 2);
  const cards = seededShuffle(ALL_CARDS, seed).slice(0, 8);
  const phase = next ? next.phase.id : "p1";
  const quiz = buildQuiz(phase, 5, seed);
  const writing = WRITING[seed % WRITING.length];
  return {
    dateKey,
    lesson: next ? next.unit : null,
    lessonPhase: next ? next.phase : null,
    drills,
    cards,
    quiz,
    writing,
    minutes: 45
  };
}
export const HW_STEPS = [
  { id: "lesson", label: "One lesson", xp: 20 },
  { id: "drills", label: "Two SQL drills", xp: 25 },
  { id: "cards", label: "Eight flashcards", xp: 15 },
  { id: "quiz", label: "Five-question quiz", xp: 20 },
  { id: "write", label: "Write it down", xp: 10 }
];
