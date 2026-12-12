"use client";
import QueryLab from "./labs/QueryLab";
import JoinLab from "./labs/JoinLab";
import GroupLab from "./labs/GroupLab";
import WindowLab from "./labs/WindowLab";
import NullLab from "./labs/NullLab";
import FilterContextLab from "./labs/FilterContextLab";
import ABTestLab from "./labs/ABTestLab";
import MeanMedianLab from "./labs/MeanMedianLab";

export const LABS = {
  query:  { c: QueryLab,  title: "Watch the query run",        unit: "p1u2",  phase: "SQL",        blurb: "Step a query through FROM, WHERE, GROUP BY, HAVING, SELECT and ORDER BY, and watch the rows survive or die at each stage." },
  group:  { c: GroupLab,  title: "GROUP BY, live",             unit: "p1u4",  phase: "SQL",        blurb: "Change what you group by and which aggregate runs; 8 rows collapse in front of you." },
  join:   { c: JoinLab,   title: "Join explorer",              unit: "p1u7",  phase: "SQL",        blurb: "Switch between INNER, LEFT, RIGHT and FULL, add a duplicate, and watch the row count fan out." },
  window: { c: WindowLab, title: "Build a window function",    unit: "p1u9",  phase: "SQL",        blurb: "Toggle PARTITION BY and ORDER BY and see the extra column recalculate for every row." },
  nulls:  { c: NullLab,   title: "What NULL does to numbers",  unit: "p1u10", phase: "SQL",        blurb: "Add unknown values and see which aggregates move, which ignore them, and which silently change meaning." },
  filter: { c: FilterContextLab, title: "Filter context, made visible", unit: "p2u6", phase: "Power BI", blurb: "Click a cell in a matrix and see exactly which rows the DAX measure is allowed to see." },
  abtest: { c: ABTestLab, title: "A/B test, decided live",     unit: "p3u10", phase: "Statistics", blurb: "Drag traffic and conversion rates; the confidence intervals, p-value and verdict update as you move." },
  spread: { c: MeanMedianLab, title: "Why the average lies",   unit: "p3u7",  phase: "Statistics", blurb: "Push one order value up and watch the mean walk away from the median - and from every real customer." }
};

export default function Lab({ name }) {
  const def = LABS[name];
  if (!def) return null;
  const C = def.c;
  return <C />;
}
