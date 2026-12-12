/* deepdives.js - the long explanation behind every lesson.
   Each entry: the idea in plain words, how it works, a worked example,
   the mistake people make, what an interviewer asks, and 10 minutes of practice. */
export const DEEP = {

/* ---------------- Phase 1 - SQL ---------------- */
p1u1: {
  idea: "Before you study anything, understand who is hiring. Entry level is a small slice of the analyst market, so a plan that just says 'learn SQL, Python and Power BI' competes you against people with two years of experience. The plan that works narrows the target: learn one thing deeply, prove it with work someone used, and apply where freshers are hired in volume.",
  how: ["Accept the shape of the market: roughly 8 in 100 postings are entry level, and most firms are hiring seniors.",
        "Pick the side door on purpose - IT services, MIS, reporting and operations roles hire freshers in volume.",
        "Build evidence, not certificates: a dashboard someone opened weekly beats six course badges.",
        "Budget 6 months to become employable and 2-4 more to land something."],
  example: null,
  mistake: "Studying four tools at once because four tools appear in job ads. Interviews test depth in one thing and awareness of the rest, so breadth-first leaves you unable to pass any round.",
  interview: "'Why should we hire a fresher?' Answer with evidence: a pipeline you can reproduce from raw data, a recommendation someone acted on, and one thing you are still learning.",
  practice: "Open ten real postings you would accept. Write down every tool named and count them. That list, not a syllabus, is your curriculum."
},
p1u2: {
  idea: "SQL reads like English but does not run in the order you write it. The database gathers rows first, filters them, groups them, and only then works out the columns you asked for. Once you can recite the running order, most confusing error messages explain themselves.",
  how: ["FROM and JOIN assemble the raw rows.",
        "WHERE throws away rows, one at a time, before any grouping exists.",
        "GROUP BY makes buckets; HAVING throws away whole buckets.",
        "SELECT builds the output columns - which is why aliases do not exist earlier.",
        "ORDER BY sorts what survived, LIMIT cuts the list."],
  example: { lang: "sql", src: "-- fails: 'orders' does not exist when WHERE runs\nSELECT city, COUNT(*) AS orders\nFROM   sales\nWHERE  orders > 10\nGROUP BY city;\n\n-- works: filter the group, not the row\nSELECT city, COUNT(*) AS orders\nFROM   sales\nGROUP BY city\nHAVING COUNT(*) > 10;" },
  mistake: "Using a SELECT alias in WHERE. The alias is created after WHERE has already run, so the database says the column does not exist and beginners assume they mistyped it.",
  interview: "'Why can't you use an alias in WHERE?' Say the running order out loud: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. ORDER BY can use the alias because it runs last.",
  practice: "Take any query you have written and label each clause with the number it runs in. Then break it on purpose and read the error."
},
p1u3: {
  idea: "Four clauses do most of the work in daily analyst life: choose columns, keep rows, sort, and cut. Everything else in SQL is built on top of this skeleton, so it should become muscle memory rather than something you look up.",
  how: ["SELECT names the columns. DISTINCT removes duplicate result rows, not table rows.",
        "WHERE combines conditions with AND / OR - bracket your OR groups or you will get surprises.",
        "Pattern matching: LIKE '%pur' ends with, 'A%' starts with, ILIKE ignores case in Postgres.",
        "ORDER BY takes several keys: ORDER BY city, amount DESC.",
        "LIMIT is your seatbelt on a table you have not met yet."],
  example: { lang: "sql", src: "SELECT DISTINCT city, status, amount\nFROM   orders\nWHERE  amount BETWEEN 500 AND 5000\n  AND  status IN ('paid','shipped')\n  AND  city ILIKE 'pun%'\nORDER BY amount DESC\nLIMIT 20;" },
  mistake: "Mixing AND and OR without brackets. 'WHERE a = 1 AND b = 2 OR c = 3' is not what you meant - AND binds tighter, so you quietly get every row where c = 3.",
  interview: "They often hand you a filter in English and watch you translate it. Say your assumptions first: 'I am assuming status is text and amount is in rupees, not paise.'",
  practice: "Load one messy public CSV into Postgres and write five filters against it, each returning a count you can sanity-check by eye."
},
p1u4: {
  idea: "Aggregates turn many rows into one number. GROUP BY decides how many 'ones' you get: one per city, one per month, one per customer. This is where SQL stops being a search box and starts answering business questions.",
  how: ["Pick the grain of the answer first: one row per what?",
        "Every column in SELECT must be in GROUP BY or inside an aggregate.",
        "COUNT(*) counts rows; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts different values.",
        "Predict the row count before you run it - one row per city means about eight rows."],
  example: { lang: "sql", src: "SELECT city,\n       COUNT(*)                    AS orders,\n       COUNT(DISTINCT customer_id) AS customers,\n       SUM(amount)                 AS revenue,\n       ROUND(AVG(amount), 2)       AS avg_order\nFROM   orders\nWHERE  status = 'paid'\nGROUP BY city\nORDER BY revenue DESC;" },
  mistake: "Reporting 'customers' with COUNT(*). That counts orders, so a loyal customer is counted five times and your per-customer numbers are wrong in the direction nobody checks.",
  interview: "'A table has 100 rows, 20 with a NULL rating. What does COUNT(rating) return?' Eighty - and AVG(rating) divides by eighty too, which changes the answer you report.",
  practice: "Write the same question three ways - per city, per month, per customer - and notice how only the GROUP BY line changes."
},
p1u5: {
  idea: "WHERE and HAVING both filter, but at different moments. WHERE works on rows before grouping; HAVING works on groups after. Knowing which one to reach for is a small thing that marks you out as someone who has actually written SQL.",
  how: ["Filter as early as you can: WHERE is cheaper because it reduces the rows that need grouping.",
        "Use HAVING only for conditions on aggregates: SUM, COUNT, AVG.",
        "You can use both in one query, and usually should.",
        "In Postgres, FILTER (WHERE ...) lets you put a condition inside a single aggregate."],
  example: { lang: "sql", src: "SELECT city,\n       SUM(amount) AS revenue,\n       COUNT(*) FILTER (WHERE status = 'returned') AS returns\nFROM   orders\nWHERE  order_date >= DATE '2026-04-01'   -- rows first\nGROUP BY city\nHAVING SUM(amount) > 100000              -- then groups\nORDER BY revenue DESC;" },
  mistake: "Putting an aggregate in WHERE. The sum does not exist yet at that point, and the error message ('aggregate functions are not allowed in WHERE') is clearer than most people expect.",
  interview: "'When would you use HAVING instead of WHERE?' Say: whenever the condition is about the group - total, count, average - rather than the individual row.",
  practice: "Take a GROUP BY query and add one filter of each kind, then swap them around and read the errors."
},
p1u6: {
  idea: "A join answers 'which rows belong together?'. You give the matching rule, usually an id, and the join type decides what happens to rows with no match. LEFT JOIN is the analyst's default because you usually want the full list, including the people who did nothing.",
  how: ["INNER keeps only matches. LEFT keeps every left row. RIGHT keeps every right row. FULL keeps everything.",
        "Alias every table and prefix every column - c.name, o.amount - so nobody has to guess.",
        "SELF JOIN is a table joined to itself, for hierarchies like employee and manager.",
        "CROSS JOIN pairs every row with every row; you usually meet it by accident."],
  example: { lang: "sql", src: "SELECT c.name,\n       COUNT(o.order_id) AS orders,\n       COALESCE(SUM(o.amount), 0) AS spend\nFROM      customers c\nLEFT JOIN orders    o ON o.customer_id = c.customer_id\n                     AND o.status = 'paid'   -- condition in ON, not WHERE\nGROUP BY c.name\nORDER BY spend DESC;" },
  mistake: "Putting the right table's condition in WHERE after a LEFT JOIN. NULL fails the test, so the unmatched rows vanish and your LEFT JOIN silently becomes an INNER JOIN.",
  interview: "They will draw two small tables and ask what comes out of each join type. Answer with row counts, not just names.",
  practice: "Write the same question as INNER then LEFT, and count the rows each returns. Explain the difference out loud."
},
p1u7: {
  idea: "A bad join does not error. It returns a number that looks reasonable and is wrong. The cause is almost always grain: you joined a table where one row means an order to a table where one row means an item, and every order amount got counted once per item.",
  how: ["Say the grain of each table out loud: 'one row = one order', 'one row = one item'.",
        "Check the join key for duplicates before joining, with GROUP BY key HAVING COUNT(*) > 1.",
        "Count rows before and after the join. If the count grew, you fanned out.",
        "When grains differ, aggregate the many-side first, then join at the matching grain."],
  example: { lang: "sql", src: "-- wrong: amount counted once per item\nSELECT SUM(o.amount) FROM orders o JOIN order_items i USING (order_id);\n\n-- right: collapse items to one row per order first\nWITH items AS (\n  SELECT order_id, SUM(qty) AS items\n  FROM   order_items\n  GROUP BY order_id\n)\nSELECT SUM(o.amount) AS revenue, SUM(i.items) AS items\nFROM   orders o\nLEFT JOIN items i USING (order_id);" },
  mistake: "Trusting a total because it has a decimal point. Revenue three times higher than finance says is the classic symptom of a fan-out.",
  interview: "'Your revenue is 3x what finance reports. What do you check?' Grain first, then duplicate keys, then date ranges and status filters.",
  practice: "Build two tiny tables on purpose - 3 customers, 5 orders - and predict every join's row count before running it."
},
p1u8: {
  idea: "A CTE is a named step. WITH gives a query a name so the next query can use it, which turns one unreadable block into a recipe you read top to bottom. This is how analyst code is actually written and reviewed.",
  how: ["One CTE, one job, named after what it produces - paid_orders, not step2.",
        "Chain them: each CTE can use the ones above it.",
        "Keep each under about fifteen lines; if it grows, split it.",
        "A correlated subquery in SELECT re-runs per row and gets slow - prefer a join or a window."],
  example: { lang: "sql", src: "WITH paid AS (\n  SELECT * FROM orders WHERE status = 'paid'\n),\nper_customer AS (\n  SELECT customer_id, SUM(amount) AS spend, COUNT(*) AS orders\n  FROM   paid GROUP BY customer_id\n),\nranked AS (\n  SELECT *, ROW_NUMBER() OVER (ORDER BY spend DESC) AS rn\n  FROM   per_customer\n)\nSELECT * FROM ranked WHERE rn <= 10;" },
  mistake: "Nesting four subqueries inside each other because it works. It works until someone - usually you, in a month - has to change it.",
  interview: "Live coding is as much about readability as correctness. Narrate: 'I will use a CTE so this stays readable.'",
  practice: "Rewrite one nested query you have written as CTEs, then read both aloud. Keep the one a colleague would thank you for."
},
p1u9: {
  idea: "Window functions keep every row and add a column calculated over a group of rows. Running totals, rank within a group, percent of total, change from last month - all of them are windows, and they are the single clearest signal that you are past beginner SQL.",
  how: ["OVER () with nothing inside looks at the whole result - good for percent of total.",
        "PARTITION BY splits the rows into boxes; the calculation restarts in each box.",
        "ORDER BY inside OVER turns an aggregate into a running one.",
        "ROW_NUMBER, RANK and DENSE_RANK differ only in how they handle ties.",
        "LAG and LEAD look at the previous and next row."],
  example: { lang: "sql", src: "SELECT order_date, city, amount,\n       SUM(amount) OVER (PARTITION BY city)                       AS city_total,\n       ROUND(100.0 * amount / SUM(amount) OVER (), 2)             AS pct_of_all,\n       SUM(amount) OVER (ORDER BY order_date)                     AS running_total,\n       amount - LAG(amount) OVER (ORDER BY order_date)            AS vs_prev,\n       DENSE_RANK() OVER (PARTITION BY city ORDER BY amount DESC) AS rank_in_city\nFROM   orders;" },
  mistake: "Filtering on a window result in WHERE. Windows are calculated after WHERE, so wrap the query in a CTE and filter outside it.",
  interview: "'Find the latest order per customer' and 'top 3 products per category' are the two most asked window questions. Both are partition, order, filter by row number.",
  practice: "Take one table and write five windows on it: running total, rank, percent of total, previous value, and a 7-row moving average."
},
p1u10: {
  idea: "NULL means unknown, not zero and not empty. Because unknown compared to anything is still unknown, NULLs quietly drop rows from joins and filters, which makes them the most common source of numbers that are wrong in a way nobody notices.",
  how: ["Test with IS NULL / IS NOT NULL - equals never works.",
        "Aggregates ignore NULLs, so AVG divides by the non-null count.",
        "COALESCE(col, fallback) swaps a NULL for something; NULLIF(a, b) turns a value into NULL.",
        "CASE WHEN is your if-statement; it stops at the first true branch, so order the conditions.",
        "Conditional aggregation - COUNT(*) FILTER (WHERE ...) or SUM(CASE WHEN ... THEN 1 ELSE 0 END) - answers 'how many of these are that'."],
  example: { lang: "sql", src: "SELECT city,\n       COUNT(*)                                        AS orders,\n       SUM(CASE WHEN status='returned' THEN 1 ELSE 0 END) AS returns,\n       ROUND(100.0 * SUM(CASE WHEN status='returned' THEN 1 ELSE 0 END)\n             / NULLIF(COUNT(*), 0), 1)                 AS return_pct,\n       COALESCE(region, 'unknown')                     AS region_clean\nFROM   orders\nGROUP BY city, region;" },
  mistake: "Filling NULLs with 0 without saying so. An unknown delivery time is not a zero-minute delivery, and the average you report will be wrong and confident.",
  interview: "'What is the difference between COUNT(*) and COUNT(column)?' and 'how do you avoid divide-by-zero?' are near-guaranteed. NULLIF is the answer to the second.",
  practice: "Find a column with NULLs in your dataset, then report the same metric twice - ignoring them and filling them - and write down which is honest."
},
p1u11: {
  idea: "Most analyst questions end up being about time and text. Dates need truncating into months and quarters; text needs trimming and case-fixing before you group by it. Getting both right is the difference between a clean report and a chart with 'Pune', 'pune ' and 'PUNE' as three cities.",
  how: ["DATE_TRUNC('month', ts) flattens a timestamp to the first of the month - this is how monthly reports are built.",
        "Filter dates with half-open ranges: >= start AND < next_start, which avoids the last-day-of-month trap.",
        "TRIM, LOWER and REPLACE before grouping; SPLIT_PART pulls a piece out of a delimited string.",
        "UNION removes duplicates and sorts; UNION ALL keeps everything and is faster.",
        "Enough performance to sound sane: filter early, avoid functions on join keys, and do not SELECT * on a wide table."],
  example: { lang: "sql", src: "SELECT DATE_TRUNC('month', order_date)::date AS month,\n       INITCAP(TRIM(LOWER(city)))            AS city,\n       COUNT(*)                              AS orders\nFROM   orders\nWHERE  order_date >= DATE '2026-04-01'\n  AND  order_date <  DATE '2027-04-01'       -- half open, no BETWEEN trap\nGROUP BY 1, 2\nORDER BY 1, 3 DESC;" },
  mistake: "BETWEEN on timestamps. 'BETWEEN 1 April AND 30 April' silently drops everything that happened on 30 April after midnight.",
  interview: "'How would you report revenue by month?' They are checking DATE_TRUNC, a sane date filter, and whether you mention time zones.",
  practice: "Write a monthly trend over the last 12 months with no gaps, using generate_series to create the months first."
},
p1u12: {
  idea: "A gate is not a date. Phase 1 is finished when you can do four things without help - not when the calendar says eight weeks. Rehearsing them now tells you where the gap is while it is still cheap to fix.",
  how: ["Write a two-CTE query with a window function, from memory, in one go.",
        "Predict a join's row count before you run it, and be right.",
        "Solve 50 interview-grade problems, at least 15 of them medium or hard.",
        "Explain out loud why a GROUP BY result has more rows than expected."],
  example: null,
  mistake: "Moving to Power BI with shaky SQL because dashboards feel more fun. The first interview round is a SQL screen, so the thing you skipped is the thing that ends the interview.",
  interview: "The screen is 45 minutes, live, and you must talk while typing. Silence reads as being stuck even when you are thinking clearly.",
  practice: "Set a 45-minute timer, pick three unseen medium problems, and narrate your solution out loud while you type."
}
};

/* ---------------- Phase 2 - Power BI + Excel ---------------- */
Object.assign(DEEP, {
p2u1: {
  idea: "Power BI is four layers stacked on each other: Power Query cleans the data on the way in, the model joins the tables, DAX calculates, and visuals display. People learn it top down - visuals first - and end up with attractive reports sitting on a broken model. Learn it bottom up and the hard questions in round two become easy.",
  how: ["Power Query (the M layer): import, set types, unpivot, merge, remove duplicates.",
        "Model: tables and relationships, cardinality, single-direction filters.",
        "DAX: measures, filter context, time intelligence.",
        "Visuals: chart choice, slicers, drill-through, performance."],
  example: null,
  mistake: "Writing 'Power BI' on a resume when the posting asks for 'Power Query and DAX'. They are listed separately because they are separate skills, and the interviewer will test them separately.",
  interview: "'Walk me through how you built this report.' Start at the source, not the chart: where the data came from, how you cleaned it, how you modelled it, then what you showed.",
  practice: "Open any report you have built and write down which of the four layers you actually understand. Spend this phase on the lowest one you cannot explain."
},
p2u2: {
  idea: "Power Query records your clicks as repeatable steps, so next month you press refresh instead of redoing the work. If you cannot refresh and get the same result, you have not built a pipeline - you have done manual work that will come back every month.",
  how: ["Promote headers, then set every column type explicitly - never trust auto-detect.",
        "Remove duplicates only after you know what the key is.",
        "Unpivot turns Jan/Feb/Mar columns into month rows: the tall shape reports need.",
        "Merge queries is a join; Append queries is UNION ALL.",
        "Clean as far upstream as you can - in SQL if there is a database, in Power Query if there is only a file."],
  example: { lang: "text", src: "Wide, as a human typed it          Tall, as a report needs it\ncity   | Jan | Feb | Mar          city   | month | value\nPune   | 120 | 140 | 160    ->    Pune   | Jan   | 120\nDelhi  |  90 | 110 | 130          Pune   | Feb   | 140\n                                   Pune   | Mar   | 160" },
  mistake: "Fixing values by hand in the loaded table. It works once, breaks on refresh, and nobody can see what you changed.",
  interview: "'A new month column appears every month. How do you handle it?' Unpivot - the answer must be structural, not 'I add a column each time'.",
  practice: "Take a wide monthly spreadsheet, unpivot it, set the types, and refresh it twice to prove it is repeatable."
},
p2u3: {
  idea: "A model is how your tables know about each other. One flat wide table works for a week, then you need sales by region and by category and discover the same product spelled three ways across 40,000 rows. Relationships fix that, and filter direction decides what actually happens when someone clicks a slicer.",
  how: ["One-to-many is the normal relationship: one product, many sale lines.",
        "Filters flow down the arrow, from the one side to the many side.",
        "Avoid bi-directional filtering until you can explain ambiguity - it creates slow, unpredictable reports.",
        "Hide technical key columns from report view and name things the way the business says them."],
  example: null,
  mistake: "Every visual showing the grand total on every row. That is almost always a missing relationship or one pointing the wrong way - not a DAX problem, though people spend hours rewriting measures.",
  interview: "'Your card shows the same number for every product - why?' Relationship missing, direction wrong, or the measure removes filters with ALL.",
  practice: "Break one relationship in a working report on purpose, see which visuals go wrong, then fix it. Debugging a model is the skill, not building one."
},
p2u4: {
  idea: "Star schema is the shape nearly every BI model should have: one fact table of numbers and keys in the middle, dimension tables that describe things around it. It is small, fast, and predictable, and it makes every measure easier to write.",
  how: ["Fact: many rows, numbers and foreign keys, grows daily - sales, clicks, payments.",
        "Dimension: few rows, descriptions, one unique key - date, product, customer, store.",
        "Build a date table with one row per day and no gaps, then mark it as the date table.",
        "In India the fiscal year starts in April, so add a FiscalYear column rather than fighting the calendar one."],
  example: { lang: "dax", src: "DimDate =\nADDCOLUMNS(\n    CALENDAR(DATE(2023,4,1), DATE(2027,3,31)),\n    \"Year\",       YEAR([Date]),\n    \"Month\",      FORMAT([Date], \"MMM\"),\n    \"MonthNo\",    MONTH([Date]),\n    \"Quarter\",    \"Q\" & QUARTER([Date]),\n    \"FiscalYear\", \"FY\" & RIGHT(YEAR([Date]) + IF(MONTH([Date]) >= 4, 1, 0), 2)\n)" },
  mistake: "A date table with only the dates that appear in sales. The gaps break prior-year and year-to-date silently - no error, just a wrong comparison.",
  interview: "'Explain star schema in one answer.' Facts in the middle, dimensions around, filters flow one way, measures stay predictable and the file stays small.",
  practice: "Split one wide table into a fact and two dimensions, add a date table, and rebuild one chart on the new model."
},
p2u5: {
  idea: "A calculated column is worked out once per row and stored in the file. A measure is worked out when you look at it, for whatever the current cell is filtered to. Choosing wrongly is what makes files huge and numbers stubborn.",
  how: ["Default to measures. They cost nothing until something looks at them.",
        "Use a calculated column only when you need to slice or group by the result, like an order-size band.",
        "Build measures on other measures so revenue is defined once in the whole model.",
        "Use DIVIDE instead of / so a zero denominator gives blank, not an error."],
  example: { lang: "dax", src: "Total Sales = SUM(FactSales[amount])\nOrders      = DISTINCTCOUNT(FactSales[order_id])\nAvg Order   = DIVIDE([Total Sales], [Orders])\n\n-- calculated column: only because we want to group by it\nOrder Band  = IF(FactSales[amount] >= 5000, \"high\", \"low\")" },
  mistake: "Calculated columns everywhere. They are stored per row, so they bloat the model and recompute on refresh - and they cannot react to the filters on a visual.",
  interview: "'Measure or calculated column for revenue by city?' Measure - it is evaluated per cell, so putting city on the axis is all you need.",
  practice: "Write five measures for a dataset you know, each built on the one before, and check them against numbers you can verify by hand."
},
p2u6: {
  idea: "Every cell in a visual carries filters - this city, this month, this category - and a measure runs once per cell seeing only those rows. That set of filters is the filter context, and CALCULATE is the one function that changes it on purpose. This is the concept that separates people who know DAX from people who copy it.",
  how: ["CALCULATE(expression, filter) adds or replaces a filter.",
        "ALL removes a filter entirely - the usual way to build a denominator for percent of total.",
        "ALLEXCEPT keeps the columns you name and drops the rest - share within a category.",
        "Iterators like SUMX create a row context inside a measure, so you can multiply two columns row by row.",
        "VAR makes long measures readable and faster: compute once, reuse."],
  example: { lang: "dax", src: "Pct of Total =\nDIVIDE([Total Sales], CALCULATE([Total Sales], ALL(DimCity[city])))\n\nShare in Category =\nDIVIDE([Total Sales], CALCULATE([Total Sales], ALLEXCEPT(Product, Product[category])))\n\n-- row by row, not total times total\nRevenue = SUMX(Sales, Sales[qty] * Sales[price])" },
  mistake: "SUM(qty) * SUM(price). It multiplies two grand totals and is wrong by a wide margin as soon as prices vary - a standard interview trap.",
  interview: "'What does CALCULATE do?' It evaluates an expression with a modified filter context. Then give one concrete use: percent of total with ALL.",
  practice: "Build percent of total, then percent within category, on the same dataset. Explain out loud why the denominators differ."
},
p2u7: {
  idea: "Nobody asks for the sum of a column. They ask how we are doing against last year and what the run rate is. Time intelligence answers those, and it all depends on a proper marked date table.",
  how: ["TOTALYTD for year to date; add a fiscal year-end date argument for an Indian fiscal year.",
        "SAMEPERIODLASTYEAR shifts the whole current selection back a year.",
        "DATESINPERIOD counts back from the latest visible date - best for rolling 12 months.",
        "Always handle the blank case so the first month of data does not show a 9,000% jump."],
  example: { lang: "dax", src: "Sales YTD   = TOTALYTD([Total Sales], DimDate[Date], \"31/03\")\nSales LY    = CALCULATE([Total Sales], SAMEPERIODLASTYEAR(DimDate[Date]))\nRolling 12M = CALCULATE([Total Sales],\n                DATESINPERIOD(DimDate[Date], MAX(DimDate[Date]), -12, MONTH))\n\nYoY % =\nVAR ly = [Sales LY]\nRETURN IF(ISBLANK(ly) || ly = 0, BLANK(), DIVIDE([Total Sales] - ly, ly))" },
  mistake: "Showing a growth percentage where last year had no data. It is arithmetically true and professionally embarrassing.",
  interview: "'How would you show year-on-year growth?' Mention the date table first, the measure second, and the blank handling third - that last part is what marks experience.",
  practice: "Build YTD, prior year and rolling 12 months on one dataset, then deliberately delete a month from the date table and watch what breaks."
},
p2u8: {
  idea: "A dashboard is a document someone reads in fifteen seconds. The chart type comes from the question, the layout comes from reading order, and everything that is not the answer is noise. Round two of the interview is someone opening your dashboard and asking why.",
  how: ["Answer top-left: the number the stakeholder came for, with a comparison.",
        "Trend over time is a line. Comparison across categories is a sorted bar. Parts of a whole is a stacked bar or one big number.",
        "One question per page; put the detail behind drill-through.",
        "Know the features by name: slicers, bookmarks, drill-through, tooltips, Top N, conditional formatting.",
        "Performance Analyzer finds the slow visual; calculated columns and 8-line visuals are the usual culprits."],
  example: null,
  mistake: "Eight lines on one chart. If the reader has to trace a colour through a legend, the chart has failed - use small multiples instead.",
  interview: "'Why this chart type?' Any defensible reason beats silence: 'it is a trend, so a line; I sorted the bars because the ranking is the point.'",
  practice: "Take a crowded page you have made and cut it to one question. Put everything you removed on a drill-through page."
},
p2u9: {
  idea: "Excel is still in a third of postings and is often the main tool in IT services and operations roles. You need working fluency - pivot tables, lookups and conditional totals - not expert tricks.",
  how: ["Pivot tables with slicers, date grouping and calculated fields.",
        "XLOOKUP for new work; INDEX/MATCH when the file must open in older Excel.",
        "SUMIFS and COUNTIFS are the Excel version of GROUP BY.",
        "IFERROR so a stakeholder never sees #N/A.",
        "Power Query lives in Excel too - the same engine, so this is free learning."],
  example: { lang: "text", src: "=XLOOKUP(B2, products[prod_id], products[price], \"not found\")\n        lookup  where to search    what to return   if missing\n\n=SUMIFS(orders[amount], orders[city], \"Pune\", orders[status], \"paid\")\n=IFERROR(VALUE(TRIM(A2)), 0)" },
  mistake: "Building anything new on VLOOKUP. It counts columns by position, so inserting a column shifts every formula silently.",
  interview: "'Why not VLOOKUP?' Because it breaks when columns move. Then mention that XLOOKUP also handles the not-found case cleanly.",
  practice: "Rebuild one pivot-table report as a Power Query + pivot combination so it refreshes rather than being rebuilt."
},
p2u10: {
  idea: "One certificate is a signal, five is a warning that you studied instead of building. PL-300 is the one worth holding for this stack, taken at the end of the phase when passing is a formality. Everything else on the long list of tools can wait until a job pays for it.",
  how: ["Take PL-300 after you have built two or three real reports, not before.",
        "Skip machine learning, Spark, R, cloud certifications, dbt and Snowflake for now.",
        "Learn Alteryx only if you are targeting the Big 4, where it appears in fresher drives.",
        "Learn VBA only if you are targeting IT-services operations roles that ask for it."],
  example: null,
  mistake: "Learning the modern data stack because senior postings list it. Those postings also require years of experience, so the effort buys nothing this year.",
  interview: "'You listed Snowflake - tell me about it.' Never list a tool you cannot discuss for two minutes. Remove it instead.",
  practice: "Check ten target postings for Alteryx and VBA. If fewer than three mention them, delete them from your plan."
}
});

/* ---------------- Phase 3 - Python + statistics ---------------- */
Object.assign(DEEP, {
p3u1: {
  idea: "Python is what makes you different from the Excel-and-Power-BI crowd, but it is not what gets you shortlisted in India, where it appears in under a third of postings. So learn a narrow slice extremely well: read a file, clean it, group it, chart it, explain it.",
  how: ["pandas: read_csv, loc/iloc, filtering, groupby, merge, pivot_table, missing data.",
        "NumPy only as far as understanding what pandas does underneath.",
        "matplotlib and seaborn to the level of a readable chart, not a design award.",
        "Jupyter and basic Git so the work is visible on GitHub.",
        "Skip classes, decorators, async, web frameworks and scikit-learn for now."],
  example: { lang: "bash", src: "pip install pandas numpy matplotlib seaborn jupyterlab openpyxl sqlalchemy psycopg2-binary\njupyter lab" },
  mistake: "Building a churn prediction model you cannot evaluate. An unexplainable model is a liability in an interview; a clean, documented cleaning notebook is an asset.",
  interview: "'How good is your Python?' Answer with scope, not adjectives: 'I use pandas for cleaning and analysis - groupby, merges, missing data - and I keep the modelling out of it.'",
  practice: "Set the environment up today and load one real CSV. Nothing else. Environment friction is why people quit in week one."
},
p3u2: {
  idea: "A dataframe is a table with labels. Everything in pandas is selecting rows and columns from it, so the five calls that describe a dataframe are worth more than any clever one-liner.",
  how: ["shape, head, info, describe, isna().sum(), nunique() - run these before anything else.",
        "df['col'] is one column; df[['a','b']] is two; loc is by label, iloc is by position.",
        "Combine filters with & and |, each condition in its own brackets.",
        "isin() is SQL's IN; query() reads like SQL if you prefer."],
  example: { lang: "python", src: "import pandas as pd\n\ndf = pd.read_csv(\"orders.csv\", parse_dates=[\"order_date\"])\nprint(df.shape)\nprint(df.info())\nprint(df.isna().sum())\n\nbig_pune = df[(df[\"amount\"] > 500) & (df[\"city\"] == \"Pune\")]\nsome     = df[df[\"city\"].isin([\"Pune\", \"Goa\"])]" },
  mistake: "Forgetting the brackets around each condition. 'df[df.a > 5 & df.b == 1]' raises a confusing error because & binds tighter than the comparisons.",
  interview: "'How do you check a new dataset?' shape, types, nulls, duplicates, ranges - and say that a numeric column loaded as text is the most common hidden bug.",
  practice: "Run the five describe-the-data calls on a file you have never opened, then write three sentences about what is wrong with it."
},
p3u3: {
  idea: "groupby is GROUP BY with a different spelling: split the rows, apply a function, combine the results. If you learned SQL first, most of pandas is translation.",
  how: ["groupby('city', as_index=False)['amount'].sum() keeps city as a normal column.",
        "agg with named outputs gives clean column names in one step.",
        "transform keeps every original row - the equivalent of a window function.",
        "pivot_table reshapes to the wide form humans like to read, with margins for totals."],
  example: { lang: "python", src: "summary = df.groupby(\"city\").agg(\n    orders    = (\"order_id\",    \"count\"),\n    revenue   = (\"amount\",      \"sum\"),\n    customers = (\"customer_id\", \"nunique\"),\n).reset_index()\n\n# window-function equivalent: keeps every row\ndf[\"city_total\"] = df.groupby(\"city\")[\"amount\"].transform(\"sum\")\ndf[\"share\"] = df[\"amount\"] / df[\"city_total\"]" },
  mistake: "Using groupby().sum() when you needed transform. One collapses the table, the other adds a column - and the difference only shows up later in a wrong chart.",
  interview: "'What is the pandas equivalent of SUM() OVER (PARTITION BY city)?' transform('sum') on a groupby.",
  practice: "Write the same aggregation in SQL and pandas and compare the outputs row by row until they match exactly."
},
p3u4: {
  idea: "merge is a join, and it fans out exactly like SQL does. The difference is that pandas will happily double your rows without a word, so you check the row count every single time.",
  how: ["how= controls the join type: inner, left, right, outer.",
        "validate='many_to_one' raises an error instead of silently multiplying rows.",
        "indicator=True adds a _merge column so you can count unmatched rows.",
        "concat stacks tables on top of each other - the UNION ALL of pandas."],
  example: { lang: "python", src: "before = len(orders)\nout = orders.merge(customers, on=\"customer_id\", how=\"left\",\n                   validate=\"many_to_one\", indicator=True)\nprint(before, \"->\", len(out))\nprint(out[\"_merge\"].value_counts())" },
  mistake: "Merging and moving on. If the row count changed and you did not notice, every number after that point is wrong.",
  interview: "'Your row count went from 10,000 to 24,000 after a merge - what happened?' Duplicate keys on the right side; check with duplicated().sum() and aggregate first.",
  practice: "Merge two files deliberately badly, see the row count explode, then fix it with an aggregation before the join."
},
p3u5: {
  idea: "Cleaning is the job. The notebook that shows you cleaning a genuinely messy file, explaining each decision, is worth more in an interview than any model. The decisions are the product, not the code.",
  how: ["Normalise column names first, then types, then text, then dates.",
        "errors='coerce' turns bad values into NaN so you can count them instead of crashing.",
        "dayfirst=True for Indian date formats - 03/04 is 3 April, not 4 March.",
        "Decide duplicates deliberately: which row survives, and why.",
        "Write a decisions log as you go: what I found, what I did, what I chose not to do."],
  example: { lang: "python", src: "df.columns = df.columns.str.strip().str.lower().str.replace(\" \", \"_\", regex=False)\ndf[\"city\"]   = df[\"city\"].str.strip().str.title()\ndf[\"amount\"] = pd.to_numeric(df[\"amount\"].astype(str).str.replace(\",\", \"\", regex=False), errors=\"coerce\")\ndf[\"order_date\"] = pd.to_datetime(df[\"order_date\"], dayfirst=True, errors=\"coerce\")\n\ndupes = df.duplicated(subset=[\"order_id\"]).sum()\ndf = df.sort_values(\"updated_at\").drop_duplicates(\"order_id\", keep=\"last\")\nprint(f\"dropped {dupes} duplicate ids; {df['order_date'].isna().sum()} dates unparsed\")" },
  mistake: "Dropping rows quietly. Deleting 12% of the data changes every total you report, and nobody can tell from the chart that it happened.",
  interview: "'12% of your rows have no city - what do you do?' Keep them as 'unknown', report their share of revenue, and say so in the write-up. Deleting changes the totals; guessing invents data.",
  practice: "Clean one file end to end and write the decisions log as you go. That log becomes your project README."
},
p3u6: {
  idea: "A chart is a sentence. The title should be the finding, not the axis names, and the chart exists to make one point. Git is how that work becomes visible to a recruiter who will never run your notebook.",
  how: ["Set the title to the conclusion: 'Revenue fell 15% in October', not 'Revenue by month'.",
        "Remove chart junk - top and right spines, gridlines you do not need.",
        "Save figures to PNG so the README shows them without running anything.",
        "Git: init, add, commit with a real message, push. Four commands cover 95% of your use."],
  example: { lang: "python", src: "monthly = df.groupby(df.order_date.dt.to_period(\"M\"))[\"amount\"].sum()\n\nax = monthly.plot(kind=\"line\", figsize=(9, 4), marker=\"o\")\nax.set_title(\"Revenue fell 15% in October\")\nax.set_ylabel(\"Revenue (INR)\"); ax.set_xlabel(\"\")\nax.spines[[\"top\", \"right\"]].set_visible(False)\nplt.tight_layout(); plt.savefig(\"revenue_monthly.png\", dpi=150)" },
  mistake: "Pushing a notebook that errors on cell four. Run all cells top to bottom before every push - a broken notebook is worse than no notebook.",
  interview: "They will open your repo for fifteen seconds. If the README does not show the question, the finding and a picture, they move on.",
  practice: "Take your best chart, rewrite its title as the finding, and put it at the top of a README."
},
p3u7: {
  idea: "Describing data honestly is a skill, not a formula. Money, durations and counts are skewed, so the mean sits above the typical value and the average becomes a number that is true and misleading at the same time.",
  how: ["Median for skewed data, mean for roughly symmetric data.",
        "Report the spread too - standard deviation, or p50 and p90 together.",
        "Standard deviation is just typical distance from the mean; 68% of values sit within one, 95% within two.",
        "Always check min and max: a maximum of 9,999,999 usually means dirty data, not a whale customer."],
  example: { lang: "python", src: "df[\"amount\"].describe()\nprint(\"median\", df[\"amount\"].median())\nprint(\"p90   \", df[\"amount\"].quantile(0.9))\nprint(\"skew  \", df[\"amount\"].skew())   # > 1 means a long right tail" },
  mistake: "Leading with 'the average order is 2,400' when the median is 900. Both are true; only one describes the typical customer.",
  interview: "'Average household income is 61,000, median is 28,000. What do you report?' The median, plus a sentence about the long tail pulling the mean up.",
  practice: "Pick a money column, compute mean, median and p90, and write the one sentence you would actually say to a manager."
},
p3u8: {
  idea: "Correlation is not causation, and in analyst work the hidden third factor is usually a campaign, a holiday or a price change nobody told you about. Knowing how to say this politely is a large part of the job.",
  how: ["Two things moving together has four explanations: A causes B, B causes A, something else causes both, or chance.",
        "Name the likely confounder before someone else does.",
        "Watch for sampling bias: survivorship, self-selection, a festival week, app-only data.",
        "The central limit theorem is why we can put a confidence interval around a sample average."],
  example: null,
  mistake: "Reporting that users of feature X retain 40% better as if the feature caused it. Power users find the feature on their own, so you may be measuring the user, not the feature.",
  interview: "'Feature X users retain better - should we push it?' Say it is correlated, direction unknown, and describe the test: randomly show the feature to one group and compare.",
  practice: "Find a correlation in your dataset, then write down two confounders that could explain it without any causal link."
},
p3u9: {
  idea: "A hypothesis test answers one narrow question: if nothing were happening, how often would I see a difference this big by chance? The p-value is that answer, and it is not the probability that you are right.",
  how: ["Null hypothesis: the two groups are the same.",
        "Small p means chance alone is an uncomfortable explanation, so we act as if something is happening.",
        "A confidence interval says more than a p-value: it gives the range and the uncertainty together.",
        "Type I is a false alarm, Type II is missing a real effect; which is worse depends on the cost to the business."],
  example: { lang: "python", src: "from scipy import stats\n\n# two conversion rates, 10,000 users each\nconv_a, n_a = 400, 10000\nconv_b, n_b = 460, 10000\nstat, p = stats.chi2_contingency([[conv_a, n_a - conv_a],\n                                  [conv_b, n_b - conv_b]])[:2]\nprint(f\"p = {p:.3f}\")   # 0.09 -> not significant at 5%" },
  mistake: "Saying 'there is a 3% chance we are wrong'. The p-value is about the data under the null hypothesis, not about your conclusion - and interviewers listen for exactly this.",
  interview: "'What does p = 0.03 mean?' If there were truly no difference, a result at least this extreme would appear 3% of the time.",
  practice: "Take two sample groups, compute the difference and its confidence interval, and write the result as a sentence a manager could act on."
},
p3u10: {
  idea: "A/B testing appears in only about 7% of postings but carries one of the biggest salary premiums, because few people can discuss it properly. The design matters more than the maths: decide the metric, the sample size and the stop date before you start.",
  how: ["One primary metric, chosen in advance. Two guardrails at most.",
        "Randomise at the user level, not the session level.",
        "Compute the sample size from the current rate and the smallest difference worth shipping.",
        "Run full weeks to cover weekday and weekend behaviour, and stop on the date you wrote down.",
        "Report the interval, not just the winner."],
  example: { lang: "text", src: "Control  4.0%  [3.6, 4.4]\nVariant  4.6%  [4.2, 5.0]      p = 0.09\n\nThe intervals overlap, so we cannot call it yet.\nAt the current traffic we reach the planned sample on the 24th.\nRecommendation: hold, decide on the 24th, do not ship on a 4-day read." },
  mistake: "Peeking daily and stopping on a good day. It manufactures false positives, and it is the most common way teams ship changes that do nothing.",
  interview: "'The PM wants to ship on day four with p = 0.09.' Give the uncertainty and a date, not a verdict: 'we cannot distinguish this from chance yet; here is when we will know'.",
  practice: "Write a one-page test plan for a change you would make to any app you use: metric, sample size, duration, stop rule."
},
p3u11: {
  idea: "AI has absorbed a lot of the routine work that used to be the junior job, so the skill being bought now is supervision. Draft with it, then audit before you run anything - and be able to say exactly what you check.",
  how: ["Describe the data well in the prompt: table grains, column meanings, the dialect, the date range.",
        "Audit generated SQL for join grain, silent type coercion, filters applied at the wrong stage and NULL handling.",
        "Ask whether it answered your question or a nearby easier one.",
        "Practise finding its mistakes deliberately - that is the interview answer nobody else has."],
  example: { lang: "text", src: "Weak:  write sql for top customers\n\nStrong: Postgres. orders(order_id pk, customer_id, order_date, amount,\nstatus in paid/returned/cancelled) - one row per order.\ncustomers(customer_id pk, name, city).\nTop 5 customers by paid revenue in FY26 (Apr 2025-Mar 2026),\nwith order counts. Exclude returned and cancelled." },
  mistake: "Running generated SQL against production because it looked right. The failure mode is a plausible number, not an error.",
  interview: "'Will AI replace analysts?' It changes the work; the skill is supervision. Name two things you check and one thing only a human in the business knows - like the sales table double-counting returns after March.",
  practice: "Ask an assistant for a query, then write down three specific things you checked before trusting it."
}
});

/* ---------------- Phase 4 - Portfolio and getting hired ---------------- */
Object.assign(DEEP, {
p4u1: {
  idea: "Three projects of different shapes beat ten of the same shape. A recruiter cannot tell three dashboards apart, but a pipeline, a recommendation and something nobody has seen before each prove a different thing about you.",
  how: ["Project 1 proves you can handle real mess: raw source, SQL cleaning, model, report, decision log.",
        "Project 2 proves you produce decisions: one question, one page, one number, one recommendation.",
        "Project 3 proves you are not a tutorial graduate: data only you could get.",
        "If you can find one real stakeholder, replace any of them with work someone actually uses."],
  example: null,
  mistake: "Titanic, Netflix and IPL. Recruiters have seen them a thousand times, and nothing in them is yours.",
  interview: "'Tell me about a project.' Lead with the question and the finding, not the tools. The stack comes up naturally when they ask how.",
  practice: "Write the one-line question for each of your three projects before you touch any data. If a question has no decision attached, change it."
},
p4u2: {
  idea: "The pipeline project is judged on reproducibility and documentation, not on the dashboard. If you cannot re-run it from the raw file and defend every cleaning decision, it proves nothing.",
  how: ["Load raw into Postgres with no manual fixes.",
        "Number your scripts: 01_load.sql, 02_clean.sql, 03_model.sql - they must run top to bottom.",
        "Model it as a star schema with a date dimension.",
        "Publish the report, screenshot it, and put the screenshots in the repo.",
        "Write the cleaning log as you go: found / did / did not."],
  example: { lang: "text", src: "## Duplicate order ids\nFound:   2,431 of 10,000 rows share an order_id\nCause:   the export runs twice daily and overlaps\nDid:     kept the row with the latest updated_at\nDid not: did not merge amounts - identical in 2,398 cases\nLeft:    33 rows where amounts differ, flagged for review (0.4% of revenue)" },
  mistake: "Cleaning in Excel first. The moment there is an undocumented manual step, the pipeline is not reproducible and the project loses its point.",
  interview: "'Could you re-run this on next month's file?' The honest answer must be yes, and your script numbering is the proof.",
  practice: "Delete your cleaned table and rebuild it from the raw file using only your scripts. Fix whatever breaks."
},
p4u3: {
  idea: "The recommendation project is one page that ends with a decision. Most fresher portfolios stop at findings; stopping at a decision is what separates an analyst from someone who makes charts.",
  how: ["Pick a question with a decision attached: which segment is churning and what it costs, where the funnel leaks, whether a discount raised margin.",
        "Structure: question, method in three lines, finding with the number, so-what, and what you are unsure about.",
        "One chart whose title is the finding.",
        "Dashboard goes in the appendix, not the headline."],
  example: { lang: "text", src: "QUESTION  Which segment is driving the drop in repeat orders?\nMETHOD    Cohort retention by signup month, Jan-Oct, orders joined to\n          customers at order grain, returns excluded.\nFINDING   October discount-campaign customers retain at 23% by month 3\n          against 41% organic. They are 31% of new customers.\nSO WHAT   Stop measuring that campaign on signups. On 90-day revenue\n          it loses money at the current discount.\nUNSURE    Only three months for the October cohort, and one festival\n          month sits inside it." },
  mistake: "Hedging everything. 'The data suggests there may be some indication' tells a reader nothing. State the finding, then state the uncertainty separately.",
  interview: "'What would you have done differently?' Have an answer ready - it signals you reviewed your own work rather than shipping and forgetting.",
  practice: "Write the five-line one-pager for a project you already have. If you cannot fill SO WHAT, the question was wrong."
},
p4u4: {
  idea: "Novelty buys you a conversation. A recruiter who asks 'how did you get this data?' has already stopped skimming, and that question is worth more than a technically harder project on a famous dataset.",
  how: ["Use data only you can get: college placement records, a local municipality dataset, metro ridership, a family business, your own expenses.",
        "Get permission and anonymise anything personal.",
        "Define the question before you look at the data.",
        "Write up what surprised you - that is the part people remember."],
  example: null,
  mistake: "Choosing novelty with no question. An unusual dataset with no decision attached is a curiosity, not a portfolio piece.",
  interview: "Your unusual project is the one they will ask about. Know its numbers cold - rows, date range, what was wrong with it.",
  practice: "List five datasets you could get that a recruiter has never seen. Pick the one with a real question behind it."
},
p4u5: {
  idea: "Every line on a fresher resume has one job: to be checkable. 'Proficient in SQL' cannot be verified and is therefore worthless; a sentence with a number in it can be tested in an interview, which is exactly why it works.",
  how: ["One page. Projects above education. GitHub links in the header.",
        "Use the exact tool names from the posting - screening software matches strings, not meaning.",
        "Every project bullet gets a number: rows, metrics, percentage found, hours saved.",
        "No skill bars, no proficiency percentages, no photo, no 'hardworking team player'.",
        "Name the file Firstname-Lastname-Data-Analyst.pdf"],
  example: { lang: "text", src: "Weak:   Proficient in SQL and Power BI\nStrong: Wrote CTE and window-function queries to find return rates by\n        category across 50,000 orders; built the 4-page Power BI report\n        the placement cell used weekly for two months\n\nThe line almost nobody writes:\n        Delivered to a named stakeholder who used it weekly" },
  mistake: "Listing a tool you cannot discuss for two minutes. It converts a good interview into an awkward one in a single question.",
  interview: "They will pick the most impressive bullet and ask you to walk through it. Make sure that bullet is the one you know best.",
  practice: "Rewrite your three weakest bullets so each contains a number and a verifiable action."
},
p4u6: {
  idea: "Naukri and LinkedIn are search engines, not noticeboards. Recruiters type skills into a box, so your headline and skills list decide whether you exist in the results at all.",
  how: ["Naukri headline: role, tools, and one checkable piece of work.",
        "Build the key-skills list from ten real postings you would accept.",
        "Update weekly - Naukri ranks recently active profiles higher.",
        "LinkedIn headline is not your job title: 'Data Analyst | SQL, Power BI, Python'.",
        "Featured section: three projects with dashboard screenshots."],
  example: { lang: "text", src: "Weak:   Data Analyst Fresher, SQL, Excel, Power BI\nBetter: Data Analyst, SQL, Excel, Power BI, built a returns-analysis\n        dashboard on 50,000 orders\nWith other experience:\n        Data Analyst, SQL and Power BI, 2 years in retail store operations" },
  mistake: "Asking strangers for referrals. Ask a specific question about their stack instead; referrals follow conversations, not requests.",
  interview: "Recruiters often open LinkedIn during the call. The featured project should match the one on your resume.",
  practice: "Rewrite your headline today, then message one analyst at a target company with a specific question about their tooling."
},
p4u7: {
  idea: "Apply where fresher hiring is structural, not where the brand is best. IT services and consulting run the largest volume of fresher openings, usually through drives, and that is the realistic first job for most people on this path.",
  how: ["IT services (3.5-6 LPA): best odds, volume drives, SQL + Power BI + Excel.",
        "Big 4 (6-9 LPA): good via campus, Alteryx and Tableau appear.",
        "GCCs (6-12 LPA): usually want 1-2 years.",
        "Product companies (8-20 LPA): hardest as a fresher, target later.",
        "Non-tech teams (3-5 LPA): the overlooked side door that is genuinely open."],
  example: { lang: "text", src: "Weekly rhythm that works:\n  15-20 applications, skills section reordered per posting\n  Off-campus aggregators and walk-ins first, boards second\n  LinkedIn filtered to the last 24 hours\n  Track: company, role, date, tools listed, outcome\n\nAfter 50 applications the rejection pattern tells you which skill to fix.\nScreening calls but no second round -> SQL. No calls at all -> resume." },
  mistake: "Rejecting a 4 LPA role with real analyst work for a 6 LPA role doing manual reporting. Your second job is priced on what you did, not what you earned.",
  interview: "Walk-in drives give same-day decisions and have far less competition than online applications. Treat them as practice with a real prize.",
  practice: "Build the tracker sheet today with the five columns above, and fill in every application you have already sent."
},
p4u8: {
  idea: "A fresher loop is usually four rounds: SQL screen, your dashboard, a business case, and behavioural. Most candidates prepare only for the first, which is why the third one is where they lose.",
  how: ["Round 1: live SQL, 45 minutes. Talk while you type and state your assumptions first.",
        "Expect second-highest salary, a running total, a self-join, duplicate detection and one window function.",
        "Round 2: they open your dashboard and ask why - chart choice, relationships, what happens if the data doubles.",
        "Know your own numbers: rows, date range, refresh frequency."],
  example: { lang: "text", src: "Say this while you type:\n  \"First I will check the grain - one row per order, I will assume.\"\n  \"I need revenue per customer, so I will aggregate before joining\n   to avoid multiplying rows.\"\n  \"I will use a CTE so this stays readable, then rank inside each city.\"\n  \"Sanity check: 8 cities, so I expect 8 rows out.\"" },
  mistake: "Silent thinking. It reads as being stuck even when your reasoning is perfect - and the interviewer cannot give you a hint they cannot see you need.",
  interview: "'Why a star schema here?' Give the reason and the consequence avoided: predictable filters and a small model, instead of a product name repeated 40,000 times.",
  practice: "Do one 45-minute mock SQL screen out loud, recorded. Watch the first five minutes back - that is where the habits show."
},
p4u9: {
  idea: "The case round gives you a vague question with no clean answer: 'sales dropped 15% last month, what happened?'. They are testing structure, not knowledge. You are not expected to know the answer - you are expected to not panic and not guess.",
  how: ["Clarify: which region, which product, against what baseline, is it seasonal?",
        "Decompose: sales = traffic x conversion x average order value. Which part moved?",
        "Say what data you would pull, in what order.",
        "Give one hypothesis and the test that would kill it.",
        "State what you would tell the stakeholder and what you would caveat."],
  example: { lang: "text", src: "\"Is that against last month or the same month last year? All regions\n or concentrated?\"\n\"I would split orders from average order value first. If orders held and\n AOV fell, it is discounting or mix.\"\n\"Data: daily orders and AOV by region for 13 months, a campaign calendar,\n and any site incidents.\"\n\"First hypothesis: festival timing shifted out of the month. Test it with\n like-for-like weeks.\"\n\"I would tell them the trend is calendar, not demand - caveat: two weeks\n of data is thin.\"" },
  mistake: "Jumping to a cause in the first sentence. Even a correct guess scores badly, because the round is marking your structure.",
  interview: "If you realise mid-case that your hypothesis is wrong, say so and move on. Updating out loud on evidence is exactly the behaviour being bought.",
  practice: "Answer one case prompt out loud, timed to three minutes, every day for a week. Record one and listen to it."
},
p4u10: {
  idea: "The last round is about whether people can work with you, and it is graded on specifics. Stakeholder communication appears in 78% of Indian listings - ahead of SQL - so this round is not a formality.",
  how: ["Prepare four stories: analysis that was wrong, explaining something technical, data that contradicted what someone wanted, delivering with incomplete data.",
        "Situation, action, result. Under 90 seconds each.",
        "Have your AI-tools answer rehearsed.",
        "Ask four questions that reveal the actual job."],
  example: { lang: "text", src: "The AI question, answered well:\n\"I use it to draft queries and speed up boilerplate, and I check the\noutput - mostly join grain and silent type issues, because those fail\nquietly. What it cannot do is know which question is worth asking, or\nthat the sales table double-counts returns after March.\"\n\nAsk them:\n  What does the stack look like end to end?\n  Who consumes these dashboards, and how do requests reach the team?\n  What would I own in the first 90 days?\n  How do you decide what gets built versus answered ad hoc?" },
  mistake: "Having no example of being wrong. It reads as either no experience or no self-awareness, and both cost you the offer.",
  interview: "'Tell me about a time your analysis was wrong' is the highest-signal question in the loop. Own it plainly, then describe what you changed in your process.",
  practice: "Write the four stories as five bullets each. Say one out loud daily until it fits in 90 seconds without notes."
},
p4u11: {
  idea: "The first job is the hard one; the second is priced on what you built in the first. So treat year one as the real investment, and pick a direction by month twelve.",
  how: ["Months 1-3: learn the business, not the tools. Write down every definition you are told.",
        "Months 3-6: get one thing used weekly without being reminded.",
        "Months 6-12: add the differentiators - A/B testing, dbt, Looker, data modeling.",
        "Change jobs at 18-24 months: the largest early-career raise comes from the first switch."],
  example: { lang: "text", src: "Share of postings and US median base, for context on what to learn next:\n  A/B testing    7%   $115,000   cheapest to learn, no new infrastructure\n  dbt            9%   $115,000   builds on the SQL you already write\n  Looker        15%   $110,000   second BI tool, fast after Power BI\n  Snowflake     12%   $104,000   learn on the job if your company runs it\n  Data modeling 15%   $100,000   deepens what Phase 2 started\nOverall median $87,200. Indian absolutes differ; the ordering holds." },
  mistake: "Staying four years in the first job out of loyalty. Stay long enough to have shipped something you can describe in detail, then move.",
  interview: "In your second job search the question becomes 'what did you own?'. Everything in year one should be building toward a clean answer.",
  practice: "Write down the three numbers your future leadership watches most. If you cannot name them yet, that is your first-month task."
}
});
