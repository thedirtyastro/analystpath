# AnalystPath

A Duolingo-style course app that takes a complete beginner to a hireable **data analyst** in six months:
SQL → Power BI and Excel → Python and statistics → portfolio and the job hunt.

Built with **Next.js (App Router)**, a calm minimal light theme, no UI library, no CSS framework.

**Palette** - near-white paper, one sage accent (`#2F7A63`), neutral greys, and a muted clay for
wrong answers. No emoji in the interface: a 30-icon line set (`components/Icon.jsx`) carries it.
**Type** - Inter throughout at 15.5px/1.68 with tight tracking, JetBrains Mono for code, self-hosted
via `@fontsource` so there is no network request and no layout shift.

![phases](https://img.shields.io/badge/phases-4-35c65a) ![lessons](https://img.shields.io/badge/lessons-44-2b9ff5) ![steps](https://img.shields.io/badge/steps-215-8b5cf6)

---

## Getting started

```bash
git clone https://github.com/thedirtyastro/analystpath.git
cd analystpath
npm install
npm run dev        # http://localhost:3000
```

### Build

```bash
npm run build            # static export into out/
npm run build:portable   # out/ -> dist/, renames _next so it works on hosts
                         # that reject underscore paths or sub-folder hosting
```

The app is a fully static export - no server, no database, no API keys. Drop `out/` (or `dist/`)
on any static host: GitHub Pages, Netlify, Vercel, S3, a folder behind nginx. To preview the build locally,
serve the folder with `npx serve out`; `npm start` doesn't work with a static export.

---

## What is in it

| Section | What it does |
| --- | --- |
| Today | Daily homework: one lesson, two drills, eight cards, a quiz and a writing task. Finishing all five counts the day towards the streak |
| Learning path | 4 phases, 44 lessons, 215 steps, unlocking in order |
| All topics | Every lesson on one page, searchable, with step-level progress |
| Live labs | 8 interactive explainers that recalculate as you change them |
| Lesson player | Teaching steps, 6 exercise types, and a deep dive per topic |
| Practice | Every hands-on exercise in the course, shuffled out of its lesson |
| Flashcards | 102 cards in 10 decks, flip and mark known or for review |
| Quizzes | Scored 5 or 10-question sets per phase, best score kept |
| SQL drills | 13 interview-grade drills with checking, hints and model answers |
| Projects | The three portfolio projects, broken into tickable tasks |
| Interview prep | The four rounds, round-by-round cards, and the case-round method |
| Weekly plan | Hours-per-week slider that recalculates your finish date |
| Progress | Levels, 12 badges, per-phase completion, study-tool stats, all four gates |
| Library | 20-term glossary and every source link |

### Live labs

Eight explainers that compute in the browser as you change them - no video, no animation loop, no
pre-baked frames. Each one is a self-contained React component in `components/labs/`, running on the
same eight-row dataset (`lib/sample-data.js`) so the numbers stay familiar as you move between them.

| Lab | What moves |
| --- | --- |
| Watch the query run | Step through FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY and watch rows survive or die at each clause |
| GROUP BY, live | Change the grouping column and the aggregate; 8 rows collapse in front of you |
| Join explorer | INNER / LEFT / RIGHT / FULL, plus a duplicate you can add to trigger a fan-out |
| Build a window function | Toggle PARTITION BY and ORDER BY; the added column recalculates per row |
| What NULL does to numbers | Add unknowns and compare COUNT(*), COUNT(col), SUM, AVG and the two WHERE forms |
| Filter context, made visible | Click a matrix cell and see exactly which rows a DAX measure can see, with ALL and ALLEXCEPT |
| A/B test, decided live | Sliders for traffic and conversion; confidence intervals, p-value and verdict update as you drag |
| Why the average lies | Push one order value up and watch the mean walk away from the median |

They are embedded in the lesson they belong to (`lab:"join"` on a step) and collected on the Live
labs page. Registry: `components/Lab.jsx`.

### The deep dives

Every one of the 44 lessons has a long-form explainer in `lib/content/deepdives.js`:
the idea in plain words, how it works step by step, a worked example, the mistake people make,
what an interviewer asks, and ten minutes of practice. `lib/content/walkthrough.js` adds two more
layers to all 44: a **line-by-line walkthrough** of the worked example (260 annotations, so no line
is left as magic) and **what this looks like at work**. The deep dive sits under every teaching step
of a lesson, not only at the end - it is hidden during exercises so it cannot leak answers.

### Exercise types

`quiz` · `build` (tap the query together) · `order` · `fill` · `num` · `match`

### Feel

- **Mascot** - Pip, an original pastel SVG character with idle / think / happy / sad moods and an animated chart belly.
- **Sound** - every effect is synthesised at runtime with the Web Audio API (`lib/sfx.js`), so the app ships
  no audio files. There is a mute toggle in the header.
- **Animations** - CSS keyframes for step entry, pops, shakes, wiggles and the streak flame; a canvas confetti
  burst on lesson completion; count-up numbers for XP. All of it respects `prefers-reduced-motion`.
- **Diagrams** - 33 hand-drawn SVG teaching diagrams generated in `lib/diagrams.js`. Every colour is a CSS
  custom property, so they follow the theme.

---

## Project structure

```
app/
  layout.js            fonts, metadata, <html> shell
  page.js              client app: view routing + lesson routing
  globals.css          the whole design system (tokens, components, animations)
  icon.svg             favicon
components/
  Shell.jsx            sidebar, stats bar, mobile tabs, toast, confetti mount
  Mascot.jsx           Pip, with moods
  Confetti.jsx         canvas burst
  Diagram.jsx          renders one SVG diagram by name
  Lab.jsx              registry of the 8 live labs
  labs/                QueryLab, GroupLab, JoinLab, WindowLab, NullLab,
                       FilterContextLab, ABTestLab, MeanMedianLab, LabFrame
  CodeBlock.jsx        syntax-highlighted code with a copy button
  StepContent.jsx      renders a teaching step (prose, list, figure, code, table)
  CountUp.jsx          animated numbers
  Ring.jsx             progress ring
  exercises/           Quiz, Build, Order, Fill, Match
  DeepDive.jsx         the long-form explainer under each lesson
  views/               TodayView, PathView, TopicsView, LessonView, LabsView,
                       PracticeView, FlashcardsView, QuizView,
                       DrillsView, ProjectsView, InterviewView, PlanView,
                       ProgressView, LibraryView
lib/
  sample-data.js       the shared 8-row dataset every lab computes on
  content/             phase1-4.js (the course), deepdives.js (44 explainers),
                       walkthrough.js (line-by-line + at-work, 44 topics),
                       topic-cards.js (64 flashcards), extra.js (drills, interview
                       cards, projects, planner, resources, glossary), index.js
  study.js             builds quizzes, practice sets and the daily plan from the course
  diagrams.js          33 SVG diagram generators
  store.js             progress reducer + React context, localStorage mirror
  sfx.js               Web Audio sound effects
  highlight.js         tiny SQL/Python/DAX highlighter + answer normaliser
scripts/
  static-assets.mjs    post-export step for restrictive static hosts
                       (also rewrites font URLs inside the emitted CSS)
```

## Where the data lives

Progress (XP, streak, finished steps, gate ticks, drill answers) is kept in `localStorage` under
`analystpath.next.v1`. Nothing is sent anywhere, and there is no analytics.

## Editing the course

Lessons are plain data. A step is an object:

```js
{ t: "say",  h: "Heading", b: ["paragraph"], list: [...], vis: "joinRows",
  cap: "caption", code: { lang: "sql", src: "SELECT 1" },
  annot: [["WHERE", "filters rows"]], table: { cols, rows }, why: "...", note: "..." }

{ t: "quiz",  q, opts: [...], a: 1, ex: "why" }
{ t: "build", q, tokens: [...], a: "SELECT ...", ex }
{ t: "order", q, items: [...in the right order], ex }
{ t: "fill",  q, pre: "SELECT ... ___", a: ["is null"], ex }
{ t: "num",   q, a: 4, ex }
{ t: "match", q, pairs: [[term, meaning], ...], ex }
```

Add a lesson by pushing a unit into `lib/content/phaseN.js` and giving it an emoji in
`lib/content/index.js`. Nothing else needs touching.

## Course facts and sources

Every statistic in the lessons (entry level is 8% of postings, Power BI 58% vs Tableau 18% in India,
stakeholder communication in 78% of Indian listings, 4-5 LPA realistic first offer) is sourced, and the
links sit in the Library page.

## Licence

Yours to use and change.
