/* gate: signed out -> login screen. signed in -> load the app (Firestore + all views are only used from here on). */
import {watch,signIn} from "./auth.js";

const $=s=>document.querySelector(s),au=$("#au"),btn=$("#gsi"),lb=btn.querySelector("span"),er=$("#aer"),LB=lb.textContent;
let uid=null,busy=false,n=0;

const busyUI=on=>{busy=on;btn.classList.toggle("busy",on);btn.setAttribute("aria-busy",on);lb.textContent=on?"Signing in…":LB};
const showLogin=(msg="")=>{au.hidden=false;if(msg)er.textContent=msg;busyUI(false);window.vaultOpen?.()};

/* short, human messages for the few errors a visitor can actually fix */
const MSG={"auth/popup-blocked":"Allow pop-ups, then retry.","auth/network-request-failed":"No connection.","auth/unauthorized-domain":"This domain isn't authorised."};
const SILENT=["auth/popup-closed-by-user","auth/cancelled-popup-request"];

const fail=e=>{if(SILENT.includes(e.code))return;console.error(e.code||e);er.textContent=MSG[e.code]||"Sign-in failed. Try again."};
btn.addEventListener("click",async()=>{
  if(busy)return;er.textContent="";const id=++n;busyUI(true);
  try{await signIn(()=>{if(id===n)busyUI(false)})}     /* success -> watch() below takes over. Pop-up closed -> button is back at once */
  catch(e){if(id!==n)return;busyUI(false);fail(e)}
});

watch(async u=>{
  /* signed out (or switched account) in another tab: reload so nothing of the old user stays in memory */
  if(uid&&u?.uid!==uid)return location.reload();
  if(!u)return showLogin();
  if(uid)return;uid=u.uid;
  try{
    const app=await import("./app.js");await app.ready;
    document.body.classList.remove("auth");window.vaultOpen?.();
    setTimeout(()=>au.remove(),600);
  }catch(e){console.error(e);uid=null;showLogin("Couldn't load. Refresh.")}
});
