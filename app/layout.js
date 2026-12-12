/* self-hosted fonts - no network call, no layout shift */
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./globals.css";

export const metadata = {
  title: "AnalystPath - learn data analytics from zero",
  description:
    "A calm, complete course that takes a beginner to a hireable data analyst in six months: SQL, Power BI, Excel, Python, statistics, a portfolio and the job hunt - with daily homework, flashcards, quizzes and practice.",
  other: {
    "claude:search":
      "A calm, light-themed course app that teaches a complete beginner to become a hireable data analyst in six months. Four phases - SQL, Power BI and Excel, Python and statistics, portfolio and job hunting - across 44 lessons, each with a deep-dive explainer, plus daily homework, 102 flashcards, scored quizzes, a practice set of every exercise, 13 SQL drills, 33 hand-drawn diagrams, XP, levels and a streak."
  }
};

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#FCFCFD" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
