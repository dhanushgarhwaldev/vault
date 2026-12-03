/* modal forms: new / edit book, delete book, entry + the "book complete" celebration */
import {$,ic,esc,parse,today,startOf} from "./utils.js";
import {db,bc,doc,setDoc,updateDoc,writeBatch,S,MO,PR,mref,load,val,isDone,doneK,firstK,gen,shrink,saveS,setEntry} from "./store.js";
import {toast,modal,M1,ask,cal,confetti} from "./ui.js";
import {bookHTML,seal,lib} from "./library.js";
import {refresh,openB} from "./views.js";

export function bookForm(b){const e=!!b;let cover=b?.cover||"",g=b?.g||gen(),title=b?.title||"",sd=b?startOf(b):today();
  modal(`<h2>${ic("book")}${e?"Edit":"New"}</h2><div class="form"><div class="pick" id="pk"></div><div class="col"><label class="field"><input id="ti" placeholder="Title" maxlength="80" autocomplete="off"></label><label class="field"><input id="tp" type="number" min="1" placeholder="Pages" required></label></div></div>
  <button type="button" class="field dt" id="sd"></button><div id="cl" hidden></div><input type="file" id="fl" accept="image/*" hidden><div class="btns"><button class="soft glass" data-x>Cancel</button><button class="go" id="ok">Save</button></div>`,()=>{
    const pk=$("#pk"),ti=$("#ti"),ok=$("#ok");ti.value=title;$("#tp").value=b?.total||"";
    const dt=$("#sd"),cl=$("#cl"),du=()=>dt.innerHTML=`${ic("cal")}${parse(sd).toLocaleDateString("en",{day:"numeric",month:"short",year:"numeric"})}<span>Start</span>`;du();dt.onclick=()=>cl.hidden=!cl.hidden;cal(cl,{val:sd,max:today(),pick:k=>{sd=k;du();cl.hidden=true}});
    const chk=()=>ok.disabled=!title.trim()||!(+$("#tp").value>=1);
    const pv=()=>{pk.innerHTML=bookHTML({title,cover,g},`<div class="ov"><button data-p="up" data-tip="Cover" aria-label="Cover">${ic("img")}</button>${cover?`<button data-p="rm" data-tip="Remove" aria-label="Remove">${ic("x")}</button>`:""}</div>`);chk()};
    const take=async f=>{if(f?.type.startsWith("image/")){cover=await shrink(f);pv()}};
    ti.oninput=()=>{title=ti.value;cover?chk():pv()};$("#tp").oninput=chk;pv();
    pk.onclick=ev=>{const p=ev.target.closest("[data-p]")?.dataset.p;if(p=="rm"){cover="";pv()}else $("#fl").click()};
    $("#fl").onchange=ev=>take(ev.target.files[0]);
    pk.ondragover=ev=>{ev.preventDefault();pk.classList.add("drag")};pk.ondragleave=()=>pk.classList.remove("drag");pk.ondrop=ev=>{ev.preventDefault();pk.classList.remove("drag");take(ev.dataTransfer.files[0])};
    ok.onclick=()=>{const t=title.trim(),total=Math.floor(+$("#tp").value)||0;if(!t||total<1)return;
      if(e){const was=isDone(b);Object.assign(b,{title:t,cover,total,s:sd});updateDoc(doc(bc,b.id),{title:t,cover,total,s:sd}).catch(()=>toast("Not saved"));if(!was&&isDone(b))setTimeout(()=>celebrate(b),300)}
      else{const r=doc(bc),nb={title:t,cover,total,s:sd,g,pages:0,days:0,t:Date.now()};setDoc(r,nb).catch(()=>toast("Not saved"));S.books.unshift({id:r.id,...nb});S.page=0;S.seq++;saveS({seq:S.seq})}
      M1.close();lib(1)};ti.focus()})}

export function delForm(b){modal(`<h2>${ic("trash")}Delete</h2><p>Type <b>${esc(b.title)}</b> to confirm.</p><label class="field"><input id="dcf" placeholder="${esc(b.title)}" autocomplete="off"></label><div class="btns"><button class="soft glass" data-x>Cancel</button><button class="go" id="ok" style="background:var(--bad);color:#fff" disabled>Delete</button></div>`,()=>{
  const i=$("#dcf"),ok=$("#ok");i.oninput=()=>ok.disabled=i.value!==b.title;i.focus();
  ok.onclick=async()=>{ok.disabled=true;try{await load(b.id);const ids=Object.keys(MO[b.id]);for(let n=0;n<=ids.length;n+=400){const w=writeBatch(db);ids.slice(n,n+400).forEach(m=>w.delete(mref(b.id,m)));if(n+400>=ids.length)w.delete(doc(bc,b.id));await w.commit()}
    S.books=S.books.filter(x=>x!==b);delete MO[b.id];delete PR[b.id];M1.close();lib(1)}catch{toast("Not deleted");ok.disabled=false}}})}

export function entryForm(b,k0){let k=k0||today();
  modal(`<h2>${ic("cal")}Entry</h2><div id="cl"></div><div class="step"><button class="round glass" data-s="-1" aria-label="Less">${ic("minus")}</button><label class="field"><input id="pg" type="number" min="0" placeholder="0"></label><button class="round glass" data-s="1" aria-label="More">${ic("plus")}</button></div><div class="btns"><button class="soft glass" data-x>Cancel</button><button class="go" id="ok">Save</button></div>`,()=>{
    const pg=$("#pg"),fill=x=>pg.value=val(b.id,x)||"";fill(k);
    cal($("#cl"),{val:k,max:today(),marks:x=>val(b.id,x)>0,pick:x=>{k=x;fill(x)}});
    M1.querySelectorAll("[data-s]").forEach(s=>s.onclick=()=>pg.value=Math.max(0,(+pg.value||0)+ +s.dataset.s)||"");
    $("#ok").onclick=()=>{const n=Math.max(0,parseInt(pg.value)||0),go=()=>{const was=isDone(b);setEntry(b,k,n);M1.close();refresh();if(!was&&isDone(b))setTimeout(()=>celebrate(b),300)};n===0&&val(b.id,k)>0?ask("Remove entry?",go):go()};pg.focus()})}

/* ---------- celebration ---------- */
export async function celebrate(b){try{await load(b.id)}catch{}
  const z=doneK(b)||today(),n=Math.round((parse(z)-parse(firstK(b)))/864e5)+1;
  modal(`<div class="cele">${seal(" lg")}<h2>Book complete</h2><p><b>${esc(b.title)}</b><br>${b.total} pages in ${n} ${n>1?"days":"day"}</p></div><div class="btns"><button class="soft glass" data-x>Close</button><button class="go" id="ok">${ic("chart")}View report</button></div>`,()=>{$("#ok").onclick=()=>{M1.close();openB("an",b)};$("#ok").focus()});
  confetti()}
