/* highlight.js - tiny syntax colourer for the code blocks in lessons. */
const KW = {
  sql: /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|JOIN|LEFT|RIGHT|INNER|FULL|OUTER|CROSS|ON|AS|AND|OR|NOT|NULL|IS|IN|BETWEEN|LIKE|ILIKE|DISTINCT|WITH|CASE|WHEN|THEN|ELSE|END|OVER|PARTITION BY|UNION ALL|UNION|INTERVAL|DESC|ASC|FILTER|CURRENT_DATE)\b/gi,
  python: /\b(import|from|as|def|return|if|else|elif|for|in|while|print|True|False|None|lambda|with|try|except)\b/g,
  dax: /\b(VAR|RETURN|CALCULATE|SUM|SUMX|DIVIDE|ALL|ALLEXCEPT|FILTER|RELATED|IF|ISBLANK|BLANK|TOTALYTD|SAMEPERIODLASTYEAR|DATESINPERIOD|DISTINCTCOUNT|CALENDAR|ADDCOLUMNS|YEAR|MONTH|QUARTER|FORMAT|WEEKDAY|DATE|MAX|RIGHT|KEEPFILTERS|DATEADD)\b/g,
  bash: /\b(pip|install|git|add|commit|push|remote|init|jupyter|lab)\b/g
};
const FN = /\b(COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|NULLIF|DATE_TRUNC|EXTRACT|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|CONCAT|SUBSTRING|TRIM|REPLACE|LOWER|UPPER|SPLIT_PART|generate_series|XLOOKUP|INDEX|MATCH|SUMIFS|COUNTIFS|IFERROR|read_csv|groupby|merge|agg|transform|pivot_table|to_datetime|to_numeric|drop_duplicates|duplicated|isna|describe|info|head|nunique|value_counts|reset_index|concat|savefig|plot)\b/g;

export function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
export function highlight(src, lang) {
  let h = esc(src);
  h = h.replace(/(--[^\n]*|#[^\n]*)/g, '<span class="c">$1</span>');
  h = h.replace(/('[^']*')/g, '<span class="s">$1</span>');
  h = h.replace(/(&quot;[^&]*?&quot;)/g, '<span class="s">$1</span>');
  if (KW[lang]) h = h.replace(KW[lang], (m) => '<span class="k">' + m + "</span>");
  h = h.replace(FN, (m) => '<span class="f">' + m + "</span>");
  h = h.replace(/\b(\d[\d,.]*)\b/g, '<span class="n">$1</span>');
  return h;
}
/** loose comparison so "select *  from orders;" matches the model answer */
export function normalise(s) {
  return String(s || "").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ")
    .replace(/\s*([(),;])\s*/g, "$1").replace(/;+$/, "").trim();
}
