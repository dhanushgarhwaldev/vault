/* the library: 3D book, card and the adaptive paged grid */
import {$,esc,ic} from "./utils.js";
import {S,isDone,cov} from "./store.js";

/* ---------- library ---------- */
/* thickness follows the page count; the edge colour of the boards follows the cover */
export const bookHTML=(o,x="")=>{const d=isDone(o),t=o.total?Math.max(11,Math.min(22,8+o.total/45)):14,ed=o.cover?"#2b211f":`hsl(${(o.g.h+o.g.o)%360} 62% 20%)`;
  return `<div class="bk${d?" done":""}" style="--t:${t.toFixed(1)}cqw;--ed:${ed}"><div class="b3"><i class="bb"></i><i class="be"></i><i class="pg"></i>${d?`<i class="rb"></i>`:""}<i class="fe"></i><div class="fc" style="${o.cover?"":cov(o.g)}">${o.cover?`<img src="${o.cover}" alt="" decoding="async">`:`<span>${esc(o.title)}</span>`}${x}</div></div></div>`};
export const seal=c=>`<em class="seal${c||""}">${ic("check")}</em>`;
const card=b=>{const d=isDone(b);return `<article class="card glass${d?" done":""}" data-id="${b.id}">${d?`<i class="foil"><u></u></i>`:""}<div class="cover">${bookHTML(b)}</div>
<div class="meta"><b>${esc(b.title)}</b><small>${d?`<span class="cb">${ic("check")}Completed</span> · `:""}${b.pages} pg · ${b.days} d</small></div>${b.total?`<div class="pbar">${b.pages>0?`<i style="width:${Math.min(100,b.pages/b.total*100)}%"></i>`:""}</div>`:""}
<div class="acts"><button data-act="an" data-tip="${d?"Report":"Analytics"}">${ic("chart")}</button><button data-act="ed" data-tip="Edit">${ic("edit")}</button><button class="dl" data-act="del" data-tip="Delete">${ic("trash")}</button></div></article>`};
/* few books: pick the grid that makes each book as big as possible and centre it; many books: normal paged grid */
export function lib(f){const g=$("#grid"),B=S.books,pg=$("#pager"),n=B.length;
  if(!n){S.sig="";S.pc=1;g.className="empty";g.style.cssText="";g.innerHTML=`<button class="fab xl" data-act="add" data-tip="New book" aria-label="New book">${ic("plus")}</button>`;pg.innerHTML="";$("#hadd").hidden=true;return}
  $("#hadd").hidden=false;g.className="";
  const r=g.getBoundingClientRect(),sm=innerWidth<600,gap=14,W=r.width,H=r.height,ex=sm?128:134;
  let bs=null;for(let c=1;c<=Math.min(n,12);c++){const rw=Math.ceil(n/c),w=Math.min((W-(c-1)*gap)/c,((H-(rw-1)*gap)/rw-ex)/1.5+16,460);if(!bs||w>bs.w+.5)bs={c,r:rw,w}}
  let c,per,mode,sty;
  if(bs.w>=(sm?140:220)){mode="f";c=bs.c;const cw=Math.floor(bs.w),ch=Math.round((cw-16)*1.5+ex);per=n;S.page=0;
    sty=`grid-template-columns:repeat(${c},${cw}px);grid-template-rows:repeat(${bs.r},${ch}px);justify-content:center;align-content:center`}
  else{mode="n";c=Math.max(1,Math.floor((W+gap)/((sm?160:236)+gap)));const w=Math.max(1,Math.floor((H+gap)/((sm?270:350)+gap)));per=c*w;
    sty=`grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${w},minmax(0,1fr))`}
  const pc=Math.ceil(n/per);S.page=Math.max(0,Math.min(S.page,pc-1));S.pc=pc;g.style.cssText=sty;
  const sig=mode+c+"/"+per+"/"+S.page;if(!f&&sig===S.sig)return;S.sig=sig;
  g.innerHTML=B.slice(S.page*per,S.page*per+per).map(card).join("");
  pg.innerHTML=pc<2?"":`<button class="round glass" data-act="prev" aria-label="Previous"${S.page?"":" disabled"}>${ic("l")}</button>${pc<9?Array.from({length:pc},(_,i)=>`<i class="dot${i==S.page?" on":""}"></i>`).join(""):`<small>${S.page+1} / ${pc}</small>`}<button class="round glass" data-act="next" aria-label="Next"${S.page<pc-1?"":" disabled"}>${ic("r")}</button>`}
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(lib,120)});
