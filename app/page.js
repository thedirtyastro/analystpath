"use client";
import { useCallback, useEffect, useState } from "react";
import { StoreProvider } from "@/lib/store";
import Shell, { NAV } from "@/components/Shell";
import TodayView from "@/components/views/TodayView";
import PathView from "@/components/views/PathView";
import TopicsView from "@/components/views/TopicsView";
import LessonView from "@/components/views/LessonView";
import PracticeView from "@/components/views/PracticeView";
import FlashcardsView from "@/components/views/FlashcardsView";
import QuizView from "@/components/views/QuizView";
import DrillsView from "@/components/views/DrillsView";
import InterviewView from "@/components/views/InterviewView";
import ProjectsView from "@/components/views/ProjectsView";
import PlanView from "@/components/views/PlanView";
import ProgressView from "@/components/views/ProgressView";
import LibraryView from "@/components/views/LibraryView";
import LabsView from "@/components/views/LabsView";

const IDS = NAV.map((n) => n.id);

export default function Page() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  );
}

function App() {
  const [view, setView] = useState("today");
  const [lesson, setLesson] = useState(null);

  useEffect(() => {
    const read = () => {
      const h = typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
      if (IDS.includes(h)) { setView(h); setLesson(null); }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = useCallback((v) => {
    setLesson(null); setView(v);
    try { if (window.location.hash.replace("#", "") !== v) window.history.replaceState(null, "", "#" + v); } catch (e) {}
    window.scrollTo(0, 0);
  }, []);
  const openLesson = useCallback((id) => { setLesson(id); window.scrollTo(0, 0); }, []);
  const exitLesson = useCallback(() => { setLesson(null); window.scrollTo(0, 0); }, []);

  let body;
  if (lesson) body = <LessonView unitId={lesson} onExit={exitLesson} onOpen={openLesson} />;
  else if (view === "today") body = <TodayView onOpen={openLesson} onGo={go} />;
  else if (view === "topics") body = <TopicsView onOpen={openLesson} />;
  else if (view === "labs") body = <LabsView onOpen={openLesson} />;
  else if (view === "practice") body = <PracticeView onGo={go} />;
  else if (view === "cards") body = <FlashcardsView />;
  else if (view === "quiz") body = <QuizView />;
  else if (view === "drill") body = <DrillsView />;
  else if (view === "interview") body = <InterviewView />;
  else if (view === "projects") body = <ProjectsView />;
  else if (view === "plan") body = <PlanView />;
  else if (view === "progress") body = <ProgressView onGo={go} />;
  else if (view === "library") body = <LibraryView />;
  else body = <PathView onOpen={openLesson} onGo={go} />;

  return <Shell view={view} onGo={go}>{body}</Shell>;
}
