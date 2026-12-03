/* the app: wires actions, keyboard and loads the signed-in user's library. Loaded by main.js only after Google sign-in. */
import {$,ic} from "./utils.js";
import {getDocs,getDoc,bc,sref,S,isDone,setEntry,flush} from "./store.js";
import {signOutUser} from "./auth.js";
import {setTheme,toast,tt,ask,BG,M1,CD} from "./ui.js";
import {lib} from "./library.js";
import {bookForm,delForm,entryForm} from "./forms.js";
import {cur,refresh,openB,openSettings} from "./views.js";
import {W} from "./report.js";

$("#gear").innerHTML=ic("gear");$("#hadd").innerHTML=ic("plus");

/* ---------- actions ---------- */
let lt=0,lid;
const bk=el=>S.books.find(b=>b.id===el.closest("[data-id]")?.dataset.id);
const A={add:()=>bookForm(),an:e=>openB("an",bk(e)),ean:()=>openB("an",cur.b),ed:e=>bookForm(bk(e)),del:e=>delForm(bk(e)),set:openSettings,
  out:()=>ask("Sign out",async()=>{await Promise.race([flush().catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);try{await signOutUser();return true}catch{toast("Couldn't sign out");return false}},{icon:"out",label:"Sign out",plain:1,busy:"Signing out…"}),
  prev:()=>{S.page--;lib(1)},next:()=>{S.page++;lib(1)},tab:e=>{cur.tab=+e.dataset.v;refresh()},rng:e=>{cur.rg=[30,90,0][e.dataset.v];refresh()},
  theme:e=>{setTheme(e.dataset.v);refresh()},epg:e=>cur?.epg?.(+e.dataset.v),wrep:()=>W?.go(0),eadd:()=>entryForm(cur.b),eedit:e=>entryForm(cur.b,e.closest(".ent").dataset.k),edel:e=>{const k=e.closest(".ent").dataset.k;ask("Delete entry?",()=>{setEntry(cur.b,k,0);refresh()})}};
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(a){tt.matches(":popover-open")&&tt.hidePopover();return A[a.dataset.act]?.(a)}
  const c=e.target.closest("#grid .card");if(c){const n=Date.now();if(lid===c.dataset.id&&n-lt<340){lt=0;openB("en",bk(c))}else{lid=c.dataset.id;lt=n}}});

/* ---------- keyboard ---------- */
addEventListener("keydown",e=>{if($("#cur")||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  const k=e.key,t=e.target,inp=!!t.matches?.("input,textarea"),top=[CD,M1,BG].find(d=>d.open),lc=k.toLowerCase();
  if(top){
    if(k==="Enter"){if(t.matches?.("button,a"))return;
      if(top===BG){if(inp){e.preventDefault();t.blur()}return}
      const f=[...top.querySelectorAll("input:not([type=file])")].filter(i=>i.offsetParent),i=f.indexOf(t);
      if(inp&&i>-1&&i<f.length-1){e.preventDefault();f[i+1].focus();return}
      const ok=top.querySelector("#ok,#cy");if(ok&&!ok.disabled){e.preventDefault();ok.click()}return}
    if(k==="Backspace"&&!inp){e.preventDefault();if(!top.dataset.busy)top.close();return}
    if(inp||top!==BG||!cur)return;
    const dir=k==="ArrowRight"?1:k==="ArrowLeft"?-1:0;
    if(cur.t==="st"){if(dir){cur.tab=Math.max(0,Math.min(3,(cur.tab||0)+dir));refresh()}}
    else if(cur.t==="an"){if(isDone(cur.b)){if(dir){e.preventDefault();W?.go(W.i+dir)}else if(k===" "){e.preventDefault();W?.hold()}return}const R=[30,90,0];let i=R.indexOf(cur.rg);if(k.length===1&&"123".includes(k))i=+k-1;else if(dir)i=Math.max(0,Math.min(2,i+dir));else return;cur.rg=R[i];refresh()}
    else if(cur.t==="en"){if(dir)cur.epg?.(dir);else if(lc==="a"||lc==="n")entryForm(cur.b);else if(lc==="i")openB("an",cur.b)}
    return}
  if(inp)return;
  if(lc==="n")bookForm();else if(lc==="s")A.set();else if(k==="ArrowLeft"&&S.page>0){S.page--;lib(1)}else if(k==="ArrowRight"&&S.page<(S.pc||1)-1){S.page++;lib(1)}});

/* ---------- boot ---------- */
const dataP=(async()=>{try{const[bs,ss]=await Promise.all([getDocs(bc),getDoc(sref)]),s=ss.exists()?ss.data():{};
  S.books=bs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.t-a.t);S.goal=s.goal||0;S.seq=s.seq||S.books.length;}catch(e){toast("Couldn't load · check rules")}lib(1)})();
/* resolves once data, fonts and covers are ready (never waits longer than 7s); main.js then lifts the curtain */
export const ready=(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));
  await Promise.race([Promise.all([dataP.then(()=>Promise.all([...document.querySelectorAll("#grid img")].map(i=>i.decode().catch(()=>{})))),document.fonts?.ready]),wait(7000)]);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})();
