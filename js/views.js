/* full-screen views of a book: entries list, analytics (+ heatmap), settings. `cur` = what is open. */
import {$,ic,parse,key,today,fd,fm,esc} from "./utils.js";
import {auth} from "./auth.js";
import {S,load,val,entryKeys,isDone,doneK,firstK,series,saveS} from "./store.js";
import {THEMES,toast,BG,big,head,tabs} from "./ui.js";
import {bookHTML,seal,lib} from "./library.js";
import {report,resetRecap} from "./report.js";

export let cur=null;
export const openSettings=()=>{cur={t:"st",tab:0};refresh()};
BG.addEventListener("close",()=>{cur=null;resetRecap();ero?.disconnect();if(S.d){S.d=0;lib(1)}});

/* ---------- entries (double click a book): book box on top, then a paged list that always fits, never scrolls ---------- */
let ero;
function entries(b){const td=today(),done=isDone(b),ks=entryKeys(b.id).reverse(),N=ks.length,
  mx=Math.max(1,S.goal||0,...ks.map(k=>val(b.id,k))),
  pc=b.total?Math.min(100,Math.round(b.pages/b.total*100)):0,left=b.total?Math.max(0,b.total-b.pages):0,avg=b.days?Math.round(b.pages/b.days):0;
  big(head(b.title,`<button class="go sm" data-act="eadd">${ic("plus")}Add</button>`)+`<div class="eb"><aside class="side glass${done?" done":""}">${done?`<i class="foil"><u></u></i>`:""}${bookHTML(b)}<div class="sd"><div class="pr"><b>${pc}%</b><small>${b.pages}${b.total?` / ${b.total}`:""} pg</small></div><div class="pbar"><i style="width:${pc}%"></i></div><div class="mini"><div><b>${left}</b><small>Left</small></div><div><b>${b.days}</b><small>Days</small></div><div><b>${avg}</b><small>Average</small></div></div><button class="soft glass wide" data-act="ean">${ic("chart")}${done?"Report":"Analytics"}</button></div></aside>
  <div class="lh"><b id="lr"></b><div class="ep" id="ep"></div></div><div class="lg" id="lg"></div></div>`);
  const lg=$("#lg"),ROW=70,GAP=10,mon=k=>parse(k.slice(0,7)+"-01");let per=0;
  const row=(k,i)=>{const v=val(b.id,k),d=parse(k);return `<div class="ent" data-k="${k}" style="--i:${i}"><div class="dtl${k===td?" t":""}"><small>${d.toLocaleDateString("en",{month:"short"})}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("en",{weekday:"short"})}</small></div><div class="eg"><div class="ev">${v}<small>${v==1?"page":"pages"}</small></div><div class="ebar"><i style="width:${Math.max(3,v/mx*100)}%"></i></div></div><button class="round" data-act="eedit" data-tip="Edit" aria-label="Edit">${ic("edit")}</button><button class="round dl" data-act="edel" data-tip="Delete" aria-label="Delete">${ic("trash")}</button></div>`};
  const render=()=>{const pcn=Math.max(1,Math.ceil(N/per));cur.ep=Math.max(0,Math.min(cur.ep||0,pcn-1));
    const sl=ks.slice(cur.ep*per,cur.ep*per+per);lg.style.gridTemplateRows=`repeat(${per},minmax(0,1fr))`;
    lg.innerHTML=N?sl.map(row).join(""):`<div class="void">${ic("book")}</div>`;
    if(!N){$("#lr").textContent="No entries yet"}else{const f=mon(sl[sl.length-1]),l=mon(sl[0]);
      $("#lr").textContent=+f===+l?fm(l):f.getFullYear()===l.getFullYear()?`${f.toLocaleDateString("en",{month:"long"})} – ${fm(l)}`:`${fm(f)} – ${fm(l)}`}
    $("#ep").innerHTML=pcn<2?"":`<button class="round glass" data-act="epg" data-v="-1" aria-label="Newer"${cur.ep?"":" disabled"}>${ic("l")}</button>${pcn<9?Array.from({length:pcn},(_,i)=>`<i class="dot${i==cur.ep?" on":""}"></i>`).join(""):`<small>${cur.ep+1} / ${pcn}</small>`}<button class="round glass" data-act="epg" data-v="1" aria-label="Older"${cur.ep<pcn-1?"":" disabled"}>${ic("r")}</button>`};
  /* as many rows as fit the space left; every row stretches so the list ends exactly at the bottom */
  const fit=()=>{const H=lg.clientHeight;if(!H)return;const n=Math.max(1,Math.floor((H+GAP)/(ROW+GAP)));if(n!==per){per=n;render()}};
  cur.epg=d=>{const pcn=Math.ceil(N/per);if(per&&cur.ep+d>=0&&cur.ep+d<pcn){cur.ep+=d;render()}};
  ero?.disconnect();ero=new ResizeObserver(fit);ero.observe(lg);fit()}

/* ---------- analytics (a finished book gets a full report that stops on its finishing day) ---------- */
/* ---------- analytics (a finished book gets a full report that stops on its finishing day) ---------- */
const wkOf=k=>{const d=parse(k);d.setDate(d.getDate()-(d.getDay()+6)%7);return key(d)};
function analytics(b){if(isDone(b))return report(b);const fin=isDone(b)?(doneK(b)||today()):null,rg=fin?0:cur.rg,z=fin||today(),all=series(b.id,firstK(b),z),rows=rg?all.slice(-rg):all,n=rows.length,sum=a=>a.reduce((x,r)=>x+r.v,0);
  if(!n)return toast("No data yet");
  const pages=sum(rows),rd=rows.filter(r=>r.v).length;let best=0,run=0,bd=null;for(const r of all){run=r.v?run+1:0;best=Math.max(best,run);if(r.v>(bd?.v||0))bd=r}
  let st=0,i=all.length-1;if(i>=0&&!all[i].v&&!fin)i--;while(i>=0&&all[i].v){st++;i--}
  const av=rd?Math.round(pages/rd):0,K=fin?[["Pages",pages],["Days read",rd,`/ ${n}`],["Best streak",best,"d"],["Best day",bd?.v||0,"pg"],["Average",av,"pg"]]:[["Pages",pages],["Days",rd,`/ ${n}`],["Streak",st,"d"],["Best",best,"d"],["Average",av,"pg"]];
  /* bars: up to 30 daily bars; once there is more data, weekly bars (latest 14 for 90d, 26 for All) */
  let bk;const daily=n<=30;
  if(daily)bk=rows.map(r=>({k:r.k,v:r.v}));else{const mp=new Map();for(const r of rows){const w=wkOf(r.k);mp.set(w,(mp.get(w)||0)+r.v)}bk=[...mp].map(([k,v])=>({k,v})).slice(fin?-60:rg===0?-26:-14)}
  const gv=S.goal?(daily?S.goal:S.goal*7):0,mx=Math.max(1,gv,...bk.map(x=>x.v)),pre=daily?"":"Week of ",
  bars=bk.map(x=>`<div class="bc" data-tip="${pre}${fd(parse(x.k))} · ${x.v}">${x.v?`<i style="height:${x.v/mx*100}%"></i>`:""}</div>`).join(""),
  gl=gv?`<div class="gl" style="bottom:${gv/mx*100}%" data-tip="${daily?"Goal":"Weekly goal"} · ${gv}"></div>`:"";
  const pc=fin?1:b.total?Math.min(1,b.pages/b.total):n?rd/n:0,sub=fin?`${b.total} pages`:b.total?`${b.pages} / ${b.total}`:"Days read";
  const wt=[0,0,0,0,0,0,0];for(const r of rows)wt[(r.w+6)%7]+=r.v;const wm=Math.max(1,...wt),wl=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const L=pc>0?Math.max(pc*100,.8):0,
  ring=`<div class="ring"><svg viewBox="0 0 120 120"><defs><linearGradient id="rgd" gradientUnits="userSpaceOnUse" x1="14" y1="106" x2="106" y2="14"><stop offset="0" style="stop-color:var(--c3)"/><stop offset=".55" style="stop-color:var(--c2)"/><stop offset="1" style="stop-color:var(--c1)"/></linearGradient></defs><circle class="rt" cx="60" cy="60" r="50"/>${L?`<path class="rf" pathLength="100" stroke-dasharray="${L.toFixed(2)} 100" d="M60 10a50 50 0 0 1 0 100a50 50 0 0 1 0-100"/>`:""}</svg></div>`;
  big(head(b.title,fin?`<span class="chip">Completed</span>`:tabs(["30d","90d","All"],rg==30?0:rg==90?1:2,"rng"))+`<div class="body">${fin?`<div class="hero glass">${seal(" lg")}<div><b>Finished ${fd(parse(z))}</b><small>${n} ${n>1?"days":"day"} · ${b.total} pages · ${(b.total/n).toFixed(1)} pages a day</small></div></div>`:""}<div class="kpis">${K.map(k=>`<div class="kpi glass"><span class="lbl">${k[0]}</span><b>${k[1]}<small>${k[2]||""}</small></b></div>`).join("")}</div>
  <div class="r2"><div class="panel glass"><div class="bars" style="gap:${bk.length>20?4:bk.length>10?6:10}px">${gl}${bars}</div><div class="ax"><span>${fd(parse(bk[0].k))}</span><span>${fd(parse(rows[n-1].k))}</span></div></div>
  <div class="panel glass ringw"><div class="rbox">${ring}</div><div><b>${Math.round(pc*100)}%</b><small>${sub}</small></div></div></div>
  <div class="r2 b"><div class="panel glass wk">${wt.map((v,j)=>`<div class="wd"><span>${wl[j]}</span><i${v?' class="on"':""} style="--w:${v/wm*100}%"></i><b>${v}</b></div>`).join("")}</div>
  <div class="panel glass"><div class="hm"></div></div></div></div>`);
  heat(BG.querySelector(".hm"),rows,wl,z)}

/* calendar heatmap: one column per week (Mon at top), sized to fill its panel */
let hro;
function heat(el,rows,wl,endK){hro?.disconnect();let seen="";
  const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W||!H||seen===W+"x"+H)return;seen=W+"x"+H;
    const g=W<340?4:6,LW=28,MH=13,vals=new Map(rows.map(r=>[r.k,r.v])),now=endK||today(),mon=k=>{const d=parse(k);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
    const end=mon(now),need=Math.round((end-mon(rows[0].k))/6048e5)+1,maxH=Math.max(8,Math.min(44,Math.floor((H-MH-22-7*g)/7))),gw=W-LW-g-4;
    let cols=Math.floor((gw+g)/(maxH+g));if(need>cols)cols=Math.min(need,Math.floor((gw+g)/(12+g)));cols=Math.max(1,cols);
    const cw=Math.min(Math.floor((gw-(cols-1)*g)/cols),Math.round(maxH*1.25)),ch=Math.min(maxH,Math.round(cw*1.5));
    const d=new Date(end);d.setDate(d.getDate()-(cols-1)*7);
    const top=S.goal||Math.max(1,...rows.map(r=>r.v));let h="",pm=-1,pc=-9;
    wl.forEach((x,j)=>h+=`<u style="grid-area:${j+2}/1">${ch>=11||j%2==0?x:""}</u>`);
    for(let c=0;c<cols;c++){const m=d.getMonth();
      if(m!==pm){const nx=new Date(d);nx.setDate(nx.getDate()+14);if(c-pc>2&&(c||nx.getMonth()===m)&&c<cols){h+=`<u class="mo" style="grid-area:1/${c+2}">${d.toLocaleDateString("en",{month:"short"})}</u>`;pc=c}pm=m}
      for(let r=0;r<7;r++,d.setDate(d.getDate()+1)){const k=key(d),v=vals.get(k),at=`style="grid-area:${r+2}/${c+2};--d:${c+r}"`;
        if(k>now)h+=`<i class="c f" ${at}></i>`;
        else{const q=v>0?v/top:0,cls=v>0?`v l${q>=1?4:q>=.6?3:q>=.3?2:1}`:v===0?"n":"o";h+=`<i class="c ${cls}${k===now?" t":""}" ${at}${v!=null?` data-tip="${fd(d)} · ${v}"`:""}></i>`}}}
    el.innerHTML=`<div class="hmw"><div class="hmg" style="grid-template-columns:${LW}px repeat(${cols},${cw}px);grid-template-rows:${MH}px repeat(7,${ch}px);gap:${g}px">${h}</div><div class="leg">Less<i class="c n"></i><i class="c v l1"></i><i class="c v l2"></i><i class="c v l3"></i><i class="c v l4"></i>More</div></div>`};
  hro=new ResizeObserver(draw);hro.observe(el);draw()}

/* ---------- account: read-only, straight from the Google sign-in (no Firestore read, nothing to edit) ---------- */
function account(){const u=auth.currentUser||{},nm=u.displayName||"",em=u.email||"",ph=/^https:\/\//.test(u.photoURL||"")?u.photoURL.replace(/=s\d+-c$/,"=s192-c"):"",
  jn=u.metadata?.creationTime?new Date(u.metadata.creationTime).toLocaleDateString("en",{day:"numeric",month:"short",year:"numeric"}):"",
  row=(l,x)=>x?`<div class="mr"><span>${l}</span><b>${esc(x)}</b></div>`:"";
  return `<div class="panel glass me"><div class="av"><span>${esc((nm||em||"?")[0].toUpperCase())}</span>${ph?`<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer" decoding="async" onerror="this.remove()">`:""}</div>${row("Name",nm)}${row("Email",em)}${row("Sign-in","Google")}${row("Joined",jn)}<button class="soft glass wide" data-act="out">${ic("out")}Sign out</button></div>`}

/* ---------- settings ---------- */
function settings(){const t=cur.tab||0;
  big(head("Settings")+tabs(["Goal","Colour","Keys","Account"],t,"tab")+`<div class="body sb">${t==0?`<div class="panel glass gp"><span class="lbl">${ic("flag")}Daily goal</span>
    <div class="gm"><div class="step big"><button class="round glass" data-g="-5" aria-label="Less">${ic("minus")}</button><label class="field"><input id="gl" type="number" min="0" placeholder="Off" value="${S.goal||""}"></label><button class="round glass" data-g="5" aria-label="More">${ic("plus")}</button></div><small id="gu"></small></div>
    <div class="pres">${[0,10,20,30,50].map(v=>`<button data-gs="${v}">${v||"Off"}</button>`).join("")}</div>
    <p class="hint">Drawn as a dashed line on your charts.</p></div>`
  :t==1?`<div class="themes">${THEMES.map(x=>`<button data-act="theme" data-v="${x[0]}" class="${document.documentElement.dataset.theme==x[0]?"on":""}" data-theme="${x[0]}" style="color:var(--text)"><em></em>${x[1]}<small>${x[2]}</small></button>`).join("")}</div>`
  :t==2?`<div class="panel glass keys">${[["New book","N"],["Settings","S"],["Pages · tabs · range","← →"],["Add entry","A"],["Analytics","I"],["Next field · confirm","Enter"],["Back · cancel","Esc ⌫"]].map(r=>`<div class="row">${r[0]}<span>${r[1].split(" ").map(k=>`<kbd>${k}</kbd>`).join("")}</span></div>`).join("")}</div>`:account()}</div>`,"s glass");
  if(t==0){const gl=$("#gl"),ui=()=>{$("#gu").textContent=S.goal?(S.goal==1?"page a day":"pages a day"):"No daily goal";BG.querySelectorAll("[data-gs]").forEach(b=>b.classList.toggle("on",+b.dataset.gs===S.goal))},
    sg=v=>{S.goal=Math.max(0,v|0);gl.value=S.goal||"";ui();saveS({goal:S.goal})};ui();
    gl.onchange=()=>sg(+gl.value);BG.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>sg(S.goal+ +b.dataset.g));BG.querySelectorAll("[data-gs]").forEach(b=>b.onclick=()=>sg(+b.dataset.gs))}}

/* ---------- routing between the views ---------- */
export const refresh=()=>cur&&({en:()=>entries(cur.b),an:()=>analytics(cur.b),st:settings}[cur.t])();
export async function openB(t,b){cur={t,b,rg:90};try{await load(b.id)}catch{cur=null;return toast("Couldn't load")}refresh()}
