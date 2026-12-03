/* Google sign-in only. Small on purpose: signed-out visitors download just this + firebase-app.
   Standard Google pop-up, the same in every browser. signIn() must be called straight from the click (Safari blocks pop-ups otherwise). */
import {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {app} from "./fb.js";
export const auth=getAuth(app);
export const watch=cb=>onAuthStateChanged(auth,cb);
export const signOutUser=()=>signOut(auth);

const gp=new GoogleAuthProvider();gp.setCustomParameters({prompt:"select_account"}); /* default scopes = name, email, photo only */

/* Firebase only notices a closed pop-up after several seconds. We grab the window it opens and watch it ourselves,
   so onClosed() fires right after the visitor closes it (the short wait lets a successful sign-in finish first). */
export const signIn=onClosed=>{
  const open=window.open;let w,done=false;
  window.open=function(...a){window.open=open;return w=open.apply(this,a)};
  const p=signInWithPopup(auth,gp),tm=setInterval(()=>{if(w?.closed){clearInterval(tm);setTimeout(()=>{if(!done)onClosed?.()},700)}},250);
  const end=()=>{done=true;clearInterval(tm);if(window.open!==open)window.open=open};
  p.then(end,end);return p};
