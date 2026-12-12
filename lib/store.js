"use client";
/* store.js - all progress lives in one reducer, mirrored to localStorage. */
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, useCallback } from "react";
import { PHASES, ALL_UNITS } from "./content";
import { sfx, setMuted as setSfxMuted } from "./sfx";

const KEY = "analystpath.next.v1";
const EMPTY = {
  xp: 0, done: {}, units: {}, gates: {}, drills: {}, drillText: {}, proj: {},
  streak: { day: null, n: 0 }, hours: 15, muted: false, unlocked: {},
  /* study tools */
  hw: {},          /* dateKey -> { lesson:true, drills:true, ... } */
  hwDays: [],      /* dateKeys with every task done, newest last */
  cards: {},       /* card id -> "known" | "review" */
  quiz: {},        /* phase id -> best score % */
  practice: {}     /* practice item id -> true */
};
export const LEVELS = [0, 80, 200, 380, 620, 920, 1300, 1750, 2300, 2950, 3700, 4600, 5600, 6800, 8200];
export const LEVEL_NAMES = ["Curious", "Beginner", "Query writer", "Joiner", "Modeller", "Analyst in training",
  "Dashboard builder", "Insight finder", "Interview ready", "Portfolio pro", "Hire me", "Senior in waiting",
  "Data whisperer", "Unstoppable", "Legend"];

function today() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

function reducer(s, a) {
  switch (a.type) {
    case "load": return { ...EMPTY, ...a.state };
    case "xp": return { ...s, xp: s.xp + a.n };
    case "step": {
      const list = s.done[a.unit] || [];
      if (list.includes(a.idx)) return s;
      return { ...s, done: { ...s.done, [a.unit]: [...list, a.idx] } };
    }
    case "resetUnit": return { ...s, done: { ...s.done, [a.unit]: [] } };
    case "finishUnit": return { ...s, units: { ...s.units, [a.unit]: 1 } };
    case "gate": return { ...s, gates: { ...s.gates, [a.key]: !s.gates[a.key] } };
    case "proj": return { ...s, proj: { ...s.proj, [a.key]: !s.proj[a.key] } };
    case "drill": return { ...s, drills: { ...s.drills, [a.id]: a.value } };
    case "drillText": return { ...s, drillText: { ...s.drillText, [a.id]: a.value } };
    case "unlock": return { ...s, unlocked: { ...s.unlocked, [a.unit]: 1 } };
    case "hours": return { ...s, hours: a.n };
    case "mute": return { ...s, muted: a.v };
    case "streak": {
      const t = today();
      if (s.streak.day === t) return s;
      const n = s.streak.day && daysBetween(s.streak.day, t) === 1 ? s.streak.n + 1 : 1;
      return { ...s, streak: { day: t, n } };
    }
    case "hw": {
      const day = { ...(s.hw[a.day] || {}), [a.key]: true };
      const hw = { ...s.hw, [a.day]: day };
      const all = ["lesson", "drills", "cards", "quiz", "write"].every((k) => day[k]);
      const hwDays = all && !s.hwDays.includes(a.day) ? [...s.hwDays, a.day] : s.hwDays;
      return { ...s, hw, hwDays };
    }
    case "card": return { ...s, cards: { ...s.cards, [a.id]: a.value } };
    case "quizScore": return { ...s, quiz: { ...s.quiz, [a.phase]: Math.max(s.quiz[a.phase] || 0, a.score) } };
    case "practice": return { ...s, practice: { ...s.practice, [a.id]: true } };
    case "reset": return { ...EMPTY };
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const [burst, setBurst] = useState(0);
  const toastTimer = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ type: "load", state: JSON.parse(raw) });
    } catch (e) { /* storage can be blocked - the app still runs */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    setSfxMuted(state.muted);
  }, [state, ready]);

  const say = useCallback((icon, msg) => {
    clearTimeout(toastTimer.current);
    setToast({ icon, msg, id: Math.random() });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const api = useMemo(() => {
    const levelOf = (xp) => { let l = 1; for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i]) l = i + 1; return l; };
    return {
      state, ready, toast, burst, say,
      fireConfetti: () => setBurst((b) => b + 1),
      level: levelOf(state.xp),
      levelName: LEVEL_NAMES[Math.min(levelOf(state.xp) - 1, LEVEL_NAMES.length - 1)],
      nextLevelAt: LEVELS[Math.min(levelOf(state.xp), LEVELS.length - 1)],
      prevLevelAt: LEVELS[levelOf(state.xp) - 1] || 0,
      addXp: (n) => {
        const before = levelOf(state.xp);
        dispatch({ type: "xp", n });
        if (levelOf(state.xp + n) > before) {
          setTimeout(() => { sfx.levelUp(); say("star", "Level " + levelOf(state.xp + n) + " - " + LEVEL_NAMES[levelOf(state.xp + n) - 1]); }, 420);
        }
      },
      markStep: (unit, idx) => dispatch({ type: "step", unit, idx }),
      resetUnit: (unit) => dispatch({ type: "resetUnit", unit }),
      finishUnit: (unit) => dispatch({ type: "finishUnit", unit }),
      toggleGate: (key) => dispatch({ type: "gate", key }),
      toggleProj: (key) => dispatch({ type: "proj", key }),
      setDrill: (id, value) => dispatch({ type: "drill", id, value }),
      setDrillText: (id, value) => dispatch({ type: "drillText", id, value }),
      unlock: (unit) => dispatch({ type: "unlock", unit }),
      setHours: (n) => dispatch({ type: "hours", n }),
      markHw: (day, key) => dispatch({ type: "hw", day, key }),
      markCard: (id, value) => dispatch({ type: "card", id, value }),
      saveQuiz: (phase, score) => dispatch({ type: "quizScore", phase, score }),
      markPractice: (id) => dispatch({ type: "practice", id }),
      todayKey: () => today(),
      lastDays: (n) => {
        const out = [];
        for (let i = n - 1; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          out.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"));
        }
        return out;
      },
      setMuted: (v) => dispatch({ type: "mute", v }),
      touchStreak: () => {
        const t = today();
        if (state.streak.day !== t) {
          dispatch({ type: "streak" });
          setTimeout(() => { sfx.streak(); say("flame", (state.streak.day && daysBetween(state.streak.day, t) === 1 ? state.streak.n + 1 : 1) + " day streak"); }, 200);
        }
      },
      resetAll: () => { dispatch({ type: "reset" }); try { localStorage.removeItem(KEY); } catch (e) {} },
      /* ---- derived ---- */
      stepsDone: (u) => (state.done[u.id] || []).length,
      unitPct: (u) => Math.round((100 * Math.min((state.done[u.id] || []).length, u.steps.length)) / u.steps.length),
      unitDone: (u) => (state.done[u.id] || []).length >= u.steps.length,
      phasePct: (p) => {
        let t = 0, d = 0;
        p.units.forEach((u) => { t += u.steps.length; d += Math.min((state.done[u.id] || []).length, u.steps.length); });
        return Math.round((100 * d) / t);
      },
      totalPct: () => {
        let t = 0, d = 0;
        ALL_UNITS.forEach(({ unit: u }) => { t += u.steps.length; d += Math.min((state.done[u.id] || []).length, u.steps.length); });
        return Math.round((100 * d) / t);
      },
      lessonsDone: () => ALL_UNITS.filter(({ unit: u }) => (state.done[u.id] || []).length >= u.steps.length).length,
      isLocked: (phase, i) => {
        if (i === 0) return false;
        const prev = phase.units[i - 1];
        const prevDone = (state.done[prev.id] || []).length >= prev.steps.length;
        return !prevDone && !state.unlocked[phase.units[i].id];
      },
      nextUnit: () => ALL_UNITS.find(({ unit: u }) => (state.done[u.id] || []).length < u.steps.length) || null
    };
  }, [state, ready, toast, burst, say]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
export { PHASES };
