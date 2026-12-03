/* firebase + app state + data layer. Every user lives in their own subtree, nothing is shared:
   users/{uid}                          -> { goal, seq }                       (settings, created on first save)
   users/{uid}/books/{id}               -> { title, cover, total, g, pages, days, t, s }
   users/{uid}/books/{id}/months/{YYYY-MM} -> { d: { "<day>": pages } }          (max 31 entries)
   This module is only loaded after sign-in, so auth.currentUser is always set here. */
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,updateDoc,writeBatch,increment,deleteField,waitForPendingWrites} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {app} from "./fb.js";
import {auth} from "./auth.js";
import {toast} from "./ui.js";
import {pad,key,parse,startOf} from "./utils.js";
export {doc,getDoc,getDocs,setDoc,updateDoc,writeBatch};

const uid=auth.currentUser?.uid;if(!uid)throw new Error("signed out");
export const db=getFirestore(app),ub=doc(db,"users",uid),bc=collection(ub,"books"),sref=ub;
export const mref=(b,m)=>doc(bc,b,"months",m);
export const flush=()=>waitForPendingWrites(db);

/* ---------- state + data ---------- */
export const S={books:[],goal:0,seq:0,page:0},MO={},PR={};
export const load=id=>PR[id]||(PR[id]=getDocs(collection(bc,id,"months")).then(q=>{const o={};q.forEach(d=>o[d.id]=d.data().d||{});MO[id]=o}));
export const val=(id,k)=>MO[id]?.[k.slice(0,7)]?.[+k.slice(8)]||0;
export const entryKeys=id=>{const o=[];for(const[m,d]of Object.entries(MO[id]||{}))for(const[dd,v]of Object.entries(d))if(v>0)o.push(m+"-"+pad(dd));return o.sort()};
export const isDone=b=>b.total>0&&b.pages>=b.total;
export const doneK=b=>{let s=0;for(const k of entryKeys(b.id)){s+=val(b.id,k);if(s>=b.total)return k}return null};
export const firstK=b=>{const e=entryKeys(b.id)[0],s=startOf(b);return e&&e<s?e:s};
export const series=(id,a,z)=>{const o=[],d=parse(a);for(let k=a;k<=z;d.setDate(d.getDate()+1),k=key(d))o.push({k,w:d.getDay(),v:val(id,k)});return o};
export function setEntry(b,k,n){const o=val(b.id,k);if(n===o)return;const m=k.slice(0,7),d=+k.slice(8),mo=(MO[b.id][m]||={}),dd=(n>0)-(o>0);
  n?mo[d]=n:delete mo[d];b.pages+=n-o;b.days+=dd;S.d=1;
  const w=writeBatch(db);w.set(mref(b.id,m),{d:{[d]:n||deleteField()}},{merge:true});w.update(doc(bc,b.id),{pages:increment(n-o),days:increment(dd)});
  w.commit().catch(()=>toast("Not saved"))}
export const saveS=o=>setDoc(sref,o,{merge:true}).catch(()=>toast("Not saved"));
export const gen=()=>{const q=S.seq;return{h:Math.round(q*137.508)%360,o:40+(q*29)%50,a:(q*61)%360}};
export const cov=g=>`background:radial-gradient(120% 70% at 20% 0%,hsl(${g.h} 95% 72%/.55),transparent 60%),linear-gradient(${g.a}deg,hsl(${g.h} 76% 52%),hsl(${(g.h+g.o)%360} 80% 32%))`;
export const shrink=f=>new Promise(r=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{URL.revokeObjectURL(u);const W=300,H=450,c=document.createElement("canvas");c.width=W;c.height=H;const s=Math.max(W/i.width,H/i.height),w=i.width*s,h=i.height*s;c.getContext("2d").drawImage(i,(W-w)/2,(H-h)/2,w,h);r(c.toDataURL("image/jpeg",.8))};i.src=u});
