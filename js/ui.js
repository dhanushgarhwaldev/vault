/* ui plumbing: theme, tooltip + toast, dialogs, calendar picker, confetti */
import {$,key,parse,fm,ic,esc} from "./utils.js";

/* ---------- theme + grain ---------- */
export const THEMES=[["sunset","Sunset","Warm dusk"],["aurora","Aurora","Northern lights"],["ocean","Ocean","Deep blue"],["gold","Gold","Soft glow"],["sakura","Sakura","Light bloom"],["pearl","Pearl","Light mist"]];
export const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.vt=t}catch{}};setTheme((()=>{try{return localStorage.vt}catch{}})()||"sunset");
{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),im=x.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=Math.random()*255;im.data[i+3]=255}x.putImageData(im,0,0);document.documentElement.style.setProperty("--grain",`url(${c.toDataURL()})`)}
/* ---------- tooltip + toast ---------- */
export const tt=$("#tt"),toastEl=$("#toast");let tm;
export const toast=m=>{toastEl.textContent=m;toastEl.hidePopover?.();toastEl.showPopover?.();clearTimeout(tm);tm=setTimeout(()=>toastEl.hidePopover?.(),2600)};
addEventListener("mouseover",e=>{const t=e.target.closest?.("[data-tip]");if(!t){if(tt.matches(":popover-open"))tt.hidePopover();return}
  tt.textContent=t.dataset.tip;if(!tt.matches(":popover-open"))tt.showPopover();
  const r=t.getBoundingClientRect(),w=tt.offsetWidth;let y=r.top-tt.offsetHeight-10;if(y<8)y=r.bottom+10;
  tt.style.transform=`translate(${Math.min(innerWidth-w-8,Math.max(8,r.left+r.width/2-w/2))}px,${y}px)`});
/* ---------- dialogs (nothing closes by clicking outside; Esc / Backspace / Cancel do) ---------- */
export const BG=$("#big"),M1=$("#m"),CD=$("#c"),dl=()=>{document.body.classList.toggle("dlg",!!document.querySelector("dialog[open]"));document.body.classList.toggle("bo",BG.open)};
export const modal=(h,fn)=>{M1.innerHTML=`<div class="pop glass">${h}</div>`;M1.showModal();dl();fn?.()};
M1.addEventListener("click",e=>{if(e.target.closest("[data-x]"))M1.close()});
BG.addEventListener("click",e=>{if(e.target.closest("[data-x]"))BG.close()});
CD.addEventListener("click",e=>{if(e.target.closest("[data-x]"))CD.close()});[BG,M1,CD].forEach(d=>d.addEventListener("close",dl));
export const ask=(t,fn,o={})=>{delete CD.dataset.busy;CD.innerHTML=`<div class="pop glass"><h2>${ic(o.icon||"trash")}${t}</h2><div class="btns"><button class="soft glass" data-x>Cancel</button><button class="go" id="cy"${o.plain?"":' style="background:var(--bad);color:#fff"'}>${o.label||"Delete"}</button></div></div>`;CD.showModal();dl();const y=$("#cy");
  /* o.busy: stay open, button shows a spinner + this text until fn() finishes (fn returns true when the app is about to reload) */
  y.onclick=async()=>{if(CD.dataset.busy)return;if(!o.busy){CD.close();fn();return}
    CD.dataset.busy=1;y.classList.add("busy");y.setAttribute("aria-busy","true");y.textContent=o.busy;CD.querySelector("[data-x]").disabled=true;
    let ok;try{ok=await fn()}catch{ok=false}
    if(ok!==true){delete CD.dataset.busy;CD.close()}};
  y.focus()};
CD.addEventListener("cancel",e=>{if(CD.dataset.busy)e.preventDefault()});
export const big=(h,c="")=>{BG.dataset.k=c.startsWith("s")?"s":"";BG.innerHTML=`<div class="sheet ${c}">${h}</div>`;if(!BG.open)BG.showModal();dl()};
export const head=(t,r="")=>`<div class="sh"><button class="round glass" data-x data-tip="Back" aria-label="Back">${ic("back")}</button><h2>${esc(t)}</h2>${r}</div>`;
export const tabs=(a,i,act)=>`<div class="tabs glass" style="--n:${a.length};--i:${i}"><span class="ind"></span>${a.map((x,j)=>`<button class="${j==i?"on":""}" data-act="${act}" data-v="${j}">${x}</button>`).join("")}</div>`;
/* ---------- calendar picker ---------- */
export function cal(el,o){let k=o.val,v=parse(k),y=v.getFullYear(),m=v.getMonth();
  const draw=()=>{const f=new Date(y,m,1),off=(f.getDay()+6)%7,n=new Date(y,m+1,0).getDate();
    let h=`<div class="ch"><button class="round" data-n="-1" aria-label="Previous month">${ic("l")}</button><b>${fm(f)}</b><button class="round" data-n="1" aria-label="Next month">${ic("r")}</button></div><div class="cg">`+[..."MTWTFSS"].map(x=>`<u>${x}</u>`).join("")+"<s></s>".repeat(off);
    for(let d=1;d<=n;d++){const q=key(new Date(y,m,d));h+=`<button data-k="${q}" class="${q===k?"on ":""}${o.marks?.(q)?"mk":""}"${q>o.max?" disabled":""}>${d}</button>`}el.innerHTML=h+"</div>"};
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.n){m+=+b.dataset.n;if(m<0){m=11;y--}if(m>11){m=0;y++}draw()}else if(b.dataset.k){k=b.dataset.k;o.pick(k);draw()}};draw()}
/* ---------- confetti ---------- */
export function confetti(){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const cv=$("#cf"),W=innerWidth,H=innerHeight,r=Math.min(devicePixelRatio||1,2),x=cv.getContext("2d"),cs=getComputedStyle(document.documentElement);
  cv.width=W*r;cv.height=H*r;x.setTransform(r,0,0,r,0,0);try{cv.hidePopover()}catch{}try{cv.showPopover()}catch{}
  const cl=["--c1","--c2","--c3"].map(v=>cs.getPropertyValue(v).trim()).concat(["#ffffff","#ffd166"]),P=[];
  for(let i=0;i<190;i++){const s=i%2?1:-1,top=i%5==0,p=top?{x:Math.random()*W,y:-20-Math.random()*H*.4,vx:(Math.random()-.5)*2,vy:1+Math.random()*3}:{x:s>0?W*.04:W*.96,y:H*.95,vx:s*(4+Math.random()*9)*(W<600?.6:1),vy:-(11+Math.random()*13)*(H<700?.8:1)};
    P.push(Object.assign(p,{c:cl[i%cl.length],w:6+Math.random()*7,h:4+Math.random()*5,a:Math.random()*6.28,va:(Math.random()-.5)*.4,ph:Math.random()*6.28,o:Math.random()<.2}))}
  const t0=performance.now();
  const f=now=>{const t=now-t0;x.clearRect(0,0,W,H);let live=0;
    for(const p of P){p.vy+=.28;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;p.ph+=.12;if(p.y<H+30)live++;
      x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.globalAlpha=Math.max(0,Math.min(1,(4200-t)/900));
      if(p.o){x.beginPath();x.arc(0,0,p.w/2.4,0,6.3);x.fill()}else x.fillRect(-p.w/2,-p.h/2*Math.cos(p.ph),p.w,p.h*Math.cos(p.ph));x.restore()}
    if(live&&t<4500)requestAnimationFrame(f);else{x.clearRect(0,0,W,H);try{cv.hidePopover()}catch{}}};
  requestAnimationFrame(f)}
