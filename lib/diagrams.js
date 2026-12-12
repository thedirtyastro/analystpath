/* diagrams.js - 33 hand-drawn SVG teaching diagrams.
   Every colour is a CSS custom property, so the whole set follows the theme. */

const A='var(--acc)', V='var(--vio)', M='var(--amb)', C='var(--cy)', R='var(--red)',
      T='var(--txt)', MU='var(--mut)', DM='var(--dim)', LN='var(--line)', SF='var(--surf2)', BG='var(--bg2)';

function svg(w,h,inner,extra){
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--body)" ${extra||''}>
  <defs><style>
    .lb{font-size:13px;fill:${T};font-weight:600}
    .sm{font-size:11px;fill:${MU}}
    .xs{font-size:10px;fill:${DM}}
    .mo{font-family:var(--mono);font-size:12px;fill:${T}}
    .mos{font-family:var(--mono);font-size:10.5px;fill:${MU}}
    .ttl{font-size:12px;fill:${MU};font-weight:700;letter-spacing:.08em}
  </style></defs>${inner}</svg>`;
}
function box(x,y,w,h,label,o){
  o=o||{}; const st=o.stroke||LN, fl=o.fill||SF, r=o.r===undefined?10:o.r;
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fl}" stroke="${st}" stroke-width="${o.sw||1.5}" ${o.dash?`stroke-dasharray="5 4"`:''}/>`;
  if(label!==undefined&&label!==null){
    const lines=String(label).split('\n'), cy=y+h/2-((lines.length-1)*8);
    lines.forEach((L,i)=>{ s+=`<text x="${x+w/2}" y="${cy+i*16+5}" text-anchor="middle" class="${o.cls||'lb'}" ${o.lc?`fill="${o.lc}"`:''}>${esc(L)}</text>`; });
  }
  return s;
}
function ar(x1,y1,x2,y2,col,dash){
  col=col||MU; const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1, ux=dx/L, uy=dy/L, hx=x2-ux*9, hy=y2-uy*9, px=-uy, py=ux;
  return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" stroke="${col}" stroke-width="1.8" ${dash?'stroke-dasharray="4 4"':''}/>
  <polygon points="${x2},${y2} ${hx+px*4.5},${hy+py*4.5} ${hx-px*4.5},${hy-py*4.5}" fill="${col}"/>`;
}
function txt(x,y,s,cls,anchor,col){return `<text x="${x}" y="${y}" class="${cls||'sm'}" text-anchor="${anchor||'start'}" ${col?`fill="${col}"`:''}>${esc(s)}</text>`;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function pill(x,y,w,h,label,col){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${col}" opacity=".16"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="none" stroke="${col}" stroke-width="1.4"/>
  <text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" class="lb" fill="${col}">${esc(label)}</text>`;
}
/* mini data table drawn as svg */
function dtab(x,y,cols,rows,o){
  o=o||{}; const cw=o.cw||[], ch=o.ch||22, hdr=o.hdr!==false;
  const widths=cols.map((c,i)=>cw[i]||o.w||70);
  const W=widths.reduce((a,b)=>a+b,0), H=ch*(rows.length+(hdr?1:0));
  let s=`<g>`;
  s+=`<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="7" fill="${BG}" stroke="${LN}" stroke-width="1.4"/>`;
  if(hdr){ s+=`<rect x="${x}" y="${y}" width="${W}" height="${ch}" rx="7" fill="${SF}"/>
  <rect x="${x}" y="${y+ch-7}" width="${W}" height="7" fill="${SF}"/>`; }
  let cx=x;
  widths.forEach((w,i)=>{
    if(hdr) s+=`<text x="${cx+8}" y="${y+ch-7}" class="xs" font-weight="700">${esc(cols[i])}</text>`;
    if(i>0) s+=`<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y+H}" stroke="${LN}" stroke-width="1"/>`;
    cx+=w;
  });
  rows.forEach((r,ri)=>{
    const ry=y+(ri+(hdr?1:0))*ch;
    if(o.hi&&o.hi.includes(ri)) s+=`<rect x="${x+1}" y="${ry}" width="${W-2}" height="${ch}" fill="${o.hiCol||A}" opacity=".13"/>`;
    s+=`<line x1="${x}" y1="${ry}" x2="${x+W}" y2="${ry}" stroke="${LN}" stroke-width="1"/>`;
    let cx2=x;
    r.forEach((cell,ci)=>{ s+=`<text x="${cx2+8}" y="${ry+ch-7}" class="mos">${esc(cell)}</text>`; cx2+=widths[ci]; });
  });
  if(o.cap) s+=txt(x,y-8,o.cap,'xs');
  return s+`</g>`;
}

const V_={};

/* 1. how a query actually runs */
V_.queryOrder=function(){
  const steps=[['FROM','pick the tables'],['JOIN','glue rows together'],['WHERE','throw away rows'],
  ['GROUP BY','make buckets'],['HAVING','throw away buckets'],['SELECT','choose columns'],['ORDER BY','sort'],['LIMIT','cut the list']];
  let s=txt(10,18,'YOU WRITE IT LIKE THIS','ttl');
  s+=`<text x="10" y="42" class="mo" font-size="13">SELECT  …  FROM  …  WHERE  …  GROUP BY  …  HAVING  …  ORDER BY  …  LIMIT …</text>`;
  s+=txt(10,78,'THE DATABASE RUNS IT LIKE THIS','ttl');
  steps.forEach((st,i)=>{
    const x=10+i*88;
    s+=box(x,92,76,46,null,{fill:i<3?SF:BG,stroke:i===0?A:LN});
    s+=`<text x="${x+38}" y="112" text-anchor="middle" class="mo" font-size="11.5" font-weight="700">${st[0]}</text>`;
    s+=`<text x="${x+38}" y="128" text-anchor="middle" class="xs">${esc(st[1].split(' ')[0])}</text>`;
    s+=txt(x+38,154,st[1],'xs','middle');
    if(i<steps.length-1) s+=ar(x+78,115,x+86,115,A);
  });
  s+=txt(10,186,'Read any query bottom-up and it stops being confusing.','sm');
  return svg(730,200,s);
};

/* 2. anatomy of a select */
V_.selectAnatomy=function(){
  let s=`<text x="20" y="40" class="mo" font-size="15">`+
  `<tspan fill="${V}" font-weight="700">SELECT</tspan> city, <tspan fill="${C}">COUNT(*)</tspan> AS orders</text>`;
  s+=`<text x="20" y="66" class="mo" font-size="15"><tspan fill="${V}" font-weight="700">FROM</tspan> orders</text>`;
  s+=`<text x="20" y="92" class="mo" font-size="15"><tspan fill="${V}" font-weight="700">WHERE</tspan> amount &gt; 500</text>`;
  s+=`<text x="20" y="118" class="mo" font-size="15"><tspan fill="${V}" font-weight="700">GROUP BY</tspan> city</text>`;
  s+=`<text x="20" y="144" class="mo" font-size="15"><tspan fill="${V}" font-weight="700">ORDER BY</tspan> orders DESC</text>`;
  const notes=[[40,'what you want to see'],[66,'where it lives'],[92,'which rows count'],[118,'one row per city'],[144,'biggest first']];
  notes.forEach(n=>{ s+=ar(330,n[0]-4,380,n[0]-4,DM,true); s+=txt(388,n[0],n[1],'sm'); });
  return svg(730,170,s);
};

/* 3. joins and row counts (fan-out) */
V_.joinRows=function(){
  let s=txt(10,16,'CUSTOMERS','ttl');
  s+=dtab(10,24,['cust_id','name'],[['1','Asha'],['2','Ravi'],['3','Neel']],{cw:[62,62]});
  s+=txt(230,16,'ORDERS - Ravi ordered twice, Neel never','ttl');
  s+=dtab(230,24,['order_id','cust_id','amt'],[['A1','1','300'],['A2','2','150'],['A3','2','900']],{cw:[66,56,50]});
  s+=txt(10,150,'LEFT JOIN customers → orders  gives 4 rows, not 3','lb');
  s+=dtab(10,162,['name','order_id','amt'],[['Asha','A1','300'],['Ravi','A2','150'],['Ravi','A3','900'],['Neel','NULL','NULL']],
    {cw:[70,70,55],hi:[1,2,3],hiCol:M});
  s+=box(300,162,250,46,null,{fill:'rgba(168,118,63,.12)',stroke:M});
  s+=txt(312,180,'Ravi appears twice','lb');
  s+=txt(312,197,'one row per matching order','xs');
  s+=box(300,218,250,46,null,{fill:'rgba(61,127,166,.1)',stroke:C});
  s+=txt(312,236,'Neel is kept with NULLs','lb');
  s+=txt(312,253,'that is what LEFT means','xs');
  s+=txt(10,290,'Rule: a join multiplies rows when the right side has many matches. Always ask "how many rows should come out?" first.','sm');
  return svg(730,300,s);
};

/* 4. four join types */
V_.joinTypes=function(){
  const sets=[['INNER','only matches',[1]],['LEFT','all left + matches',[0,1]],['RIGHT','all right + matches',[1,2]],['FULL','everything',[0,1,2]]];
  let s='';
  sets.forEach((j,i)=>{
    const x=12+i*178, cy=74;
    s+=`<clipPath id="cl${i}a"><circle cx="${x+66}" cy="${cy}" r="38"/></clipPath>`;
    s+=`<clipPath id="cl${i}b"><circle cx="${x+102}" cy="${cy}" r="38"/></clipPath>`;
    if(j[2].includes(0)) s+=`<circle cx="${x+66}" cy="${cy}" r="38" fill="${A}" opacity=".3"/>`;
    if(j[2].includes(2)) s+=`<circle cx="${x+102}" cy="${cy}" r="38" fill="${A}" opacity=".3"/>`;
    if(j[2].includes(1)) s+=`<g clip-path="url(#cl${i}a)"><circle cx="${x+102}" cy="${cy}" r="38" fill="${A}" opacity=".75"/></g>`;
    s+=`<circle cx="${x+66}" cy="${cy}" r="38" fill="none" stroke="${LN}" stroke-width="1.6"/>`;
    s+=`<circle cx="${x+102}" cy="${cy}" r="38" fill="none" stroke="${LN}" stroke-width="1.6"/>`;
    s+=txt(x+84,30,j[0]+' JOIN','lb','middle');
    s+=txt(x+40,cy+4,'L','sm','middle'); s+=txt(x+128,cy+4,'R','sm','middle');
    s+=txt(x+84,134,j[1],'xs','middle');
  });
  s+=txt(12,160,'SELF JOIN = a table joined to itself (employee → manager).  CROSS JOIN = every row paired with every row, so 100 × 100 = 10,000 rows.','sm');
  return svg(730,172,s);
};

/* 5. group by */
V_.groupByVisual=function(){
  let s=txt(10,16,'BEFORE — 6 raw rows','ttl');
  s+=dtab(10,24,['city','amt'],[['Pune','100'],['Pune','250'],['Delhi','400'],['Pune','50'],['Delhi','300'],['Goa','90']],{cw:[62,52]});
  s+=ar(160,110,250,110,A);
  s+=`<text x="205" y="100" text-anchor="middle" class="mos">GROUP BY city</text>`;
  s+=`<text x="205" y="128" text-anchor="middle" class="mos">SUM(amt)</text>`;
  s+=txt(272,16,'AFTER — 1 row per city','ttl');
  s+=dtab(272,24,['city','total'],[['Pune','400'],['Delhi','700'],['Goa','90']],{cw:[62,56],hi:[0,1,2]});
  s+=box(430,24,286,120,null,{fill:SF,stroke:V,dash:true});
  s+=txt(444,46,'Every column in SELECT must either','lb');
  s+=txt(444,64,'be in GROUP BY, or sit inside','lb');
  s+=txt(444,82,'an aggregate like SUM / COUNT.','lb');
  s+=txt(444,108,'Otherwise the database asks:','xs');
  s+=txt(444,124,'"which of the 3 Pune rows did you mean?"','xs');
  s+=txt(10,198,'COUNT(*) counts rows. COUNT(col) skips NULLs. That difference shows up in interviews constantly.','sm');
  return svg(730,210,s);
};

/* 6. where vs having */
V_.whereVsHaving=function(){
  let s='';
  s+=box(10,40,120,54,'6 raw rows',{fill:BG});
  s+=ar(134,67,176,67,A); s+=pill(176,47,112,40,'WHERE',C); s+=txt(232,108,'filters rows','xs','middle');
  s+=ar(292,67,334,67,A);
  s+=box(334,40,120,54,'3 groups',{fill:BG});
  s+=ar(458,67,500,67,A); s+=pill(500,47,112,40,'HAVING',M); s+=txt(556,108,'filters groups','xs','middle');
  s+=ar(616,67,658,67,A);
  s+=box(658,40,62,54,'result',{fill:SF,stroke:A});
  s+=txt(10,150,'WHERE amount > 500  → drops cheap orders before grouping.','sm');
  s+=txt(10,170,'HAVING SUM(amount) > 10000  → drops small cities after grouping.','sm');
  s+=txt(10,190,'You cannot put SUM() in WHERE, because at that moment the sum does not exist yet.','sm');
  return svg(730,200,s);
};

/* 7. window vs group by */
V_.windowVsGroup=function(){
  let s=txt(10,16,'GROUP BY — rows disappear','ttl');
  s+=dtab(10,24,['city','total'],[['Pune','400'],['Delhi','700']],{cw:[62,56]});
  s+=txt(10,118,'3 Pune rows became 1. You lost the detail.','xs');
  s+=txt(300,16,'WINDOW — rows stay, a column is added','ttl');
  s+=dtab(300,24,['city','amt','city_total'],[['Pune','100','400'],['Pune','250','400'],['Pune','50','400'],['Delhi','400','700']],{cw:[56,48,78],hi:[0,1,2,3],hiCol:V});
  s+=box(10,140,710,52,null,{fill:SF,stroke:V});
  s+=`<text x="24" y="172" class="mo" font-size="13">SUM(amt) <tspan fill="${V}" font-weight="700">OVER (PARTITION BY city)</tspan>  — "sum within my city, but keep my row"</text>`;
  s+=txt(10,214,'Use a window when you need the row AND a total/rank/previous value next to it. % of total, running total, top-3 per group: all windows.','sm');
  return svg(730,226,s);
};

/* 8. partition / row_number */
V_.partitionBy=function(){
  let s='';
  const g=[['Pune',['A1 900','A2 250','A3 100']],['Delhi',['B1 700','B2 300']]];
  let x=10;
  g.forEach((grp,gi)=>{
    s+=box(x,28,220,130,null,{fill:BG,stroke:gi?C:A,dash:true});
    s+=txt(x+110,50,'PARTITION: '+grp[0],'lb','middle');
    grp[1].forEach((r,i)=>{
      s+=box(x+16,60+i*30,120,24,null,{fill:SF,r:6});
      s+=`<text x="${x+26}" y="${76+i*30}" class="mos">${esc(r)}</text>`;
      s+=`<circle cx="${x+160}" cy="${72+i*30}" r="11" fill="${gi?C:A}" opacity=".2"/>`;
      s+=`<text x="${x+160}" y="${76+i*30}" text-anchor="middle" class="mo" font-size="11" font-weight="700">${i+1}</text>`;
    });
    x+=240;
  });
  s+=box(500,28,220,130,null,{fill:SF,stroke:LN});
  s+=`<text x="514" y="54" class="mo" font-size="11.5">ROW_NUMBER() OVER (</text>`;
  s+=`<text x="528" y="74" class="mo" font-size="11.5" fill="${V}">PARTITION BY city</text>`;
  s+=`<text x="528" y="94" class="mo" font-size="11.5" fill="${M}">ORDER BY amt DESC</text>`;
  s+=`<text x="514" y="114" class="mo" font-size="11.5">)</text>`;
  s+=txt(514,138,'Numbering restarts in every box.','xs');
  s+=txt(10,182,'RANK leaves gaps on ties (1,1,3). DENSE_RANK does not (1,1,2). ROW_NUMBER never ties. Pick on purpose.','sm');
  return svg(730,194,s);
};

/* 9. null logic */
V_.nullLogic=function(){
  let s=txt(10,18,'NULL is not zero and not an empty string. It means "unknown".','lb');
  const rows=[['amount = NULL','unknown → row is skipped',R],['amount IS NULL','TRUE / FALSE → use this',A],
  ['NULL + 100','NULL',R],['SUM(col) with NULLs','NULLs ignored, sum still works',A],
  ['COUNT(*)','counts every row',A],['COUNT(col)','skips NULL rows',M],
  ['COALESCE(col,0)','swap NULL for 0',A]];
  rows.forEach((r,i)=>{
    const y=36+i*30;
    s+=box(10,y,250,24,null,{fill:BG,r:6});
    s+=`<text x="20" y="${y+16}" class="mos" fill="${T}">${esc(r[0])}</text>`;
    s+=ar(266,y+12,296,y+12,DM);
    s+=`<text x="304" y="${y+16}" class="sm" fill="${r[2]}">${esc(r[1])}</text>`;
  });
  s+=txt(10,264,'One NULL in a join key quietly loses rows. This is the bug that costs analysts the most time.','sm');
  return svg(730,276,s);
};

/* 10. CTE pipeline */
V_.cteFlow=function(){
  let s=txt(10,18,'A CTE is a named step. You read it top to bottom, like a recipe.','lb');
  const st=[['raw_orders','pull + clean'],['per_customer','group by customer'],['ranked','add ROW_NUMBER'],['final SELECT','take rank = 1']];
  st.forEach((b,i)=>{
    const y=36+i*54;
    s+=box(10,y,180,42,null,{fill:i===3?SF:BG,stroke:i===3?A:LN});
    s+=`<text x="24" y="${y+20}" class="mo" font-size="12" font-weight="700">${esc(b[0])}</text>`;
    s+=`<text x="24" y="${y+35}" class="xs">${esc(b[1])}</text>`;
    if(i<3) s+=ar(100,y+44,100,y+52,A);
  });
  s+=box(220,36,500,196,null,{fill:'#F7F8F9',stroke:LN});
  const code=[['WITH','k'],[' raw_orders AS (SELECT … WHERE amount > 0),','p'],
  [' per_customer AS (SELECT cust_id, SUM(amount) AS spend','p'],['                  FROM raw_orders GROUP BY cust_id),','p'],
  [' ranked AS (SELECT *, ROW_NUMBER() OVER','p'],['             (ORDER BY spend DESC) AS rn FROM per_customer)','p'],
  ['SELECT * FROM ranked WHERE rn = 1;','k']];
  code.forEach((l,i)=>{ s+=`<text x="236" y="${62+i*25}" class="mo" font-size="11.5" fill="${l[1]==='k'?'#8A4A74':'#2A2F38'}">${esc(l[0])}</text>`; });
  s+=txt(10,256,'Nested subqueries do the same job, but you have to read them inside-out. CTEs are how real analyst code is written.','sm');
  return svg(730,268,s);
};

/* 11. sql join grain warning */
V_.grainCheck=function(){
  let s=txt(10,18,'Before you join: what is one row?','lb');
  const cards=[['orders','1 row = 1 order','amount is correct here',A],['order_items','1 row = 1 product in an order','3 items = 3 rows per order',M],['payments','1 row = 1 payment attempt','a retry adds another row',C]];
  cards.forEach((c,i)=>{
    const x=10+i*240;
    s+=box(x,32,220,86,null,{fill:BG,stroke:c[3]});
    s+=txt(x+16,56,c[0],'lb'); s+=txt(x+16,78,c[1],'sm');
    s+=txt(x+16,102,c[2],'xs');
  });
  s+=box(10,134,710,56,null,{fill:'rgba(168,84,79,.08)',stroke:R});
  s+=txt(26,158,'Symptom: revenue suddenly 3× bigger than finance says.','lb');
  s+=txt(26,178,'Cause: joined an order-level table to an item-level table and summed the order amount per item.','xs');
  return svg(730,202,s);
};

/* ---- Power BI and Excel ---- */


/* 12. the four layers of power bi */
V_.pbiLayers=function(){
  const L=[['1. Power Query (M)','clean + shape the data on the way in','remove dupes, fix types, unpivot',C],
  ['2. Data model','tables + relationships between them','star schema, one-to-many',V],
  ['3. DAX','the calculations','measures, CALCULATE, time intelligence',M],
  ['4. Visuals','what the stakeholder sees','charts, slicers, drill-through',A]];
  let s=txt(10,18,'Most people learn Power BI top-down and build pretty reports on broken models. Learn it bottom-up.','sm');
  L.forEach((l,i)=>{
    const y=32+i*62;
    s+=box(10,y,470,52,null,{fill:BG,stroke:l[3]});
    s+=`<rect x="10" y="${y}" width="5" height="52" rx="2.5" fill="${l[3]}"/>`;
    s+=txt(26,y+22,l[0],'lb'); s+=txt(26,y+40,l[1],'xs');
    s+=txt(498,y+22,l[2],'sm');
    if(i<3) s+=ar(245,y+54,245,y+60,l[3]);
  });
  s+=box(10,284,710,44,null,{fill:SF,stroke:LN,dash:true});
  s+=txt(24,311,'Indian job ads name "DAX" and "Power Query" as separate skills. "I know Power BI" is not what they asked for.','sm');
  return svg(730,338,s);
};

/* 13. star schema */
V_.starSchema=function(){
  let s='';
  s+=box(285,118,160,76,null,{fill:'rgba(47,122,99,.14)',stroke:A,sw:2});
  s+=txt(365,140,'FactSales','lb','middle');
  s+=txt(365,158,'1 row = 1 sale line','xs','middle');
  s+=txt(365,176,'date_key · prod_key · qty · amount','xs','middle');
  const dims=[['DimDate',60,20,'date_key'],['DimProduct',500,20,'prod_key'],['DimCustomer',60,230,'cust_key'],['DimStore',500,230,'store_key']];
  dims.forEach(d=>{
    s+=box(d[1],d[2],170,62,null,{fill:SF,stroke:V});
    s+=txt(d[1]+85,d[2]+26,d[0],'lb','middle');
    s+=txt(d[1]+85,d[2]+45,d[3]+' (unique)','xs','middle');
    const sx=d[1]<200?d[1]+170:d[1], sy=d[2]+31;
    const tx=d[1]<200?285:445, ty=d[2]<100?130:170;
    s+=ar(sx,sy,tx,ty,MU,true);
    const mx=(sx+tx)/2, my=(sy+ty)/2;
    s+=`<text x="${mx}" y="${my-6}" text-anchor="middle" class="xs">1 → many</text>`;
  });
  s+=txt(10,316,'Dimensions describe things: who, what, when, where. The fact table holds the numbers.','sm');
  s+=txt(10,336,'Filters flow from dimension to fact, never the other way round.','sm');
  return svg(730,348,s);
};

/* 14. date dimension */
V_.dateDim=function(){
  let s=txt(10,16,'Without a date table','ttl');
  s+=box(10,24,230,96,null,{fill:BG,stroke:R});
  s+=txt(24,48,'Sales has order_date only','sm');
  s+=txt(24,70,'• no month names','xs'); s+=txt(24,88,'• no fiscal year','xs'); s+=txt(24,106,'• YTD measures break','xs');
  s+=txt(280,16,'With a proper DimDate','ttl');
  s+=dtab(280,24,['date','month','qtr','fiscal_yr','is_wknd'],
    [['2026-04-01','Apr','Q1','FY27','N'],['2026-04-02','Apr','Q1','FY27','N'],['2026-04-04','Apr','Q1','FY27','Y']],
    {cw:[84,46,36,62,50]});
  s+=box(280,120,278,44,null,{fill:'rgba(47,122,99,.1)',stroke:A});
  s+=txt(294,148,'one row per day, no gaps, marked as a date table','xs');
  s+=txt(10,186,'Rule: every continuous date, even days with no sales. A gap makes "prior year" silently wrong.','sm');
  return svg(730,198,s);
};

/* 15. filter context */
V_.filterContext=function(){
  let s=txt(10,18,'A measure is re-calculated for every cell. The cell decides which rows it sees.','sm');
  s+=dtab(10,36,['city','Total Sales'],[['Pune','400'],['Delhi','700'],['Goa','90']],{cw:[80,90],hi:[0],hiCol:V});
  s+=ar(190,72,250,72,V);
  s+=box(250,40,220,66,null,{fill:'rgba(106,101,148,.1)',stroke:V});
  s+=txt(264,62,'This cell filters city = "Pune"','sm');
  s+=`<text x="264" y="84" class="mos">SUM(Sales[amt]) → only Pune rows</text>`;
  s+=txt(264,100,'that filter is the filter context','xs');
  s+=box(10,130,710,58,null,{fill:SF,stroke:M});
  s+=`<text x="24" y="156" class="mo" font-size="12.5">Pct := DIVIDE( [Total Sales], CALCULATE([Total Sales], <tspan fill="${M}" font-weight="700">ALL</tspan>(Dim[city])) )</text>`;
  s+=txt(24,178,'CALCULATE changes the filter context. ALL removes the city filter, so the bottom gives the grand total — that is how % of total works.','xs');
  s+=box(10,200,348,64,null,{fill:BG,stroke:LN});
  s+=txt(24,224,'Calculated column','lb'); s+=txt(24,244,'computed once per row, stored, bloats the file','xs');
  s+=box(372,200,348,64,null,{fill:BG,stroke:A});
  s+=txt(386,224,'Measure','lb'); s+=txt(386,244,'computed on demand per cell — use this by default','xs');
  return svg(730,276,s);
};

/* 16. power query steps */
V_.powerQuery=function(){
  const st=['Source','Promote headers','Set data types','Remove duplicates','Unpivot months','Merge with product','Load'];
  let s=txt(10,18,'Power Query records your clicks as repeatable steps. Next month, you press refresh.','sm');
  st.forEach((x,i)=>{
    const y=34+i*34;
    s+=box(10,y,250,26,null,{fill:i===0?SF:BG,r:7});
    s+=`<circle cx="26" cy="${y+13}" r="8" fill="${A}" opacity=".2"/>`;
    s+=`<text x="26" y="${y+17}" text-anchor="middle" class="xs" fill="${A}" font-weight="700">${i+1}</text>`;
    s+=`<text x="42" y="${y+18}" class="sm" fill="${T}">${esc(x)}</text>`;
    if(i<st.length-1) s+=ar(135,y+27,135,y+33,DM);
  });
  s+=box(290,34,430,130,null,{fill:'rgba(61,127,166,.08)',stroke:C});
  s+=txt(306,58,'Unpivot is the one to practise','lb');
  s+=txt(306,80,'Jan | Feb | Mar  as three columns','xs');
  s+=ar(400,92,400,106,C);
  s+=txt(306,124,'month | value  as two columns','xs');
  s+=txt(306,148,'Reports need the tall shape. Humans type the wide shape.','xs');
  s+=box(290,180,430,88,null,{fill:BG,stroke:LN});
  s+=txt(306,204,'The same engine lives inside Excel','lb');
  s+=txt(306,224,'Learn it once, you get both tools. In Excel:','xs');
  s+=txt(306,244,'Data → Get Data → transform, then close & load.','xs');
  s+=txt(10,290,'Never clean data by hand in the final file. If you cannot press refresh and get the same result, it is not a pipeline.','sm');
  return svg(730,302,s);
};

/* 17. excel lookup */
V_.excelLookup=function(){
  let s=txt(10,16,'Sheet 1 — orders','ttl');
  s+=dtab(10,24,['order','prod_id','qty'],[['A1','P7','2'],['A2','P9','1']],{cw:[52,60,42]});
  s+=txt(230,16,'Sheet 2 — products','ttl');
  s+=dtab(230,24,['prod_id','name','price'],[['P7','Kurta','799'],['P9','Jeans','1299']],{cw:[60,66,52]});
  s+=ar(118,100,250,100,A,true);
  s+=txt(184,94,'match on prod_id','xs','middle');
  s+=box(10,124,710,52,null,{fill:'#F7F8F9',stroke:LN});
  s+=`<text x="24" y="146" class="mo" font-size="12">=XLOOKUP(B2, products[prod_id], products[price], <tspan fill="${M}">"not found"</tspan>)</text>`;
  s+=`<text x="24" y="166" class="mos">lookup value · where to search · what to return · what if missing</text>`;
  s+=txt(10,198,'INDEX/MATCH does the same in older files. VLOOKUP breaks when a column is inserted — do not build anything new on it.','sm');
  return svg(730,210,s);
};

/* 18. dashboard layout rules */
V_.dashLayout=function(){
  let s=txt(10,18,'A stakeholder reads top-left first. Put the answer there.','sm');
  s+=box(10,32,710,240,null,{fill:BG,stroke:LN});
  ['Revenue','Orders','AOV','Returns %'].forEach((k,i)=>{
    s+=box(26+i*172,48,156,54,null,{fill:SF,stroke:A});
    s+=txt(104+i*172,72,k,'lb','middle'); s+=txt(104+i*172,90,'big number + vs last month','xs','middle');
  });
  s+=box(26,116,420,140,null,{fill:SF,stroke:LN});
  s+=txt(236,150,'Trend over time (line)','lb','middle');
  s+=txt(236,172,'the shape of the business','xs','middle');
  s+=`<polyline points="60,230 120,210 180,218 240,190 300,196 360,166 412,150" fill="none" stroke="${A}" stroke-width="2.5"/>`;
  s+=box(462,116,242,140,null,{fill:SF,stroke:LN});
  s+=txt(583,142,'Breakdown (bar)','lb','middle');
  [['Pune',120],['Delhi',96],['Goa',58],['Kochi',40]].forEach((b,i)=>{
    s+=`<rect x="480" y="${160+i*22}" width="${b[1]}" height="14" rx="3" fill="${V}" opacity=".7"/>`;
    s+=`<text x="${486+b[1]}" y="${171+i*22}" class="xs">${b[0]}</text>`;
  });
  s+=txt(10,292,'One question per page. Slicers top or left. No 3-D pie, no rainbow palette, no chart that needs a paragraph to explain.','sm');
  return svg(730,304,s);
};

/* ---- Python, statistics, careers ---- */


/* 19. dataframe anatomy */
V_.dfAnatomy=function(){
  let s=dtab(130,40,['city','amt','paid'],[['Pune','100','True'],['Pune','250','False'],['Delhi','400','True']],{cw:[66,52,56]});
  s+=txt(126,36,'columns →','xs','end');
  s+=txt(118,78,'0','mos','end'); s+=txt(118,100,'1','mos','end'); s+=txt(118,122,'2','mos','end');
  s+=txt(100,58,'index','xs','end');
  s+=ar(380,52,430,52,DM,true);
  const notes=[['df["amt"]','one column (a Series)'],['df.loc[0,"city"]','by label'],['df.iloc[0,0]','by position'],
  ['df[df.amt>200]','filter rows'],['df.shape','(rows, columns)'],['df.head()','look before you leap']];
  notes.forEach((n,i)=>{
    const y=46+i*34;
    s+=box(440,y-14,130,24,null,{fill:'#F7F8F9',stroke:LN,r:6});
    s+=`<text x="450" y="${y+3}" class="mos" fill="#2A2F38">${esc(n[0])}</text>`;
    s+=txt(580,y+3,n[1],'xs');
  });
  s+=txt(10,250,'Run df.info() and df.isna().sum() first. Half of pandas bugs are a text column you thought was numeric.','sm');
  return svg(730,262,s);
};

/* 20. groupby in pandas */
V_.pandasGroupby=function(){
  let s=txt(10,16,'split','ttl');
  s+=dtab(10,24,['city','amt'],[['Pune','100'],['Delhi','400'],['Pune','250']],{cw:[60,50]});
  s+=ar(130,70,180,70,A);
  s+=txt(190,16,'apply','ttl');
  s+=box(190,24,150,44,null,{fill:'rgba(47,122,99,.1)',stroke:A,r:8});
  s+=txt(265,50,'Pune: 100 + 250','xs','middle');
  s+=box(190,76,150,44,null,{fill:'rgba(106,101,148,.1)',stroke:V,r:8});
  s+=txt(265,102,'Delhi: 400','xs','middle');
  s+=ar(350,70,400,70,A);
  s+=txt(410,16,'combine','ttl');
  s+=dtab(410,24,['city','amt'],[['Delhi','400'],['Pune','350']],{cw:[60,50]});
  s+=box(10,140,710,56,null,{fill:'#F7F8F9',stroke:LN});
  s+=`<text x="24" y="166" class="mo" font-size="12">df.groupby(<tspan fill="#3D7A57">"city"</tspan>, as_index=False)[<tspan fill="#3D7A57">"amt"</tspan>].sum()</text>`;
  s+=`<text x="24" y="186" class="mos">as_index=False keeps city as a normal column — saves a reset_index() later</text>`;
  s+=txt(10,218,'This is SQL GROUP BY with a different spelling. If you learned SQL first, pandas is mostly translation.','sm');
  return svg(730,230,s);
};

/* 21. merge */
V_.pandasMerge=function(){
  let s='';
  s+=dtab(10,30,['id','name'],[['1','Asha'],['2','Ravi']],{cw:[36,66],cap:'left'});
  s+=dtab(170,30,['id','amt'],[['1','300'],['3','500']],{cw:[36,54],cap:'right'});
  const kinds=[['inner','1 row — only id 1',A],['left','2 rows — Ravi gets NaN',V],['outer','3 rows — everything, NaNs both sides',M]];
  kinds.forEach((k,i)=>{
    const y=130+i*44;
    s+=box(10,y,250,34,null,{fill:BG,stroke:k[2],r:8});
    s+=`<text x="24" y="${y+22}" class="mo" font-size="11.5">how="${k[0]}"</text>`;
    s+=txt(280,y+22,k[1],'sm');
  });
  s+=box(340,24,380,86,null,{fill:'rgba(168,84,79,.08)',stroke:R});
  s+=txt(356,48,'Check the row count after every merge','lb');
  s+=`<text x="356" y="70" class="mos">len(df) before → after, and df.id.duplicated().sum()</text>`;
  s+=txt(356,90,'A merge that silently doubles rows ruins every number downstream.','xs');
  s+=txt(10,280,'validate="one_to_one" or "one_to_many" makes pandas raise an error instead of quietly multiplying your data.','sm');
  return svg(730,292,s);
};

/* 22. mean vs median on skew */
V_.meanMedian=function(){
  let s='';
  const pts=[];
  for(let i=0;i<=100;i++){ const x=i/100; const y=Math.pow(x,1.3)*Math.exp(-x*5.2)*5.2; pts.push([60+x*560, 210-y*180]); }
  s+=`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="${C}" stroke-width="2.5"/>`;
  s+=`<polygon points="60,210 ${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')} 620,210" fill="${C}" opacity=".12"/>`;
  s+=`<line x1="60" y1="210" x2="650" y2="210" stroke="${LN}" stroke-width="1.5"/>`;
  s+=`<line x1="155" y1="40" x2="155" y2="210" stroke="${A}" stroke-width="2" stroke-dasharray="5 4"/>`;
  s+=txt(160,56,'median ₹28k','lb',null,A); s+=txt(160,72,'half earn less, half more','xs');
  s+=`<line x1="300" y1="40" x2="300" y2="210" stroke="${M}" stroke-width="2" stroke-dasharray="5 4"/>`;
  s+=txt(306,56,'mean ₹61k','lb',null,M); s+=txt(306,72,'dragged up by the long tail','xs');
  s+=txt(540,180,'a few very high values','xs','middle');
  s+=ar(540,186,600,204,DM,true);
  s+=txt(60,234,'income →','xs');
  s+=txt(10,264,'Salary, order value, session length, page views: all skewed. Report the median, show the spread, and never let "average" be the headline.','sm');
  return svg(730,276,s);
};

/* 23. normal curve + sd */
V_.normalCurve=function(){
  let s=''; const cx=365, w=520, h=150, base=190;
  const pts=[]; for(let i=-3.2;i<=3.2;i+=.05){ const y=Math.exp(-i*i/2); pts.push([cx+i*(w/6.4), base-y*h]); }
  s+=`<polygon points="${cx-3.2*(w/6.4)},${base} ${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')} ${cx+3.2*(w/6.4)},${base}" fill="${V}" opacity=".14"/>`;
  s+=`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="${V}" stroke-width="2.5"/>`;
  s+=`<line x1="60" y1="${base}" x2="670" y2="${base}" stroke="${LN}" stroke-width="1.5"/>`;
  [[-2,'-2σ'],[-1,'-1σ'],[0,'mean'],[1,'+1σ'],[2,'+2σ']].forEach(t=>{
    const x=cx+t[0]*(w/6.4);
    s+=`<line x1="${x}" y1="${base}" x2="${x}" y2="${base+6}" stroke="${MU}"/>`;
    s+=txt(x,base+22,t[1],'xs','middle');
  });
  s+=txt(cx,base-h-12,'68% of values sit within 1σ · 95% within 2σ','lb','middle');
  s+=`<line x1="${cx-w/6.4}" y1="70" x2="${cx+w/6.4}" y2="70" stroke="${A}" stroke-width="2"/>`;
  s+=txt(cx,62,'68%','xs','middle',A);
  s+=txt(10,234,'Standard deviation is just "typical distance from the mean".','sm');
  s+=txt(10,254,'A result 2 sigma from the mean would be unusual by chance alone - that is all it means.','sm');
  return svg(730,266,s);
};

/* 24. A/B test */
V_.abTest=function(){
  let s='';
  const g=[['A — control','4.0%',A,0],['B — new button','4.6%',V,1]];
  g.forEach(x=>{
    const y=30+x[3]*96;
    s+=box(10,y,300,76,null,{fill:BG,stroke:x[2]});
    s+=txt(26,y+26,x[0],'lb'); s+=`<text x="26" y="${y+58}" class="lb" font-size="22" fill="${x[2]}">${x[1]}</text>`;
    s+=txt(120,y+58,'conversion · 10,000 users','xs');
  });
  s+=txt(340,28,'Confidence intervals overlap? Then you do not know yet.','lb');
  const ci=[[0,'A',3.6,4.4,A],[1,'B',4.2,5.0,V]];
  ci.forEach(c=>{
    const y=60+c[0]*44, sx=360+(c[2]-3.2)*140, ex=360+(c[3]-3.2)*140, mx=(sx+ex)/2;
    s+=`<line x1="${sx}" y1="${y}" x2="${ex}" y2="${y}" stroke="${c[4]}" stroke-width="3"/>`;
    s+=`<line x1="${sx}" y1="${y-7}" x2="${sx}" y2="${y+7}" stroke="${c[4]}" stroke-width="2"/>`;
    s+=`<line x1="${ex}" y1="${y-7}" x2="${ex}" y2="${y+7}" stroke="${c[4]}" stroke-width="2"/>`;
    s+=`<circle cx="${mx}" cy="${y}" r="5" fill="${c[4]}"/>`;
    s+=txt(344,y+4,c[1],'lb');
  });
  s+=`<line x1="360" y1="124" x2="700" y2="124" stroke="${LN}"/>`;
  [3.5,4,4.5,5].forEach(v=>{ const x=360+(v-3.2)*140; s+=txt(x,140,v+'%','xs','middle'); });
  s+=box(340,156,380,52,null,{fill:'rgba(168,118,63,.1)',stroke:M});
  s+=txt(354,178,'p = 0.09 → not significant at 5%','lb');
  s+=txt(354,196,'B might be better. Run longer, or accept you cannot call it.','xs');
  s+=txt(10,232,'Decide the sample size and the stop date BEFORE you start.','sm');
  s+=txt(10,252,'Peeking daily and stopping on a good day is how teams ship changes that do nothing.','sm');
  return svg(730,264,s);
};


/* 25. decompose a business question */
V_.funnelDecomp=function(){
  let s=txt(10,18,'"Sales dropped 15% last month. What happened?" — they are testing structure, not knowledge.','sm');
  s+=box(275,34,180,44,'Sales  down 15%',{fill:'rgba(168,84,79,.12)',stroke:R});
  var kids=[['Traffic','how many came',30],['Conversion','% who bought',275],['Avg order value','rupees per order',520]];
  kids.forEach(function(k,i){
    var x=k[2];
    s+=ar(365,80,x+90,116,MU,true);
    s+=box(x,116,180,50,null,{fill:SF,stroke:V});
    s+=txt(x+90,140,k[0],'lb','middle');
    s+=txt(x+90,158,k[1],'xs','middle');
  });
  var leaf=[['ad spend cut?','seasonality?',30],['site slower?','checkout bug?',275],['discount run?','mix shifted?',520]];
  leaf.forEach(function(l,i){
    var x=l[2];
    s+=ar(x+90,168,x+90,194,DM,true);
    s+=box(x,194,180,48,null,{fill:BG,stroke:LN,dash:true});
    s+=txt(x+90,216,l[0],'xs','middle');
    s+=txt(x+90,232,l[1],'xs','middle');
  });
  s+=txt(10,264,'Say this out loud in the interview: clarify the question, then decompose the metric.','sm');
  s+=txt(10,284,'Name the data you would pull, give one hypothesis, and the test that would kill it.','sm');
  return svg(730,296,s);
};

/* 26. cohort retention */
V_.cohortCurve=function(){
  var s=txt(10,18,'Retention by signup month — the same chart every product team lives on','sm');
  var ox=70, oy=200, w=560, h=150;
  s+=`<line x1="${ox}" y1="${oy}" x2="${ox+w}" y2="${oy}" stroke="${LN}" stroke-width="1.5"/>`;
  s+=`<line x1="${ox}" y1="${oy-h}" x2="${ox}" y2="${oy}" stroke="${LN}" stroke-width="1.5"/>`;
  [0,25,50,75,100].forEach(function(p){
    var y=oy-(p/100)*h;
    s+=`<line x1="${ox}" y1="${y}" x2="${ox+w}" y2="${y}" stroke="${LN}" stroke-width="0.7" stroke-dasharray="3 5"/>`;
    s+=txt(ox-8,y+4,p+'%','xs','end');
  });
  var cohorts=[['Jan',[100,52,41,36,33,31],A],['Feb',[100,47,34,28,25,23],V],['Mar',[100,58,49,45,43,42],M]];
  cohorts.forEach(function(c,ci){
    var pts=c[1].map(function(v,i){ return (ox+i*(w/5))+','+(oy-(v/100)*h); }).join(' ');
    s+=`<polyline points="${pts}" fill="none" stroke="${c[2]}" stroke-width="2.5"/>`;
    c[1].forEach(function(v,i){ s+=`<circle cx="${ox+i*(w/5)}" cy="${oy-(v/100)*h}" r="3.5" fill="${c[2]}"/>`; });
    s+=txt(ox+w+10,oy-(c[1][5]/100)*h+4,c[0],'lb',null,c[2]);
  });
  ['M0','M1','M2','M3','M4','M5'].forEach(function(m,i){ s+=txt(ox+i*(w/5),oy+20,m,'xs','middle'); });
  s+=txt(10,244,'March holds 42% at month 5 against January 31%. Something changed in March — that sentence is the whole value of the chart.','sm');
  return svg(730,256,s);
};

/* 27. six month roadmap with gates */
V_.roadmap=function(){
  var ph=[['Phase 1','SQL','Months 1-2',A],['Phase 2','Power BI + Excel','Months 2-4',V],['Phase 3','Python + stats','Months 4-5',C],['Phase 4','3 portfolio projects','Months 5-6',M]];
  var s=txt(10,18,'Six months at about 15 hours a week. The gates matter more than the dates.','sm');
  var y=60, x0=20, seg=170;
  s+=`<line x1="${x0}" y1="${y}" x2="${x0+seg*4-20}" y2="${y}" stroke="${LN}" stroke-width="4" stroke-linecap="round"/>`;
  ph.forEach(function(p,i){
    var x=x0+i*seg;
    s+=`<line x1="${x}" y1="${y}" x2="${x+seg-30}" y2="${y}" stroke="${p[3]}" stroke-width="4" stroke-linecap="round"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="9" fill="${p[3]}"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="15" fill="${p[3]}" opacity=".18"/>`;
    s+=txt(x-4,y-28,p[0],'lb',null,p[3]);
    s+=txt(x-4,y+34,p[1],'lb');
    s+=txt(x-4,y+52,p[2],'xs');
    var gx=x+seg-30;
    s+=`<rect x="${gx-9}" y="${y-9}" width="18" height="18" rx="4" fill="${BG}" stroke="${M}" stroke-width="2" transform="rotate(45 ${gx} ${y})"/>`;
    s+=txt(gx,y-26,'gate '+(i+1),'xs','middle',M);
  });
  s+=box(20,140,690,54,null,{fill:'rgba(168,118,63,.08)',stroke:M,dash:true});
  s+=txt(36,164,'A gate is a checklist, not a date. Moving to Power BI with shaky SQL is the most common way this plan fails,','sm');
  s+=txt(36,183,'because the first interview round tests exactly the thing you skipped.','sm');
  s+=txt(20,224,'Months 6+ run in parallel: half the week on applying and mock interviews, half on learning.','sm');
  return svg(730,236,s);
};

/* 28. skill demand bars, india vs global */
V_.skillBars=function(){
  var d=[['SQL',68,72],['Power BI',58,40],['Excel',38,35],['Python',30,53],['Tableau',18,40],['Statistics',24,38],['Cloud',14,8]];
  var s=txt(10,18,'Share of Data Analyst job postings naming each skill','lb');
  s+=`<rect x="520" y="8" width="12" height="12" rx="3" fill="${A}"/>`+txt(538,19,'India (n=50)','xs');
  s+=`<rect x="618" y="8" width="12" height="12" rx="3" fill="${V}"/>`+txt(636,19,'Global (n=2,585)','xs');
  var x0=110, w=520;
  d.forEach(function(r,i){
    var y=42+i*38;
    s+=txt(x0-12,y+16,r[0],'sm','end');
    s+=`<rect x="${x0}" y="${y}" width="${w*r[1]/100}" height="13" rx="3.5" fill="${A}" opacity=".85"/>`;
    s+=`<text x="${x0+w*r[1]/100+6}" y="${y+11}" class="xs" fill="${A}">${r[1]}%</text>`;
    s+=`<rect x="${x0}" y="${y+16}" width="${w*r[2]/100}" height="13" rx="3.5" fill="${V}" opacity=".85"/>`;
    s+=`<text x="${x0+w*r[2]/100+6}" y="${y+27}" class="xs" fill="${V}">${r[2]}%</text>`;
  });
  var yy=42+d.length*38+6;
  s+=`<line x1="${x0}" y1="${yy}" x2="${x0+w}" y2="${yy}" stroke="${LN}"/>`;
  s+=txt(10,yy+26,'This is why the plan says Power BI, not Tableau, and why Python comes third.','sm');
  s+=txt(10,yy+46,'Cloud is counted differently in the two samples, so do not compare that row.','sm');
  return svg(730,yy+58,s);
};

/* 29. who is actually hiring */
V_.seniority=function(){
  var seg=[['Mid-level',63,V],['Senior',24,C],['Entry',8,A],['Staff / lead',6,M]];
  var s=txt(10,18,'Data Analyst postings by seniority (2,585 postings)','lb');
  var x=20, w=690, y=40, acc=0;
  seg.forEach(function(g,i){
    var ww=w*g[1]/100;
    s+=`<rect x="${x+acc}" y="${y}" width="${ww-3}" height="42" rx="7" fill="${g[2]}" opacity="${g[0]==='Entry'?'.95':'.3'}"/>`;
    if(g[1]>7) s+=`<text x="${x+acc+ww/2}" y="${y+27}" text-anchor="middle" class="lb">${g[1]}%</text>`;
    acc+=ww;
  });
  acc=0;
  seg.forEach(function(g){
    var ww=w*g[1]/100;
    s+=txt(x+acc+ww/2,y+62,g[0],'xs','middle');
    acc+=ww;
  });
  s+=box(20,112,690,78,null,{fill:'rgba(47,122,99,.08)',stroke:A});
  s+=txt(36,138,'Entry level is 8% of the market — about 200 of those postings.','lb');
  s+=txt(36,160,'Your competition is not other freshers. It is a mid-level analyst with two years of experience who also applied.','sm');
  s+=txt(36,179,'The only thing that closes that gap is evidence you have done the work.','sm');
  return svg(730,202,s);
};

/* 30. four interview rounds */
V_.interviewRounds=function(){
  var r=[['Round 1','SQL screen','live coding, 45 min','window function, self-join, duplicates',A],
  ['Round 2','BI and tools','they open your dashboard','why this chart, why these relationships',V],
  ['Round 3','Business case','vague question, no clean answer','most freshers lose here',M],
  ['Round 4','Behavioural','stakeholder stories','a time your analysis was wrong',C]];
  var s=txt(10,18,'A fresher analyst loop is usually four rounds. Most people prepare only for the first.','sm');
  r.forEach(function(x,i){
    var y=34+i*74, w=690-i*52;
    s+=box(20+i*26,y,w,60,null,{fill:BG,stroke:x[4]});
    s+=`<rect x="${20+i*26}" y="${y}" width="5" height="60" rx="2.5" fill="${x[4]}"/>`;
    s+=txt(38+i*26,y+24,x[0]+' — '+x[1],'lb');
    s+=txt(38+i*26,y+44,x[2],'xs');
    s+=txt(20+i*26+w-16,y+24,x[3],'sm','end');
    if(i<3) s+=ar(365,y+62,365,y+72,DM);
  });
  s+=txt(10,334,'Do five mock interviews out loud before the first real one. Knowing SQL and explaining SQL while typing are different skills.','sm');
  return svg(730,346,s);
};

/* 31. project pipeline */
V_.projectPipeline=function(){
  var st=[['Raw data','messy public dataset',A],['SQL cleaning','scripts you can re-run',C],['Star schema','model it properly',V],['Power BI report','published, screenshotted',M],['README','question, finding, recommendation',A]];
  var s=txt(10,18,'Project 1 — the end-to-end pipeline. The documentation is the product.','sm');
  st.forEach(function(x,i){
    var y=34+i*54;
    s+=box(20,y,220,44,null,{fill:BG,stroke:x[2]});
    s+=txt(36,y+20,x[0],'lb'); s+=txt(36,y+37,x[1],'xs');
    if(i<st.length-1) s+=ar(130,y+46,130,y+52,x[2]);
  });
  s+=box(270,34,440,152,null,{fill:SF,stroke:LN,dash:true});
  s+=txt(288,58,'For every cleaning decision, write three lines','lb');
  s+=txt(288,82,'1. what I found  —  2,431 duplicate order ids','sm');
  s+=txt(288,104,'2. what I did  —  kept the latest by updated_at','sm');
  s+=txt(288,126,'3. what I chose not to do  —  did not drop the','sm');
  s+=txt(288,145,'     null city rows, flagged them instead','sm');
  s+=txt(288,172,'Analysts are paid for judgement about dirty data.','xs');
  s+=box(270,200,440,96,null,{fill:'rgba(47,122,99,.08)',stroke:A});
  s+=txt(288,226,'The highest value version of this phase','lb');
  s+=txt(288,248,'Find one real stakeholder — a shop, an NGO, a college','sm');
  s+=txt(288,266,'department. "Someone opened it weekly" beats three','sm');
  s+=txt(288,284,'synthetic projects in every interview.','sm');
  return svg(730,308,s);
};

/* 32. resume line upgrade */
V_.resumeLine=function(){
  var s=txt(10,18,'Every line has one job: to be checkable.','lb');
  s+=box(10,34,340,96,null,{fill:'rgba(168,84,79,.08)',stroke:R});
  s+=txt(26,58,'Proficient in SQL and Power BI','sm');
  s+=txt(26,84,'Nobody can verify it. Everyone writes it.','xs');
  s+=txt(26,104,'A screener reads it as noise.','xs');
  s+=ar(356,82,382,82,A);
  s+=box(390,34,330,96,null,{fill:'rgba(47,122,99,.08)',stroke:A});
  s+=txt(406,56,'Wrote SQL with CTEs and window','sm');
  s+=txt(406,74,'functions to find return rates by','sm');
  s+=txt(406,92,'category across 50,000 orders','sm');
  s+=txt(406,116,'Checkable in an interview — which is why it works.','xs');
  s+=box(10,146,710,60,null,{fill:SF,stroke:V});
  s+=txt(26,170,'The line almost no fresher writes','lb');
  s+=txt(26,192,'Who used what you built, and for what. Stakeholder communication appears in 78% of Indian listings — ahead of SQL.','sm');
  return svg(730,218,s);
};

/* 33. where to apply */
V_.employerTiers=function(){
  var t=[['IT services','TCS, Infosys, Wipro, Capgemini','3.5-6 LPA','Best odds — volume drives',A],
  ['Big 4','Deloitte USI, EY, PwC, KPMG','6-9 LPA','Good via campus',V],
  ['GCCs / captives','bank and insurer centres','6-12 LPA','Usually wants 1-2 years',C],
  ['Product companies','Microsoft, startups','8-20 LPA','Hardest as a fresher',M],
  ['Non-tech teams','finance ops, supply chain','3-5 LPA','Overlooked side door',A]];
  var s=txt(10,18,'Apply widest where fresher hiring is structural, not where the brand is best.','sm');
  t.forEach(function(r,i){
    var y=34+i*50;
    s+=box(20,y,690,42,null,{fill:i%2?BG:SF,stroke:LN});
    s+=`<rect x="20" y="${y}" width="4" height="42" rx="2" fill="${r[4]}"/>`;
    s+=txt(38,y+18,r[0],'lb'); s+=txt(38,y+34,r[1],'xs');
    s+=txt(430,y+26,r[2],'sm');
    s+=txt(700,y+26,r[3],'sm','end');
  });
  s+=txt(20,306,'If three months of applying gives nothing: take an MIS, reporting or operations analyst role.','sm');
  s+=txt(20,326,'After 12-18 months of dashboards people used, you apply as experienced, not as a fresher.','sm');
  return svg(730,340,s);
};

export const DIAGRAMS = V_;
export function renderDiagram(key) {
  const fn = V_[key];
  if (!fn) return "";
  try { return fn(); } catch (e) { return ""; }
}
