/* walkthrough.js - two extra layers under every deep dive:
   lineByLine: the worked example read one piece at a time, so nothing is magic.
   atWork:     what this topic actually looks like in a job, on a Tuesday. */
export const WALK = {};

Object.assign(WALK, {
p1u1: {
  atWork: "Nobody at work will ask you to name the five phases of a hiring funnel. What happens instead is that your manager forwards a role to a friend, or a recruiter messages you on LinkedIn because your project write-up ranked for a search. Both come from evidence being public. The practical version of this lesson is: finish one thing, write up what it did, and put it somewhere findable. Keep doing that and the market comes to you about six months earlier than it otherwise would.",
  lineByLine: [
    ["Pick one tool to go deep in", "Depth is what an interview can test. Breadth is what a job description lists. Those are different audiences, and freshers lose by optimising for the second."],
    ["Build something someone opens weekly", "A dashboard with a user has a story attached: who asked, what changed, what they did differently. A certificate has no story."],
    ["Aim at the side door", "IT services, MIS, operations reporting and agency roles hire freshers in volume because the work is well defined. Product-company analyst roles mostly do not."],
    ["Give it six months", "Long enough to get genuinely competent, short enough that you keep momentum. Plans longer than a year quietly become plans that never finish."]
  ]
},
p1u2: {
  atWork: "You will be handed someone else's 120-line query that 'stopped working'. You will not read it top to bottom. You will find the FROM, work out what one row is, then walk up through the filters. Execution order is the map you read it with. Analysts who know this debug in minutes; analysts who do not start randomly commenting lines out.",
  lineByLine: [
    ["SELECT city, COUNT(*) AS orders", "This line runs fifth, not first. The alias `orders` is created here - which is why nothing earlier in the query can see it."],
    ["FROM sales", "Runs first. Right now there are as many rows as the table has, and no groups exist at all."],
    ["WHERE orders > 10", "Runs second. It is looking at one raw row at a time, and a raw row has no COUNT. The alias does not exist yet either. Two reasons the same line fails."],
    ["GROUP BY city", "Runs third. Rows are collected into one bucket per city. From this point the query works with buckets, not rows."],
    ["HAVING COUNT(*) > 10", "Runs fourth, and this is the fix. HAVING is the only filter that happens after grouping, so it is the only one that can see a COUNT."],
    ["ORDER BY orders DESC", "Runs last, after SELECT. That is why ORDER BY *can* use the alias while WHERE cannot - a detail that looks arbitrary until you know the order."]
  ]
},
p1u3: {
  atWork: "Ninety percent of ad-hoc requests are this shape: pull me the rows that match these conditions, newest first, top twenty. You will write this query several times a day. Being fast and exact here buys you the time to think about the harder half of the job.",
  lineByLine: [
    ["SELECT DISTINCT city, status, amount", "DISTINCT de-duplicates the whole row, not just the first column. Three different amounts in Pune means three rows survive - which surprises people who expected one row per city."],
    ["WHERE amount BETWEEN 500 AND 5000", "BETWEEN includes both ends. Safe for integers like this. For dates and timestamps it quietly drops the last day, which is why the date lesson tells you to use >= and <."],
    ["AND status IN ('paid','shipped')", "IN is a tidy OR. Watch for NULL: a row whose status is unknown matches neither branch and disappears without a warning."],
    ["AND city ILIKE 'pun%'", "Case-insensitive prefix match. The % must be at the end for an index to help; leading with %pun% forces a full scan of the table."],
    ["ORDER BY amount DESC", "Sorting is the last thing that happens, so it can use anything SELECT produced, aliases included."],
    ["LIMIT 20", "Applied after sorting, so it means 'the twenty biggest'. Without ORDER BY, LIMIT returns twenty arbitrary rows - a mistake that produces a plausible, unrepeatable answer."]
  ]
},
p1u4: {
  atWork: "This is the query behind most of the numbers in a weekly report: revenue by city, orders by channel, active users by plan. The one habit that separates a careful analyst here is saying the grain out loud before writing it - 'one row per city' - and then checking the output has exactly that.",
  lineByLine: [
    ["SELECT city,", "The grouping column goes in SELECT as well as GROUP BY. Anything in SELECT that is not aggregated has to be grouped, or the database rejects the query."],
    ["COUNT(*) AS orders", "Counts rows, NULLs included. COUNT(column) would skip rows where that column is unknown - a real difference the moment the data is messy."],
    ["COUNT(DISTINCT customer_id) AS customers", "Counts people, not orders. The gap between these two columns is repeat purchase behaviour, and someone always asks about it."],
    ["SUM(amount) AS revenue", "NULL amounts are skipped, not treated as zero. If half the column is NULL this number is quietly a sum of the other half."],
    ["ROUND(AVG(amount), 2) AS avg_order", "AVG also skips NULLs, so its denominator is COUNT(amount), not COUNT(*). Worth knowing before you explain the number in a meeting."],
    ["WHERE status = 'paid'", "Runs before grouping, so the aggregates only ever see paid rows. This is row filtering, and it is the cheap place to do it."],
    ["GROUP BY city", "This line alone sets the grain. Add status here and every number above changes meaning - same aggregates, different question."],
    ["ORDER BY revenue DESC", "Biggest first, because the reader's eye starts at the top and most readers stop after three rows."]
  ]
},
p1u5: {
  atWork: "A manager asks for revenue by city, but only big cities, and only this quarter, and could you also show returns. That sentence has three filters in it and they belong in three different places. Putting them in the wrong place is the most common reason two analysts produce two different numbers from the same table.",
  lineByLine: [
    ["WHERE order_date >= DATE '2026-04-01'", "Row filter. It throws away rows before any grouping happens, so the groups are built from what survives. Cheapest filter in the query."],
    ["COUNT(*) FILTER (WHERE status = 'returned')", "A conditional aggregate: count only the rows inside this group that match. It lets you put two different populations side by side in one row - total next to returns - without a second query."],
    ["GROUP BY city", "One row per city. Everything above is now computed per bucket."],
    ["HAVING SUM(amount) > 100000", "Group filter. It drops whole cities after their totals exist. Putting this condition in WHERE would be rejected, because no single row has a SUM."],
    ["ORDER BY revenue DESC", "Runs after SELECT, so the alias works here."],
    ["Rule of thumb", "Filtering a row - WHERE. Filtering a group by something you had to calculate - HAVING. Filtering a group by a plain column like city - WHERE, because it is cheaper and gives the same answer."]
  ]
},
p1u6: {
  atWork: "Customer lists with zeros in them are a weekly request: everyone who signed up, including the ones who never bought. Get the LEFT JOIN wrong and the people you most wanted to see - the inactive ones - are the exact rows that vanish. Nobody notices, because the report still looks reasonable.",
  lineByLine: [
    ["FROM customers c", "The left table. Every row here must survive, because the question is about all customers."],
    ["LEFT JOIN orders o", "Keep all of customers; attach orders where they exist and NULLs where they do not."],
    ["ON o.customer_id = c.customer_id", "The matching rule. If this key is not unique in orders, one customer becomes several rows - that is fan-out, and the next lesson is about it."],
    ["AND o.status = 'paid'", "This is the important line. A condition on the right table belongs in ON. In ON, it decides which orders are allowed to attach; in WHERE, it is applied after the join and deletes the NULL rows, silently turning your LEFT JOIN into an INNER JOIN."],
    ["COUNT(o.order_id) AS orders", "COUNT of a column, deliberately. A customer with no orders has NULL here and so counts zero. COUNT(*) would count the placeholder row and return one."],
    ["COALESCE(SUM(o.amount), 0) AS spend", "SUM over nothing is NULL, not zero. COALESCE makes it a zero so the column sorts and totals properly - and so the reader is not left wondering what a blank means."]
  ]
},
p1u7: {
  atWork: "This is the error that gets analysts in trouble, because it does not look like an error. Revenue comes out 40% high, the chart looks fine, and nobody catches it until finance compares it to their own figure. Then your numbers are the ones under suspicion for a quarter. Ten seconds of counting rows prevents it.",
  lineByLine: [
    ["SELECT SUM(o.amount) FROM orders o JOIN order_items i", "The broken version. One order with three items becomes three rows, and the order's amount is summed three times. The query is valid, fast, and wrong."],
    ["WITH items AS (...)", "The fix starts by deciding the grain you want: one row per order. A CTE is where you make that happen before anything joins."],
    ["SELECT order_id, SUM(qty) AS items GROUP BY order_id", "This collapses the item rows down to one row per order. Now both sides of the join agree on what a row means."],
    ["LEFT JOIN items i USING (order_id)", "One-to-one now, so nothing multiplies. LEFT keeps orders that somehow have no items, which is itself worth seeing."],
    ["SUM(o.amount) AS revenue, SUM(i.items) AS items", "Two correct totals from one query, because the grain was fixed before the join rather than patched afterwards."],
    ["The check to run every time", "COUNT(*) before the join, COUNT(*) after. If the number grew and you did not expect it to, stop and find out which key is not unique. Never fix a fan-out with SELECT DISTINCT - that hides the multiplication instead of removing it."]
  ]
},
p1u8: {
  atWork: "Real analyst queries are four or five of these steps stacked up, and they get read by other people - a reviewer, your future self, the person who inherits the report. CTEs are how a query stays readable at that length. A single query with three nested subqueries does the same work and costs an hour every time someone has to touch it.",
  lineByLine: [
    ["WITH paid AS (SELECT * FROM orders WHERE status = 'paid')", "Step one, named. The name is documentation: anyone reading knows the rest of the query only deals with paid orders."],
    ["per_customer AS (SELECT customer_id, SUM(amount) ... GROUP BY customer_id)", "Step two changes the grain from one row per order to one row per customer. Naming the step means naming the grain."],
    ["ranked AS (SELECT *, ROW_NUMBER() OVER (ORDER BY spend DESC) AS rn)", "Step three numbers the rows. The window needs its own step because you cannot filter on a window function in the same SELECT that creates it."],
    ["SELECT * FROM ranked WHERE rn <= 10", "Step four filters on rn. This is the whole reason for the extra CTE, and it is the standard shape for every 'top N' question you will be asked."],
    ["Read it backwards", "To understand any query like this, start at the final SELECT and walk up. Each CTE is one sentence: filter, then regroup, then rank, then cut."],
    ["When not to use one", "If a CTE is used once and is two lines long, it may be adding a layer for nothing. Readability is the goal, not CTE count."]
  ]
},
p1u9: {
  atWork: "Percent of total, running total, rank within group, change versus last month. Those four requests are most of the second half of an analyst's SQL life, and all four are windows. This is also the clearest signal in a technical screen: a fresher who writes a correct OVER clause without hesitating reads as someone who has actually used SQL.",
  lineByLine: [
    ["SELECT order_date, city, amount,", "Notice what is missing: no GROUP BY anywhere. Every original row is still here. Windows add columns, they do not collapse rows."],
    ["SUM(amount) OVER (PARTITION BY city) AS city_total", "For each row, the total of its own city, repeated down the city's rows. This is the column you divide by to get a share."],
    ["100.0 * amount / SUM(amount) OVER ()", "An empty OVER() means the window is the whole result set, so this is percent of everything. The 100.0 forces decimal maths - with 100 you can get integer division and a column full of zeros."],
    ["SUM(amount) OVER (ORDER BY order_date) AS running_total", "Adding ORDER BY inside OVER turns the same SUM into a running total: each row sees itself and everything before it. One keyword, completely different meaning."],
    ["amount - LAG(amount) OVER (ORDER BY order_date)", "LAG reaches back to the previous row's value, so this is change versus the previous order. The first row has no previous row, so it is NULL - handle that before someone asks about the blank."],
    ["DENSE_RANK() OVER (PARTITION BY city ORDER BY amount DESC)", "Ranks within each city, restarting at 1 per city. DENSE_RANK gives ties the same rank and does not skip the next number; RANK skips; ROW_NUMBER breaks ties arbitrarily. Interviewers ask for exactly this distinction."]
  ]
},
p1u10: {
  atWork: "Real data has holes in it. A rate divides by a count that is sometimes zero, a region is sometimes missing, a status is sometimes NULL. The job is not to make the holes disappear; it is to decide what they mean and write that decision down where the next person can see it.",
  lineByLine: [
    ["SUM(CASE WHEN status='returned' THEN 1 ELSE 0 END)", "The portable way to count a subset: turn a condition into 1s and 0s and add them up. Works everywhere, unlike FILTER."],
    ["100.0 * SUM(...) / NULLIF(COUNT(*), 0)", "NULLIF turns a zero denominator into NULL, so instead of crashing the division returns 'unknown'. A blank is honest; a crashed report at 9am is not."],
    ["ROUND(..., 1) AS return_pct", "One decimal, because a return rate quoted to six places tells the reader you did not think about it."],
    ["COALESCE(region, 'unknown') AS region_clean", "Takes the first value that is not NULL. The important part is that 'unknown' is visible in the output, instead of a blank the reader has to interpret."],
    ["GROUP BY city, region", "NULLs group together as one bucket. So a 'missing region' row appears on its own - which is useful, and surprising the first time."],
    ["What NULL is not", "It is not zero and not an empty string. NULL = NULL is not true, so comparing to it needs IS NULL. Any arithmetic touching a NULL gives NULL, which is how one missing value can empty out a whole calculated column."]
  ]
},
p1u11: {
  atWork: "Every report has a date filter and most of them are slightly wrong. The usual symptom is a monthly total that is a little low, because the last day of the range was cut off. The second usual symptom is 'Pune' and 'pune ' showing as two cities. Both are five-minute fixes that make your numbers trustworthy.",
  lineByLine: [
    ["DATE_TRUNC('month', order_date)::date AS month", "Flattens every date in a month to the first of that month, which is what makes grouping by month possible. The cast to date drops the time part so the label reads cleanly."],
    ["INITCAP(TRIM(LOWER(city)))", "Read it inside out: lowercase everything, cut the stray spaces, then capitalise properly. After this, 'PUNE', ' pune' and 'Pune' are one city instead of three rows in your chart."],
    ["WHERE order_date >= DATE '2026-04-01'", "Inclusive start. No ambiguity."],
    ["AND order_date < DATE '2027-04-01'", "Exclusive end - the half-open range. This is the habit that saves you: BETWEEN on a timestamp column stops at midnight and silently drops almost a full day of the last date."],
    ["GROUP BY 1, 2", "Group by the first two SELECT columns by position. Convenient for expressions you would otherwise retype, and common in real code - though spelling them out is kinder to the next reader."],
    ["ORDER BY 1, 3 DESC", "Month ascending, then biggest within each month. Sorting by position works the same way here."]
  ]
},
p1u12: {
  atWork: "Your first real task will probably be 'this number looks off, can you check it'. There is a routine for that, and it is not cleverness: count the rows, check the grain, look at the date range, look for NULLs, compare to a number someone already trusts. Analysts who follow a routine catch their own mistakes before the meeting. That reputation is worth more than any query.",
  lineByLine: [
    ["Count first", "COUNT(*) and COUNT(DISTINCT key). If they differ and you expected one row per key, you have found the problem already."],
    ["Check the grain out loud", "Say 'one row per ___'. If you cannot finish the sentence, you do not yet know what the table is, and no amount of SQL fixes that."],
    ["Check the edges of the date range", "MIN and MAX of the date column. Half-loaded recent data and a missing first week both show up here instantly."],
    ["Look for NULLs in anything you divide by or join on", "These are where quiet wrongness lives, and they take one query to find."],
    ["Tie out to a number someone already trusts", "Finance's revenue, last month's report, the figure in the deck. Matching an existing number is what makes people believe the new ones."],
    ["Write down what you assumed", "Two lines at the top of the query. It is the difference between a result someone can act on and a result someone has to re-derive."]
  ]
}
});

Object.assign(WALK, {
p2u1: {
  atWork: "Your dashboard will be opened on a phone, in a meeting, by someone with ninety seconds. That constraint decides everything else: one question per page, the answer in the top left, the detail below. Most fresher dashboards fail because they show everything the data has rather than the one thing the reader came for.",
  lineByLine: [
    ["Start from the question, not the data", "Write the sentence the reader wants answered - 'is revenue on track this month?' - and put the answer where their eye lands first."],
    ["One page, one question", "A page that answers three questions answers none of them clearly. Extra questions get extra pages."],
    ["Top left is the most valuable space you have", "Headline number plus how it compares. Everything else on the page exists to explain that number."],
    ["Filters are for the reader, not for you", "Three or four, named in their words - month, region, channel. A wall of slicers is a sign the layout never got decided."],
    ["Label it so it survives being screenshotted", "Title, the date it refreshed, and what the numbers exclude. Your chart will end up in a deck without you standing next to it."]
  ]
},
p2u2: {
  atWork: "Loading data is where most of the time actually goes, and it is also where the damage is done. Clean in Power Query and the cleaning repeats every refresh. Clean by hand in Excel first and you have signed up to do it again every single month, forever.",
  lineByLine: [
    ["Connect, do not copy", "Point at the source - a file folder, a database, an API. A pasted sheet is a snapshot that stops being true the moment it lands."],
    ["Promote headers, then set types explicitly", "Type inference is right until the day it is not. Setting the types yourself is what stops a refresh breaking because one new row had text in a number column."],
    ["Do the row and column trimming early", "Remove the rows and columns you do not need before anything expensive. Less data through every later step."],
    ["Unpivot wide data into long data", "Twelve month columns become two columns: month and value. Almost every chart and measure wants the long shape."],
    ["Keep the steps small and named", "The step list is your transformation script. Renaming steps is the cheapest documentation you will ever write."],
    ["Never reach for the mouse twice", "If you find yourself about to repeat a manual fix, that fix belongs in a step instead."]
  ]
},
p2u3: {
  atWork: "A star schema sounds academic until the first time a filter does nothing. Then you learn that the model is the thing that makes filters work, and no amount of DAX fixes a flat table with the same text repeated eighty thousand times.",
  lineByLine: [
    ["One fact table, the long one", "Events: orders, sessions, tickets. One row per thing that happened, with keys and numbers and nothing else."],
    ["Dimensions around it, the short ones", "Descriptions: customer, product, date, region. One row per thing that exists."],
    ["One-to-many, pointing from dimension to fact", "This is the direction filters flow. Pick a city in the dimension and the fact rows follow. That is all a filter is."],
    ["Never a date column without a date table", "Mark a real date table as the date table. Everything in time intelligence depends on it, and the errors you get without one are confusing enough to lose a day to."],
    ["Flat and wide is the tempting mistake", "One big table looks simpler and refuses to slice properly, duplicates every description, and gets slow. The model is worth the half hour."]
  ]
},
p2u4: {
  atWork: "You will write perhaps eight measures that get used constantly, and spend your DAX time on about four that are genuinely hard. Base measures that are clean and named well are what make the hard ones possible, because every complicated measure is built out of simple ones.",
  lineByLine: [
    ["Total Sales = SUM(Sales[amount])", "The base measure. Write it once, reference it everywhere. If the definition of revenue ever changes you edit one line, not forty visuals."],
    ["A measure is not a column", "A column is calculated once per row, at refresh, and stored. A measure is calculated per cell, when you look at it. Choosing wrong makes a file bloated or a number stubborn."],
    ["DIVIDE(a, b)", "Use it instead of the slash. It returns blank on divide by zero instead of an error, which is what you want in a visual someone else is looking at."],
    ["Name it the way the reader speaks", "'Revenue', not 'Sum of amount2'. Measure names show up as column headers in front of your audience."],
    ["Format it once, in the measure", "Currency, decimals, thousands. Set it on the measure and every visual inherits it, instead of you formatting the same number in six places."]
  ]
},
p2u5: {
  atWork: "The question 'why is this cell showing that number?' is a daily one, and the answer is always about context. People who can say which filters a cell carries fix DAX bugs in minutes. People who cannot try random CALCULATE variations until something looks plausible.",
  lineByLine: [
    ["A visual is a grid of cells", "Each cell is a little bundle of filters: this row's city, this column's month, plus whatever the slicers and the page say."],
    ["The measure runs once per cell", "Same formula, different filters, different answer. This single sentence explains almost every 'wrong' number in a matrix."],
    ["Row context is different", "Row context is 'I am on a row and can see its columns' - what a calculated column has. Filter context is 'these are the rows I am allowed to see'."],
    ["A calculated column cannot see the slicer", "It was computed at refresh, long before anyone opened the report. If a number must react to a slicer it has to be a measure."],
    ["Debug by putting the raw columns next to the measure", "A table visual with the keys, the columns and the measure side by side shows you the context directly instead of making you reason about it."]
  ]
},
p2u6: {
  atWork: "Percent of total, same period last year, share within category - every one of these is CALCULATE changing what a cell can see. It is the hinge the whole language turns on, and it is the thing an interviewer probes to find out whether you understand DAX or have been copying it.",
  lineByLine: [
    ["CALCULATE( [Total Sales], ... )", "Read it as: run this measure, but in a context I am about to modify. The first argument is the what, everything after is the where."],
    ["CALCULATE( [Total Sales], Sales[status] = \"paid\" )", "Adds a filter. The cell's own filters still apply, with this one on top."],
    ["CALCULATE( [Total Sales], ALL(Dim[city]) )", "Removes the city filter, so every cell shows the all-city total. Put it under a per-city measure and you have the denominator for a share."],
    ["DIVIDE( [Total Sales], CALCULATE([Total Sales], ALL(Dim[city])) )", "Percent of total in one line: this cell over the whole, where ALL defines 'the whole'. Change ALL to ALLEXCEPT and 'the whole' becomes the category instead."],
    ["ALLEXCEPT( Table, Table[keep] )", "Clears every filter except the ones you name. This is how 'share within the current category' works - and why the two measures look nearly identical and answer different questions."],
    ["How to check it", "Drop the measure into a matrix next to the base measure. The denominators should repeat down the rows. If they vary, the filter you thought you removed is still there."]
  ]
},
p2u7: {
  atWork: "Half of every real dashboard is a comparison to the past: versus last month, versus last year, year to date, rolling twelve. Time intelligence is a small set of functions you will use constantly - and it all collapses the moment the date table is wrong, which is why that comes first.",
  lineByLine: [
    ["A proper date table, marked as one", "Continuous dates, no gaps, covering every year in the data. Mark it as the date table. Nothing below works reliably without this."],
    ["CALCULATE([Total Sales], SAMEPERIODLASTYEAR(Dates[date]))", "Shifts the current cell's date filter back one year and runs the measure there. The cell does the rest."],
    ["TOTALYTD([Total Sales], Dates[date])", "Year to date through the current cell's date. Add a fiscal year end if your company's year does not start in January - a common and quiet source of wrong numbers in India."],
    ["DATESINPERIOD for a rolling window", "Last 12 months counted from the current cell, which is different from year to date and gets confused with it regularly."],
    ["Guard the incomplete period", "The current month is always partial, so a year-on-year comparison looks like a crash. Blank it out or label it, or someone will escalate the dip."]
  ]
},
p2u8: {
  atWork: "A chart is a sentence. Picking the wrong chart is a grammar mistake: the reader has to work to decode it, and some of them stop. Most of the skill here is a short set of defaults you stop re-deciding - and the restraint to leave things out.",
  lineByLine: [
    ["Change over time - line", "Time on the horizontal axis, always. A bar chart of twelve months makes the reader do the trend themselves."],
    ["Comparing categories - horizontal bar, sorted", "Sorted by value, not alphabetically. Long labels read properly horizontally, and nobody has to tilt their head."],
    ["One important number - a big number", "If the answer is 'revenue is 4.2 crore, up 8%', write that. A gauge is a chart that uses a lot of space to say one thing badly."],
    ["Parts of a whole - stacked bar, not a pie", "People compare lengths well and angles badly. Two or three slices is the most a pie can honestly carry."],
    ["Colour means something or it means nothing", "One accent for the series that matters, grey for context. Colouring every bar differently tells the reader that nothing is more important than anything else."],
    ["Label the axis and name the units", "Crore, lakh, percent. An unlabelled axis is where trust goes to die."]
  ]
},
p2u9: {
  atWork: "A dashboard that works is one somebody opens next week without you reminding them. Getting there is about reliability and framing far more than visuals: it refreshes, the numbers tie out to a figure they already trust, and the page says what it excludes.",
  lineByLine: [
    ["Name the audience and the decision", "'Ops leads, deciding where to add delivery capacity.' Write it at the top. It settles arguments about what belongs on the page."],
    ["Headline, then breakdown, then detail", "Top left is the answer, the middle explains it, the bottom is for the one person who will drill in."],
    ["Tie out before you share", "Match one number to something they already believe. Credibility is a single reconciled figure, not a nicer colour palette."],
    ["Put the refresh time on the page", "Readers need to know how old the number is. This also saves you the 'is this live?' message."],
    ["Say what is excluded", "Cancelled orders, internal accounts, test data. Stating it once prevents a long thread later."],
    ["Then watch someone use it", "Say nothing for sixty seconds and see where they hesitate. That hesitation is your redesign list, and it is more useful than any opinion you have about your own layout."]
  ]
},
p2u10: {
  atWork: "Freshers get judged on reporting hygiene more than on cleverness: did it refresh, is it documented, can someone else take it over. This is the unglamorous half of the job that decides whether you are trusted with bigger work.",
  lineByLine: [
    ["Document inside the file", "A hidden page with the source, the grain, the measures and the known gaps. Your handover note is the file itself."],
    ["Make the refresh boring", "Scheduled, with a known owner and a known failure email. A report that needs you present is not finished."],
    ["Version deliberately", "Date-stamped names and one current file. 'final_final_v3' is a story about process, and not a good one."],
    ["Check the numbers against the source after every structural change", "One query, every time. It catches the mistakes that come from edits you were sure were safe."],
    ["Write the summary yourself", "Three sentences: what moved, why, what you would do about it. This is the part people quote in meetings, and the part that gets you noticed."]
  ]
}
});

Object.assign(WALK, {
p3u1: {
  atWork: "Your environment is the thing nobody teaches and everybody fights. Half a day spent getting a clean setup, a notebook that opens, and a way to reach the database saves you a week of small frustrations later - and means a colleague can run your work without a debugging session.",
  lineByLine: [
    ["pip install pandas numpy", "The two that do the work. pandas is tables; numpy is the fast array maths underneath it."],
    ["matplotlib seaborn", "Charts. matplotlib is the engine and does everything; seaborn is a nicer front door for statistical plots."],
    ["jupyterlab", "The notebook. Analysis is iterative - run a cell, look, adjust - and a notebook matches that rhythm in a way a script does not."],
    ["openpyxl", "Lets pandas read and write .xlsx. You will need it on day one, because the business runs on Excel files."],
    ["sqlalchemy psycopg2-binary", "How Python talks to a real database. Querying straight from a notebook, rather than exporting CSVs by hand, is the habit worth forming early."],
    ["jupyter lab", "Starts the server and opens a browser tab. One more habit: a fresh virtual environment per project, so one upgrade cannot break every old piece of work you have."]
  ]
},
p3u2: {
  atWork: "Every analysis starts the same way, and the shape of the first five minutes barely changes between jobs: load it, see how big it is, see what the types are, see what is missing. Analysts who skip this step find out about the problem later, in front of someone.",
  lineByLine: [
    ["import pandas as pd", "The universal alias. Use it - every snippet, every answer on the internet, every colleague's code assumes it."],
    ["pd.read_csv(\"orders.csv\", parse_dates=[\"order_date\"])", "Without parse_dates your dates arrive as text, and sorting them puts October before September. Fix it on the way in, not later."],
    ["df.shape", "Rows and columns, instantly. This is also your before-and-after check for every join and filter you are about to do."],
    ["df.info()", "Types and non-null counts in one view. If a money column says 'object' the file has commas or currency symbols in it and nothing numeric will work until you clean it."],
    ["df.isna().sum()", "Missing values per column. Read this before you build anything, because this is where the wrong averages come from."],
    ["df[(df[\"amount\"] > 500) & (df[\"city\"] == \"Pune\")]", "Two conditions need & and the brackets around each one. Python's `and` does not work element-wise here, and dropping the brackets raises an error that does not explain itself."],
    ["df[df[\"city\"].isin([\"Pune\", \"Goa\"])]", "The clean way to say 'any of these'. Chaining == with | works and gets unreadable fast."]
  ]
},
p3u3: {
  atWork: "This is pandas doing what SQL does, and you will go back and forth between the two all day. The mental trick is to recognise which one you need: collapse the rows, or keep the rows and add a column. Everything else is syntax.",
  lineByLine: [
    ["df.groupby(\"city\").agg(", "Same idea as GROUP BY. One row per city comes out the other side."],
    ["orders = (\"order_id\", \"count\")", "Named aggregation: the output column name on the left, the source column and function on the right. Far more readable than the older dictionary style, and it names the columns for you."],
    ["customers = (\"customer_id\", \"nunique\")", "nunique is COUNT(DISTINCT). Counting people rather than rows, which is nearly always the more interesting number."],
    [".reset_index()", "After groupby, city is the index, not a column. reset_index turns it back into one - skip it and your next merge or plot behaves strangely."],
    ["df.groupby(\"city\")[\"amount\"].transform(\"sum\")", "This is the window function. Same total per city, but broadcast back onto every original row, so nothing collapses."],
    ["df[\"share\"] = df[\"amount\"] / df[\"city_total\"]", "Which is why you wanted transform: each row's share of its own city. With agg you would have had to group, then merge back - three lines instead of one."]
  ]
},
p3u4: {
  atWork: "A merge in pandas fans out exactly the same way a SQL join does, except there is no database to complain and the dataframe just gets quietly longer. The two arguments in this example are the whole defence, and almost nobody uses them. Using them marks you out.",
  lineByLine: [
    ["before = len(orders)", "Record the row count first. This one line is the entire bug-detection system."],
    ["orders.merge(customers, on=\"customer_id\", how=\"left\")", "how=\"left\" is LEFT JOIN: keep every order, attach the customer where there is one."],
    ["validate=\"many_to_one\"", "The line to remember. It asserts that each order matches at most one customer, and raises an error the moment that is false. Without it a duplicated key silently multiplies your rows and your revenue."],
    ["indicator=True", "Adds a _merge column saying where each row came from: both sides, or left only."],
    ["print(before, \"->\", len(out))", "The before and after. If they differ on a left join with many_to_one, something is wrong - and now you know in one second rather than after the meeting."],
    ["out[\"_merge\"].value_counts()", "Counts the unmatched rows. A pile of left_only means your key is broken - type mismatch, stray whitespace, different case - and that is a data problem, not a code problem."]
  ]
},
p3u5: {
  atWork: "Cleaning is most of the job and it is the part that is never in a course. The important discipline is that cleaning lives in code, not in your memory: when the file arrives again next month, you rerun it. Any fix you made by hand is a fix you have to make forever.",
  lineByLine: [
    ["df.columns.str.strip().str.lower().str.replace(\" \", \"_\")", "Normalises the headers first, before anything references them. 'Order Date ' and 'order_date' being the same column is worth the one line."],
    ["df[\"city\"].str.strip().str.title()", "Cleans the values, not the header. Without it, three spellings of one city become three bars in your chart."],
    ["pd.to_numeric(... .str.replace(\",\", \"\"), errors=\"coerce\")", "Indian-format numbers arrive as '1,20,000' - text. Strip the commas, then convert. errors=\"coerce\" turns anything still unconvertible into NaN instead of crashing."],
    ["pd.to_datetime(..., dayfirst=True, errors=\"coerce\")", "dayfirst matters enormously: 03/04/2026 is April in India and March in the US. Get this wrong and your monthly numbers are wrong in a way that looks completely normal."],
    ["df.duplicated(subset=[\"order_id\"]).sum()", "Count the duplicates before removing them. The count is a fact about the source worth reporting, not just a step."],
    ["df.sort_values(\"updated_at\").drop_duplicates(\"order_id\", keep=\"last\")", "Sort, then keep the last. That is how you deliberately keep the newest version of each record, rather than whichever row happened to be first in the file."],
    ["print(f\"dropped {dupes} ...\")", "Log what the clean-up did. When a number moves next month, this line tells you whether the data changed or your code did."]
  ]
},
p3u6: {
  atWork: "A chart in a notebook is for you; a chart in a deck is an argument. The difference is mostly the title. Analysts who write a finding in the title get asked for their opinion; analysts who title it 'Revenue by Month' get asked for more charts.",
  lineByLine: [
    ["df.groupby(df.order_date.dt.to_period(\"M\"))[\"amount\"].sum()", ".dt.to_period(\"M\") buckets timestamps into months. Grouping on a raw timestamp gives you one point per second, which plots as noise."],
    ["monthly.plot(kind=\"line\", marker=\"o\")", "Time goes on a line, always. The markers show where the actual data points are, so nobody reads interpolation as measurement."],
    ["ax.set_title(\"Revenue fell 15% in October\")", "The single highest-value line here. State the finding; let the chart be the evidence. 'Revenue by month' makes the reader do your job."],
    ["ax.set_ylabel(\"Revenue (INR)\")", "Units, named. An unlabelled axis invites the wrong interpretation, and you will not be there to correct it."],
    ["ax.spines[[\"top\", \"right\"]].set_visible(False)", "Removes the box. Small thing, but it is the difference between a default chart and one that looks considered."],
    ["plt.tight_layout(); plt.savefig(..., dpi=150)", "tight_layout stops labels being cut off; dpi=150 keeps it sharp in a slide. Charts that look blurry in a deck get quietly ignored."]
  ]
},
p3u7: {
  atWork: "Someone will ask for 'the average'. Your job is usually to give them the median and explain why, in one sentence, without making it a statistics lecture. Order values, session lengths, ticket resolution times - all skewed, every time.",
  lineByLine: [
    ["df[\"amount\"].describe()", "Count, mean, standard deviation and the quartiles in one line. Always your first look at a numeric column."],
    ["df[\"amount\"].median()", "The middle value. Compare it to the mean: if they are far apart, the mean is being dragged by a tail and should not be the headline."],
    ["df[\"amount\"].quantile(0.9)", "The 90th percentile - what a heavy customer looks like. Far more useful than the maximum, which is usually one outlier or a data error."],
    ["df[\"amount\"].skew()", "A number for the asymmetry. Above 1 means a long right tail, which is your cue to report the median and show the spread."],
    ["What to actually report", "Median, the 25th to 75th range, and the count. Three numbers, no false precision, and a reader who cannot be misled by one whale."],
    ["The sentence to have ready", "'Half of orders are under X; the average is pulled up by a small number of very large ones.' That is the whole explanation, and it ends the discussion."]
  ]
},
p3u8: {
  atWork: "Correlation turns up in every analysis and gets over-claimed in most of them. The job is not to avoid saying anything - it is to say what the data supports and name the alternative explanation before someone else does. That habit reads as seniority.",
  lineByLine: [
    ["Plot it before you trust the number", "A correlation of 0.8 can be one outlier, or a curve, or two separate groups. One scatter plot answers all three questions."],
    ["Check for the obvious third thing", "Ice cream and drownings move together because of summer. In business data the hidden variable is usually a season, a campaign, or the size of the customer."],
    ["Ask which direction it would even run", "Did the discount cause the purchase, or do people who were going to buy use the discount? If you cannot tell, say so."],
    ["Beware comparing groups that chose themselves", "App users versus web users differ in a dozen ways before the app does anything. A difference between them is not an effect of it."],
    ["How to phrase it", "'X and Y move together; I cannot separate it from Z with this data. A test would settle it.' That sentence is honest and still useful, which is the goal."]
  ]
},
p3u9: {
  atWork: "You are unlikely to design the company's testing framework as a fresher. You are quite likely to be asked whether a difference is real. Knowing what a p-value does and does not say - and being willing to say 'not yet' - is the whole skill.",
  lineByLine: [
    ["from scipy import stats", "scipy has the tests. You rarely need more than two or three of them in analyst work."],
    ["conv_a, n_a = 400, 10000", "400 conversions out of 10,000 users: a 4% rate. Keeping conversions and traffic as separate numbers is what lets the test see the sample size."],
    ["stats.chi2_contingency([[conv_a, n_a - conv_a], [conv_b, n_b - conv_b]])", "The table is converted and not-converted for each group. A chi-square test on that table asks whether the split is unusual enough to notice."],
    ["[:2]", "The function returns four things; you want the statistic and the p-value. The rest is detail you will not use."],
    ["print(f\"p = {p:.3f}\")", "p = 0.09. Above 0.05, so the usual conclusion is 'cannot call it'."],
    ["What p is not", "It is not the chance the variant is better. It is: if there were no real difference, how often would you see a gap this big by luck. 9% of the time - often enough that shipping on it is a coin flip you are calling a decision."]
  ]
},
p3u10: {
  atWork: "The deliverable from a test is not a p-value, it is a recommendation with a date on it. 'Hold, decide on the 24th' is a usable answer. 'p = 0.09' is a fact that leaves the decision exactly where it was.",
  lineByLine: [
    ["Control 4.0% [3.6, 4.4]", "The rate and its interval. The interval is the honest part - it says how precisely you know the rate at this sample size."],
    ["Variant 4.6% [4.2, 5.0]", "Higher, and the intervals overlap at 4.2 to 4.4. Overlap is the visual version of 'not yet distinguishable'."],
    ["p = 0.09", "Consistent with the overlap. One number, no interpretation attached - the interpretation is your job, in the next line."],
    ["The intervals overlap, so we cannot call it yet", "Said in plain words, so a non-technical reader reaches the same conclusion you did without needing the statistics."],
    ["At the current traffic we reach the planned sample on the 24th", "This is what turns a null result into a plan. The sample size was decided in advance, which is what makes the eventual answer trustworthy."],
    ["Recommendation: hold, decide on the 24th", "A recommendation, a date, and a reason not to peek again before then. Stopping a test the moment it looks good is how organisations ship changes that do nothing."]
  ]
},
p3u11: {
  atWork: "You will be handed requests as vague as 'pull the numbers for the meeting'. The analysts who get the reputation for being easy to work with are the ones who send back a restatement before writing any code. It takes two minutes and prevents a rebuild.",
  lineByLine: [
    ["Weak: write sql for top customers", "Top by what - revenue, orders, margin? Over what period? Including returns? Four unknowns, so whatever you write has a one-in-four chance of being what was wanted."],
    ["Postgres.", "Name the dialect. Window syntax, date functions and string functions differ, and the right answer in one dialect is an error in another."],
    ["orders(order_id pk, customer_id, order_date, amount, status...)", "The schema, with the key marked. This is what lets anyone - a colleague or an AI - write a query that runs the first time."],
    ["- one row per order.", "The grain, stated explicitly. The single most useful line in the whole brief, and the one most often left out."],
    ["Top 5 customers by paid revenue in FY26 (Apr 2025-Mar 2026)", "The metric, the ranking, the window. Spelling out that FY26 starts in April removes an assumption that would otherwise be wrong half the time."],
    ["Exclude returned and cancelled.", "The exclusions. Say them, and your number matches finance's number - which is the thing people actually judge you on."]
  ]
}
});

Object.assign(WALK, {
p4u1: {
  atWork: "A portfolio is not for your satisfaction, it is a shortcut through a stranger's doubt. The recruiter reading it has ninety seconds and one question: can this person be given work. Three projects of different shapes answer it; ten dashboards answer it once.",
  lineByLine: [
    ["One pipeline project", "Raw, messy source to clean output, in code, re-runnable. This is the one that proves you can be trusted with real data rather than a tidy teaching file."],
    ["One recommendation project", "One page that ends in a decision someone could act on. Almost no fresher portfolio has this, which is exactly why it works."],
    ["One dashboard with a real user", "Someone outside your own household who opened it more than once. Name them in the write-up - 'the placement cell used it weekly' - because a named user is evidence."],
    ["Unusual data beats clean data", "A scraped, public or personally collected dataset starts a conversation. The same Kaggle file the other 400 applicants used starts nothing."],
    ["Write the README for a skimmer", "The question, the finding, the method, the caveat, in that order, in five lines. Most people never scroll; make the top of the page do the work."]
  ]
},
p4u2: {
  atWork: "The pipeline project is where you prove you are safe to hand data to. What gets judged is not the chart at the end - it is whether someone else can clone it, run it, and get the same numbers. The data-quality log is the part interviewers linger on, because it shows judgement rather than syntax.",
  lineByLine: [
    ["Found: 2,431 of 10,000 rows share an order_id", "A number, not an adjective. 'Some duplicates' is a complaint; this is a finding."],
    ["Cause: the export runs twice daily and overlaps", "You went and found out why. This is the sentence that separates an analyst from a person running code."],
    ["Did: kept the row with the latest updated_at", "The decision, stated plainly, so a reader can disagree with it. A decision nobody can see cannot be reviewed - and will be blamed later."],
    ["Did not: did not merge amounts - identical in 2,398 cases", "What you deliberately left alone, and the evidence that it was safe to. Restraint, with a number behind it."],
    ["Left: 33 rows where amounts differ, flagged for review (0.4% of revenue)", "The honest remainder, sized. Quantifying what is still wrong is what makes the rest believable."],
    ["Why this log is the project", "Anyone can write a clean notebook on clean data. This log is proof you met reality and handled it, and it is the thing an interviewer reads first."]
  ]
},
p4u3: {
  atWork: "Findings get nodded at; recommendations get argued about, and only one of those means someone took your work seriously. This five-line structure is the format most senior analysts converge on, and you can adopt it before you have the seniority.",
  lineByLine: [
    ["QUESTION - Which segment is driving the drop in repeat orders?", "One sentence, and specific enough to be answerable. If you cannot write it this tightly, the analysis is not scoped yet."],
    ["METHOD - cohort retention by signup month, returns excluded", "Short, but it names the grain and the exclusions. A reader can replicate it or challenge it, which is the point."],
    ["FINDING - October discount customers retain at 23% against 41% organic", "A comparison, not a number on its own. 23% means nothing without the 41% beside it."],
    ["They are 31% of new customers", "The size of the thing. Always answer 'how much of the business is this?' before someone asks - a real effect on 2% of customers is a footnote."],
    ["SO WHAT - stop measuring that campaign on signups", "The line almost nobody writes. It converts analysis into a decision, and it is what gets you invited back into the room."],
    ["UNSURE - only three months for the October cohort, one festival month inside it", "Naming your own weakness first is what makes the rest credible. It also stops a reviewer discovering it and discounting everything else."]
  ]
},
p4u4: {
  atWork: "A reviewer who asks 'how did you get this data?' has stopped skimming. That question is the whole purpose of an unusual project - not the modelling, not the chart. Data nobody else has is the cheapest way for a fresher to be interesting.",
  lineByLine: [
    ["Collect something yourself", "Public listings, a government portal, your own transactions, a scrape of prices over a few weeks. Tedious to gather, impossible to copy."],
    ["Pick a question somebody actually argues about", "Local rents, job postings, exam results, delivery times. If people have opinions about it, they will read your answer."],
    ["Let the mess be visible", "Real collected data is inconsistent, and showing how you handled that is more impressive than a tidy result. The handling is the skill."],
    ["Keep the scope small enough to finish", "One question, one dataset, one page. An ambitious unfinished project is worth less than a small finished one, every time."],
    ["Write down how long it took and what broke", "This is the detail interviewers remember, and the one nobody can invent on the spot."]
  ]
},
p4u5: {
  atWork: "A resume line is a claim someone will test in an interview. Lines that cannot be tested get skipped; lines with a number, a tool and a named outcome get asked about - and being asked about your own work is the easiest interview there is.",
  lineByLine: [
    ["Weak: Proficient in SQL and Power BI", "Unverifiable, so the reader learns nothing. Everyone writes it, including people who cannot write a join."],
    ["Wrote CTE and window-function queries...", "Names the specific skills. 'Window functions' is a claim a screen can check in ninety seconds, which is exactly why it carries weight."],
    ["...to find return rates by category across 50,000 orders", "The scale and the actual question. 50,000 rows is a real dataset; the category breakdown shows you were answering something, not practising syntax."],
    ["built the 4-page Power BI report", "A concrete artefact with a size. Not 'worked on dashboards'."],
    ["the placement cell used weekly for two months", "The line almost nobody writes: a named user and a duration. It turns a school exercise into something that was used, and it is the first thing a good interviewer picks up on."],
    ["How to build these lines", "Take each project and finish this sentence: I did WHAT, using WHICH tool, on HOW MUCH data, and WHO used it for HOW LONG. If the last clause is empty, go and find a user - that is the highest-return hour in your job hunt."]
  ]
},
p4u6: {
  atWork: "Recruiters search; they do not browse. Your profile is a search result before it is a document, which means the headline is doing most of the work and almost everyone wastes it on the word 'fresher'.",
  lineByLine: [
    ["Weak: Data Analyst Fresher, SQL, Excel, Power BI", "'Fresher' is a filter you volunteered to be caught by. The tools are right; the framing invites a skip."],
    ["Better: Data Analyst, SQL, Excel, Power BI, built a returns-analysis dashboard on 50,000 orders", "Same keywords, plus one piece of evidence. The evidence is what makes a recruiter open the profile instead of scrolling past."],
    ["Lead with the tools recruiters type", "SQL, Excel, Power BI, Python. They are typed into a search box, so they belong in the headline, not only in a skills section lower down."],
    ["With other experience: '2 years in retail store operations'", "Do not hide non-analyst experience. Domain knowledge is a genuine advantage and it explains the career move before anyone has to ask."],
    ["Keep the skills section reorderable", "Put the tools a particular posting names at the top before you apply. Two minutes per application, and it measurably changes who calls."],
    ["One link, above the fold", "A single portfolio link that opens to the write-up, not a folder of notebooks. Make the first click land on the finding."]
  ]
},
p4u7: {
  atWork: "Applying is a process with a measurable failure rate, not an act of hope. Run it weekly, track it, and read the rejection pattern - that pattern tells you precisely which skill to fix, which is information you cannot get any other way.",
  lineByLine: [
    ["15-20 applications a week", "Enough volume to produce a pattern, few enough that each one is tailored. Two hundred identical applications teach you nothing."],
    ["Skills section reordered per posting", "The cheapest tailoring there is, and it moves you past keyword filters that would otherwise drop you silently."],
    ["Off-campus aggregators and walk-ins first, boards second", "Fresher hiring happens in volume channels. Job boards are where you compete with everyone who has two years of experience."],
    ["LinkedIn filtered to the last 24 hours", "Early applications get read by a human. A week-old posting has four hundred applicants and a recruiter who has stopped scrolling."],
    ["Track: company, role, date, tools listed, outcome", "Five columns in a sheet. The 'tools listed' column quietly becomes your real curriculum after thirty rows."],
    ["Screening calls but no second round -> SQL", "The diagnostic. Getting calls means the resume works and the technical round does not, so study, do not rewrite. No calls at all is the opposite problem."]
  ]
},
p4u8: {
  atWork: "The SQL screen is not really testing syntax - the interviewer can see your syntax. It is testing whether you think out loud in a way they could work alongside. Candidates who narrate their reasoning pass rounds where their query had a bug in it.",
  lineByLine: [
    ["\"First I will check the grain - one row per order, I will assume.\"", "Opens with the question a senior analyst would ask. You have signalled seniority before writing a line of SQL."],
    ["\"I need revenue per customer, so I will aggregate before joining\"", "Names the fan-out risk and the plan to avoid it. This is the single most valuable sentence you can say in a SQL screen."],
    ["\"to avoid multiplying rows\"", "Says why, in plain words. The interviewer is now confident you understand the risk rather than having memorised a pattern."],
    ["\"I will use a CTE so this stays readable, then rank inside each city\"", "Explains a style choice in terms of the next reader. That is how colleagues talk about code."],
    ["\"Sanity check: 8 cities, so I expect 8 rows out.\"", "Predicting the output before running it. Interviewers remember this one, because most candidates run first and look at the result hopefully."],
    ["When you get stuck", "Say what you know and what you would check: 'I would look at whether order_id is unique here.' Silence reads as not knowing. A stated plan reads as working."]
  ]
},
p4u9: {
  atWork: "The case round has no clean answer, and candidates who look for one struggle. What is being graded is whether you can turn a vague business sentence into a structure, name what data you would need, and say what you would do with the answer.",
  lineByLine: [
    ["\"Is that against last month or the same month last year?\"", "Clarify before analysing. A 15% drop against a festival month is not the same event as a 15% drop against a normal one."],
    ["\"All regions or concentrated?\"", "Second clarifier: is this everywhere or somewhere. It splits the problem in half in one question."],
    ["\"I would split orders from average order value first.\"", "The decomposition. Revenue is orders times value, so one of the two moved - and that halves the search space immediately."],
    ["\"If orders held and AOV fell, it is discounting or mix.\"", "Shows you can read the branch you are about to take. You are reasoning, not listing possibilities."],
    ["\"Data: daily orders and AOV by region for 13 months, a campaign calendar, any site incidents.\"", "Names what you would need, including the non-data sources. Thirteen months, so you can compare like for like with last year."],
    ["\"First hypothesis: festival timing shifted out of the month.\"", "One testable hypothesis and the test for it. Better than five hypotheses with no way to tell them apart."],
    ["\"Caveat: two weeks of data is thin.\"", "End on the recommendation plus its limit. That combination is what a manager needs in order to act."]
  ]
},
p4u10: {
  atWork: "The behavioural round decides whether people want you in their team, and it is graded on specifics. 'I communicate well' is worth nothing; a story about explaining a wrong number to a manager is worth a lot. Your questions at the end are part of the assessment too.",
  lineByLine: [
    ["\"I use it to draft queries and speed up boilerplate\"", "Honest and current. Pretending you do not use AI reads as either dishonest or out of touch in 2026."],
    ["\"and I check the output - mostly join grain and silent type issues\"", "Names what you check and why those things specifically. This is the sentence that shows you understand where generated SQL fails."],
    ["\"because those fail quietly\"", "The reason. Loud failures get fixed by whoever runs the query; quiet ones end up in a report."],
    ["\"What it cannot do is know which question is worth asking\"", "Positions you above the tool rather than in competition with it. That is the answer a hiring manager is listening for."],
    ["\"or that the sales table double-counts returns after March\"", "A concrete, local, unguessable detail. It demonstrates the one thing a model genuinely cannot have: context about this company's data."],
    ["\"Who consumes these dashboards, and how do requests reach the team?\"", "Ask about the work, not the perks. This question says you are thinking about doing the job, and the answer tells you whether you want it."],
    ["\"What would I own in the first 90 days?\"", "The best closing question there is. It makes them picture you in the role, and their hesitation or clarity tells you a lot."]
  ]
},
p4u11: {
  atWork: "Your second job is priced on what you built in the first, not on what you studied before it. So treat year one as the real portfolio: own something end to end, make one process boring and reliable, and keep a written record of what moved because of you.",
  lineByLine: [
    ["A/B testing - 7% of postings, cheapest to learn", "Needs no new infrastructure, only judgement, and it attaches you to decisions rather than reports. Best return of anything on this list."],
    ["dbt - 9%, builds on the SQL you already write", "It is SQL plus version control and tests. The natural next step once your queries are things other people depend on."],
    ["Looker - 15%, fast after Power BI", "A second BI tool is quick once you have one, and it doubles the postings you match."],
    ["Snowflake - 12%, learn on the job", "Warehouse skills come free if your company runs one. Not worth paying for a course before then."],
    ["Data modeling - 15%, deepens Phase 2", "The least fashionable and the most durable. Modelling is what separates a report builder from someone trusted with the warehouse."],
    ["Overall median $87,200; Indian absolutes differ, the ordering holds", "Use the ordering, not the numbers. Which skills are scarce relative to demand is the transferable part - the salary figures are local."],
    ["What to do in month one of the job", "Write down who asks you for what, and which of those requests repeat. The repeating one is the thing to automate, and automating it is your first visible win."]
  ]
}
});
