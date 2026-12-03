/* finished-book recap: a story of full-bleed slides (tap / arrows / hold to pause) */
import {$,ic,esc,parse,today} from "./utils.js";
import {series,doneK,firstK} from "./store.js";
import {big,confetti} from "./ui.js";
import {bookHTML} from "./library.js";

/* ---------- finished book: a story-style recap, celebrated every time it opens ---------- */
export let W=null;
export const resetRecap=()=>{W=null};
const AR=`<svg class="ar" viewBox="0 0 24 24" role="img" aria-label="to"><path d="M4.5 12h15M15.5 8.2l4 3.8-4 3.8"/></svg>`;
const VM=`<span class="vm" aria-hidden="true">${[..."VAULT"].map((l,i)=>`<b data-l="${l}" style="--n:${i}"><i>${l}</i></b>`).join("")}</span>`;
const countUp=el=>el.querySelectorAll("[data-cu]").forEach(n=>{const v=+n.dataset.cu,t0=performance.now()+350;n.textContent="0";
  const f=t=>{const p=Math.min(1,Math.max(0,(t-t0)/1100));n.textContent=Math.round(v*(1-Math.pow(1-p,3))).toLocaleString("en");if(p<1&&n.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)});
export function report(b){
  const z=doneK(b)||today(),a=firstK(b),all=series(b.id,a,z),n=all.length,read=all.filter(r=>r.v),rd=Math.max(1,read.length),tot=b.total;
  const logged=read.reduce((s,r)=>s+r.v,0)||tot,avg=Math.max(1,Math.round(logged/rd));
  let best=0,run=0,bs=0,be=-1,bd=read[0]||{k:z,v:tot};
  all.forEach((r,i)=>{run=r.v?run+1:0;if(run>best){best=run;be=i;bs=i-run+1}if(r.v>bd.v)bd=r});best=Math.max(1,best);
  const WN=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],wt=[0,0,0,0,0,0,0];for(const r of all)wt[(r.w+6)%7]+=r.v;
  const top=wt.indexOf(Math.max(...wt)),wm=Math.max(1,...wt),ws=(wt[5]+wt[6])/Math.max(1,logged),cons=read.length/n,spike=bd.v/avg;
  const [pn,pd]=n<=7&&tot>=120?["The Binger","Couldn't put it down."]:cons>=.8&&n>=7?["The Devotee","Read almost every day."]:ws>=.5&&n>=7?["The Weekender","Weekends were your time."]:spike>=2.5?["The Sprinter","Quiet days, then big bursts."]:["The Steady Reader","Page by page, day by day."];
  const D=k=>parse(k).toLocaleDateString("en",{month:"short",day:"numeric"}),DL=k=>parse(k).toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric"}),DS=k=>parse(k).toLocaleDateString("en",{weekday:"short",month:"short",day:"numeric"}),num=v=>v.toLocaleString("en");
  const cu=(v,c="big",d=1)=>`<b class="${c} a" style="--d:${d};--ln:${num(v).length}" data-cu="${v}">${num(v)}</b>`;
  /* biggest day: every day as a thin bar (grouped once there are many) */
  const bz=Math.ceil(n/72),bks=[];for(let i=0;i<n;i+=bz){let s=0,hit=false;for(let j=i;j<Math.min(n,i+bz);j++){s+=all[j].v;if(all[j]===bd)hit=true}bks.push({s,hit})}
  const bmx=Math.max(1,...bks.map(x=>x.s)),bars=bks.map((x,i)=>`<i class="${x.hit?"hi":""}" style="height:${Math.max(3,x.s/bmx*100)}%;--d:${Math.min(i,60)}"></i>`).join("");
  /* streak: one square per day */
  const C=Math.max(7,Math.ceil(Math.sqrt(n*1.7))),dots=all.map((r,i)=>`<i class="${r.v?(i>=bs&&i<=be?"s":"r"):""}" style="--d:${Math.min(i,80)}"></i>`).join("");
  /* journey: pages so far, day by day */
  let c=0;const pts=[[0,0],...all.map((r,i)=>[(i+1)/n,c+=r.v])],cm=Math.max(1,c),P=pts.map(([x,y])=>[+(x*300).toFixed(1),+(155-y/cm*145).toFixed(1)]);
  const line="M"+P.map(p=>p.join(",")).join("L"),area=line+"L300,160L0,160Z",bp=P[P.length-1];
  /* milestones: the day you crossed 25 / 50 / 75 / 100% (only for books with enough days) */
  const ms=n>=4?[.25,.5,.75,1].map(q=>{let t=0,i=0;for(;i<n;i++){t+=all[i].v;if(t>=q*cm-1e-9)break}i=Math.min(i,n-1);return{q,i,k:all[i].k}}):[];
  const wbars=wt.map((v,j)=>`<div class="wb${j==top?" hi":""}"><i style="height:${Math.max(4,v/wm*82)}%;--d:${j}"></i><u>${"MTWTFSS"[j]}</u></div>`).join("");
  const SL=[
    ["v1","d",`<div class="wbk a" style="--d:0">${bookHTML(b)}</div><span class="k a" style="--d:2">Book complete</span><h3 class="hh a" style="--d:3">You finished<br><em>${esc(b.title)}</em></h3><p class="sm a" style="--d:4">${DL(z)}</p><p class="wtap a" style="--d:7"><span>Tap to continue</span></p>`],
    ["v2","l",`<span class="k a">In total</span><div class="nms" style="--pl:${Math.max(num(n).length,num(tot).length)}"><div class="nm">${cu(n,"big p",1)}<span class="u a" style="--d:2">${n>1?"days":"day"}</span></div><div class="nm">${cu(tot,"big p",3)}<span class="u a" style="--d:4">pages</span></div></div><p class="sm a" style="--d:5">${n>1?`${D(a)} ${AR} ${D(z)}<br>`:""}<b>${avg}</b> pages/day</p>`],
    ["v4","d",`<span class="k a">Biggest day</span><h3 class="hh a" style="--d:1">${DS(bd.k)}</h3><div class="r2n a" style="--d:2">${cu(bd.v,"big m",2).replace(" a\"","\"")}<span class="u">pages</span></div><div class="wbars a" style="--d:3">${bars}</div><p class="sm a" style="--d:4">${read.length>1?`<b>${(bd.v/avg).toFixed(1)}×</b> your average`:"One sitting"}</p>`],
    ["v5","l",`<span class="k a">Longest streak</span>${cu(best)}<span class="u a" style="--d:2">${best>1?"days in a row":"day"}</span><div class="dots a" style="--d:3;--c:${C}">${dots}</div><p class="sm a" style="--d:4">${n>1?`Read <b>${read.length}</b> of <b>${n}</b> days<br>Solid squares = streak`:"Start to finish in one day"}</p>`],
    ["v6","d",`<span class="k a">Your style</span><h3 class="pn a" style="--d:1">${pn}</h3><p class="sm a" style="--d:2">${pd}</p><div class="wk7 a" style="--d:3">${wbars}</div><p class="sm a" style="--d:4">Most pages on <b>${WN[top]}s</b></p>`],
    ["v7","d",`<span class="k a">Your journey</span><h3 class="hh a" style="--d:1">0 ${AR} ${num(tot)} pages</h3><svg class="jr a" style="--d:2" viewBox="0 0 300 160"><defs><linearGradient id="jg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="ja" d="${area}"/><path class="jl" pathLength="1" d="${line}"/>${ms.slice(0,3).map(m=>`<circle class="q" cx="${P[m.i+1][0]}" cy="${P[m.i+1][1]}" r="4" style="animation-delay:${(.5+1.8*(m.i+1)/n).toFixed(2)}s"/>`).join("")}<circle cx="${bp[0]}" cy="${bp[1]}" r="5"/></svg><div class="jx a" style="--d:3"><span>${D(a)}</span><span>${D(z)}</span></div>${ms.length?`<div class="ms a" style="--d:4">${ms.map(m=>`<div><b>${m.q*100}%</b><small>${D(m.k)}</small></div>`).join("")}</div>`:""}`],
    ["v8","d",`<div class="sum a" style="--d:0"><div class="sh8">${bookHTML(b)}<div><span class="k">Book complete</span><b>${esc(b.title)}</b><small>Finished ${D(z)}</small></div></div>
      <div class="sg">${[["Pages",num(tot)],["Days",num(n)],["Per day",`${avg}`],["Best day",`${bd.v}`],["Streak",`${best} d`],["Days read",`${read.length}`]].map(([l,v])=>`<div><small>${l}</small><b>${v}</b></div>`).join("")}</div>
      <div class="sp"><small>Style</small><b>${pn}</b></div><div class="sf">${VM}<small>Reading Journal</small></div></div>
      <div class="wb2 a" style="--d:2"><button class="soft" data-act="wrep">Replay</button><button class="go" data-x>Done</button></div>`]];
  big(`<div class="story" id="wr" data-tone="d"><div class="wtop"><div class="segs">${SL.map(()=>`<span class="seg"><i></i></span>`).join("")}</div><div class="wbar"><span class="wlk">${VM}<small>Book recap</small></span><button class="wx" data-x aria-label="Close" data-tip="Close">${ic("x")}</button></div></div>${SL.map(([v,t,h])=>`<section class="sl ${v}" data-tone="${t}">${h}</section>`).join("")}</div>`,"wr");
  const st=$("#wr"),sl=[...st.querySelectorAll(".sl")],sg=[...st.querySelectorAll(".seg")],L=sl.length-1;let i=0,pd0=0;
  const go=j=>{i=Math.max(0,Math.min(L,j));st.dataset.tone=sl[i].dataset.tone;sl.forEach((s,k)=>s.classList.toggle("on",k===i));
    sg.forEach((g,k)=>{g.classList.remove("on");g.classList.toggle("done",k<i||i===L)});if(i<L){void sg[i].offsetWidth;sg[i].classList.add("on")}countUp(sl[i])};
  st.addEventListener("animationend",e=>{if(e.animationName==="segf"&&e.target.parentNode===sg[i]&&i<L)go(i+1)});
  st.onpointerdown=e=>{if(e.target.closest("button"))return;pd0=performance.now();st.classList.add("hold")};
  st.onpointerup=e=>{if(!pd0)return;const q=performance.now()-pd0;pd0=0;st.classList.remove("hold");if(q<300){const r=st.getBoundingClientRect();go(i+(e.clientX-r.left<r.width*.3?-1:1))}};
  st.onpointerleave=st.onpointercancel=()=>{pd0=0;st.classList.remove("hold")};
  W={go,get i(){return i},hold:()=>st.classList.toggle("hold")};go(0);setTimeout(confetti,250)}
document.addEventListener("visibilitychange",()=>$("#wr")?.classList.toggle("hold",document.hidden));
